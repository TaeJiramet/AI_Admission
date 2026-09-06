'use client';

import { VideoOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getInterviewRecording } from '@/lib/interview-recordings';

interface Props {
  recordingId?: string;
  recordingPath?: string;
}

export default function InterviewRecordingPlayer({ recordingId, recordingPath }: Props) {
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    const loadRecording = async () => {
      setIsLoading(true);

      // 1) Prefer server-hosted file (with cache-bust)
      if (recordingPath && !cancelled) {
        const cacheBustUrl = `${recordingPath}?v=${Date.now()}`;
        try {
          const headRes = await fetch(cacheBustUrl, { method: 'HEAD' });
          if (!cancelled && headRes.ok) {
            setRecordingUrl(cacheBustUrl);
            setIsLoading(false);
            return;
          }
        } catch {
          // URL not reachable, fall through to IndexedDB
        }
      }

      // 2) Fall back to IndexedDB (client-side browser storage)
      if (recordingId && !cancelled) {
        try {
          const blob = await getInterviewRecording(recordingId);
          if (!cancelled && blob) {
            objectUrl = URL.createObjectURL(blob);
            setRecordingUrl(objectUrl);
          }
        } catch {
          // IndexedDB not available
        }
      }

      if (!cancelled) setIsLoading(false);
    };

    loadRecording();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [recordingId, recordingPath]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8 text-center text-xs text-slate-400">
        <div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-3" />
        กำลังโหลดคลิปสัมภาษณ์...
      </div>
    );
  }

  if (!recordingUrl) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8 text-center text-xs text-slate-400">
        <VideoOff size={26} className="mx-auto mb-3 text-slate-500" />
        ไม่พบคลิปสัมภาษณ์สำหรับผู้สมัครรายนี้
      </div>
    );
  }

  return (
    <video
      controls
      className="w-full h-auto rounded-2xl border border-slate-800 bg-black"
      src={recordingUrl}
    />
  );
}
