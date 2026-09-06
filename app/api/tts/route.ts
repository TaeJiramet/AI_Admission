import googleTTS from 'google-tts-api';

export const runtime = 'nodejs';

/**
 * POST /api/tts
 * Body: { text: string }
 * Returns: audio/mpeg buffer (MP3)
 *
 * Uses google-tts-api (free, no API key) to synthesize Thai speech.
 * Supports up to ~200 characters per call (Google's limit).
 * For longer text, splits into chunks and concatenates.
 */
export async function POST(request: Request) {
  const { text } = (await request.json()) as { text?: unknown };

  if (typeof text !== 'string' || !text.trim()) {
    return Response.json({ error: 'กรุณาส่งข้อความคำถาม' }, { status: 400 });
  }

  if (text.length > 5000) {
    return Response.json({ error: 'ข้อความยาวเกินไป (สูงสุด 5000 ตัวอักษร)' }, { status: 400 });
  }

  try {
    // google-tts-api splits long text automatically, but we chunk
    // at sentence boundaries to produce natural pauses.
    const chunks = splitTextIntoChunks(text, 200);
    const audioBuffers: Buffer[] = [];

    for (const chunk of chunks) {
      const url = googleTTS.getAudioUrl(chunk, {
        lang: 'th',
        slow: false,
        host: 'https://translate.google.com',
      });

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Google TTS responded with HTTP ${res.status}`);
      }

      const arrayBuffer = await res.arrayBuffer();
      audioBuffers.push(Buffer.from(arrayBuffer));
    }

    // Concatenate all chunks into a single MP3 buffer
    const combined = Buffer.concat(audioBuffers);

    return new Response(combined, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=3600',
        'Content-Length': String(combined.length),
      },
    });
  } catch (error) {
    console.error('[TTS] Error generating audio:', error);
    return Response.json(
      { error: 'ไม่สามารถสร้างเสียงคำถามได้ กรุณาลองใหม่อีกครั้ง' },
      { status: 502 },
    );
  }
}

/**
 * GET /api/tts?text=...
 * Convenience: allows <audio src="/api/tts?text=..."> directly.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const text = searchParams.get('text');

  if (!text || !text.trim()) {
    return Response.json({ error: 'กรุณาส่งข้อความคำถาม' }, { status: 400 });
  }

  if (text.length > 5000) {
    return Response.json({ error: 'ข้อความยาวเกินไป (สูงสุด 5000 ตัวอักษร)' }, { status: 400 });
  }

  try {
    const chunks = splitTextIntoChunks(text, 200);
    const audioBuffers: Buffer[] = [];

    for (const chunk of chunks) {
      const url = googleTTS.getAudioUrl(chunk, {
        lang: 'th',
        slow: false,
        host: 'https://translate.google.com',
      });

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Google TTS responded with HTTP ${res.status}`);
      }

      const arrayBuffer = await res.arrayBuffer();
      audioBuffers.push(Buffer.from(arrayBuffer));
    }

    const combined = Buffer.concat(audioBuffers);

    return new Response(combined, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=3600',
        'Content-Length': String(combined.length),
      },
    });
  } catch (error) {
    console.error('[TTS] Error generating audio:', error);
    return Response.json(
      { error: 'ไม่สามารถสร้างเสียงคำถามได้ กรุณาลองใหม่อีกครั้ง' },
      { status: 502 },
    );
  }
}

/**
 * Split text into chunks at natural boundaries ( sentence-enders, commas, spaces ).
 * Each chunk stays under `maxLen` characters.
 */
function splitTextIntoChunks(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) return [text];

  const chunks: string[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }

    // Find the last natural break point within maxLen
    let splitIdx = -1;
    const searchArea = remaining.slice(0, maxLen);

    // Try sentence endings first
    for (const delim of ['?', '!', '.', '。', '\n']) {
      const idx = searchArea.lastIndexOf(delim);
      if (idx > splitIdx) splitIdx = idx;
    }

    // Then commas
    if (splitIdx < maxLen * 0.3) {
      for (const delim of [',', '，', ';', ' ', ' ']) {
        const idx = searchArea.lastIndexOf(delim);
        if (idx > splitIdx) splitIdx = idx;
      }
    }

    // Fallback: hard cut at maxLen
    if (splitIdx < 0) splitIdx = maxLen - 1;

    chunks.push(remaining.slice(0, splitIdx + 1));
    remaining = remaining.slice(splitIdx + 1).trimStart();
  }

  return chunks;
}
