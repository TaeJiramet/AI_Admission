'use client';

import { VideoOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getInterviewRecording } from '@/lib/interview-recordings';

export default function InterviewRecordingPlayer({ recordingId }: { recordingId?: string }) {
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(recordingId));

  useEffect(() => {
    let objectUrl: string | null = null;
    if (!recordingId) {
      return;
    }

    getInterviewRecording(recordingId)
      .then((blob) => {
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setRecordingUrl(objectUrl);
        }
      })
      .finally(() => setIsLoading(false));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [recordingId]);

  if (isLoading) return <p className="text-xs text-slate-400">กำลังโหลดคลิปสัมภาษณ์...</p>;

  if (!recordingUrl) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8 text-center text-xs text-slate-400">
        <VideoOff size={26} className="mx-auto mb-3 text-slate-500" />
        ไม่พบคลิปสัมภาษณ์สำหรับผู้สมัครรายนี้
      </div>
    );
  }

  return <video controls className="w-full rounded-2xl border border-slate-800 bg-black" src={recordingUrl} />;
}
