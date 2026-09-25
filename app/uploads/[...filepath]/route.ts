import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';

/**
 * GET/HEAD /uploads/<sub>/<file>
 *
 * Interview recordings are written to disk while the server is already running, so they cannot
 * live in public/ (the Next.js standalone server only serves public files that existed when it
 * booted — everything else returns 404). This route streams them straight from disk instead.
 *
 * Resolution order:
 *   1. data/uploads/...  — new uploads, persisted on the bind-mounted ./data volume
 *   2. public/uploads/...— recordings uploaded by older builds
 */

const MIME_TYPES: Record<string, string> = {
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/ogg',
};

const resolveRecording = (segments: string[]): string | null => {
  // Only allow simple, safe file names (subdir + file name), never path traversal.
  const safeSegments = segments
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && /^[a-zA-Z0-9._-]+$/.test(segment) && segment !== '.' && segment !== '..');

  if (safeSegments.length === 0 || safeSegments.length > 3) return null;

  const roots = [
    path.join(process.cwd(), 'data', 'uploads'),
    path.join(process.cwd(), 'public', 'uploads'),
  ];

  for (const root of roots) {
    const resolvedRoot = path.resolve(root);
    const fullPath = path.resolve(resolvedRoot, safeSegments.join('/'));
    // Guard against traversal outside of the uploads root
    if (!fullPath.startsWith(resolvedRoot + path.sep)) continue;
    try {
      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) return fullPath;
    } catch {
      // ignore unreadable entries and keep looking
    }
  }

  return null;
};

const buildHeaders = (filePath: string, size: number): Record<string, string> => {
  const ext = path.extname(filePath).toLowerCase();
  return {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600',
    'Content-Disposition': `inline; filename="${path.basename(filePath)}"`,
    'Content-Length': String(size),
  };
};

const parseRange = (rangeHeader: string | null, size: number): { start: number; end: number } | null => {
  if (!rangeHeader) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return null;

  const [, rawStart, rawEnd] = match;
  if (rawStart === '' && rawEnd === '') return null;

  let start: number;
  let end: number;

  if (rawStart === '') {
    // Suffix range: bytes=-500 (last 500 bytes)
    const suffixLength = Number(rawEnd);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(0, size - suffixLength);
    end = size - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd === '' ? size - 1 : Number(rawEnd);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
    end = Math.min(end, size - 1);
  }

  if (start > end || start >= size) return null;
  return { start, end };
};

interface RouteContext {
  params: Promise<{ filepath: string[] }>;
}

export async function HEAD(_request: Request, { params }: RouteContext) {
  const { filepath } = await params;
  const filePath = resolveRecording(filepath);
  if (!filePath) return new Response(null, { status: 404 });

  const size = fs.statSync(filePath).size;
  return new Response(null, { status: 200, headers: buildHeaders(filePath, size) });
}

export async function GET(request: Request, { params }: RouteContext) {
  const { filepath } = await params;
  const filePath = resolveRecording(filepath);
  if (!filePath) {
    return new Response('ไม่พบไฟล์บันทึกการสัมภาษณ์', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }

  const size = fs.statSync(filePath).size;
  const headers = buildHeaders(filePath, size);
  const range = parseRange(request.headers.get('range'), size);

  if (range) {
    const { start, end } = range;
    const chunkSize = end - start + 1;
    const stream = Readable.toWeb(fs.createReadStream(filePath, { start, end })) as ReadableStream;
    return new Response(stream, {
      status: 206,
      headers: {
        ...headers,
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Content-Length': String(chunkSize),
      },
    });
  }

  const stream = Readable.toWeb(fs.createReadStream(filePath)) as ReadableStream;
  return new Response(stream, { status: 200, headers });
}
