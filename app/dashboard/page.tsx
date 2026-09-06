'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  BarChart3,
  User,
  GraduationCap,
  Sparkles,
  Eye,
  X,
  TrendingUp,
  History,
} from 'lucide-react';
import { User as UserType } from '@/types';

interface InterviewRecord {
  id: number;
  student_id: number;
  major_id: string;
  major_title: string;
  major_faculty: string;
  overall_score: number;
  motivation_score: number;
  knowledge_score: number;
  communication_score: number;
  problem_solving_score: number;
  ai_summary: string | null;
  strengths: string | null;
  recommendations: string | null;
  qa_transcripts: string;
  status: string;
  teacher_notes: string | null;
  bio_note: string | null;
  created_at: string;
}

interface DetailModal {
  record: InterviewRecord;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  passed: {
    label: 'ผ่านการประเมิน',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
  },
  review: {
    label: 'รอการประเมิน',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
  },
  failed: {
    label: 'ต้องปรับปรุง',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
  },
};

function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.review;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border ${config.bg} ${config.color} ${config.border}`}
    >
      {status === 'passed' && <CheckCircle2 size={12} />}
      {status === 'review' && <Clock size={12} />}
      {status === 'failed' && <AlertTriangle size={12} />}
      {config.label}
    </span>
  );
}

function ScoreBar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-[11px]">
        <span className="text-slate-400 font-medium">{label}</span>
        <span className="font-bold text-slate-200">{score}%</span>
      </div>
      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [interviewResults, setInterviewResults] = useState<InterviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailModal, setDetailModal] = useState<DetailModal | null>(null);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.push('/auth/login');
          return;
        }
        setCurrentUser(data.user);
        setAuthChecked(true);
      })
      .catch(() => {
        router.push('/auth/login');
      });
  }, [router]);

  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);
    fetch('/api/interview/results')
      .then((r) => r.json())
      .then((data) => {
        setInterviewResults(data.results || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [currentUser]);

  const stats = useMemo(() => {
    const total = interviewResults.length;
    const passed = interviewResults.filter((r) => r.status === 'passed').length;
    const review = interviewResults.filter((r) => r.status === 'review').length;
    const failed = interviewResults.filter((r) => r.status === 'failed').length;
    const avgScore =
      total > 0
        ? Math.round(interviewResults.reduce((sum, r) => sum + r.overall_score, 0) / total)
        : 0;
    const uniqueMajors = new Set(interviewResults.map((r) => r.major_id)).size;
    return { total, passed, review, failed, avgScore, uniqueMajors };
  }, [interviewResults]);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          กำลังตรวจสอบสิทธิ์...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-5xl mx-auto w-full relative z-10 space-y-8">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800"
          >
            <ArrowLeft size={16} /> กลับสู่กระดานรับสมัคร
          </button>
          <span className="text-xs text-slate-500">
            หน้าแดชบอร์ดนักเรียน
          </span>
        </div>

        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <User size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-100">
                แดชบอร์ดของฉัน
              </h1>
              <p className="text-xs text-slate-400">
                สวัสดี {currentUser?.name} — ดูประวัติการสัมภาษณ์และสถานะสาขาทั้งหมด
              </p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <History size={20} />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-100">{stats.total}</div>
              <div className="text-[11px] text-slate-400 font-medium">
                การสัมภาษณ์ทั้งหมด
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="text-2xl font-black text-emerald-400">{stats.passed}</div>
              <div className="text-[11px] text-slate-400 font-medium">
                ผ่านการประเมิน
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Clock size={20} />
            </div>
            <div>
              <div className="text-2xl font-black text-amber-400">{stats.review}</div>
              <div className="text-[11px] text-slate-400 font-medium">
                รอการประเมิน
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/20">
              <TrendingUp size={20} />
            </div>
            <div>
              <div className="text-2xl font-black text-sky-400">
                {stats.avgScore}
                <span className="text-xs text-slate-500 font-normal ml-0.5">%</span>
              </div>
              <div className="text-[11px] text-slate-400 font-medium">
                คะแนนเฉลี่ย
              </div>
            </div>
          </div>
        </div>

        {/* Quick Info Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <GraduationCap size={14} className="text-indigo-400" />
              สาขาที่เคยสัมภาษณ์:{' '}
              <strong className="text-slate-200">{stats.uniqueMajors}</strong> สาขา
            </span>
            <span className="text-slate-700">|</span>
            <span className="flex items-center gap-1.5">
              <Award size={14} className="text-emerald-400" />
              อัตราผ่าน:{' '}
              <strong className="text-emerald-400">
                {stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0}%
              </strong>
            </span>
          </div>
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-2xl text-xs transition shadow-lg shadow-indigo-600/20"
          >
            <Sparkles size={14} /> เข้าสัมภาษณ์สาขาใหม่
          </button>
        </div>

        {/* Interview History Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <History size={18} className="text-indigo-400" />
              ประวัติการสัมภาษณ์ย้อนหลัง
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              แสดงรายการล่าสุดไปเก่าสุด — กด &quot;ดูรายละเอียด&quot; เพื่อดู Feedback ย้อนหลัง
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="flex items-center justify-center gap-3 text-xs text-slate-400">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                กำลังโหลดประวัติการสัมภาษณ์...
              </div>
            </div>
          ) : interviewResults.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
                <FileText size={28} />
              </div>
              <p className="text-sm text-slate-400 font-medium">
                ยังไม่มีประวัติการสัมภาษณ์
              </p>
              <p className="text-xs text-slate-500">
                เริ่มต้นสัมภาษณ์ AI กับสาขาที่คุณสนใจ เพื่อดูผลประเมินที่นี่
              </p>
              <button
                onClick={() => router.push('/')}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-2xl text-xs transition shadow-lg shadow-indigo-600/20"
              >
                <Sparkles size={14} /> เลือกสาขาเพื่อสัมภาษณ์
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-[11px] text-slate-400 font-semibold border-b border-slate-800">
                      <th className="text-left px-6 py-3">สาขาวิชา / คณะ</th>
                      <th className="text-left px-4 py-3">วันที่สัมภาษณ์</th>
                      <th className="text-center px-4 py-3">คะแนนรวม</th>
                      <th className="text-center px-4 py-3">สถานะ</th>
                      <th className="text-center px-6 py-3">การดำเนินการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {interviewResults.map((record) => (
                      <tr
                        key={record.id}
                        className="hover:bg-slate-800/30 transition"
                      >
                        <td className="px-6 py-4">
                          <div className="space-y-0.5">
                            <div className="text-xs font-bold text-slate-100">
                              {record.major_title}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {record.major_faculty}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-[11px] text-slate-400">
                            {formatDate(record.created_at)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1 text-sm font-black ${
                              record.overall_score >= 70
                                ? 'text-emerald-400'
                                : record.overall_score >= 50
                                  ? 'text-amber-400'
                                  : 'text-red-400'
                            }`}
                          >
                            {record.overall_score}
                            <span className="text-[10px] text-slate-500 font-normal">
                              / 100
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <StatusBadge status={record.status} />
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => setDetailModal({ record })}
                            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-1.5 rounded-xl text-[11px] border border-slate-700 transition"
                          >
                            <Eye size={12} className="text-indigo-400" /> ดูรายละเอียด
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-slate-800/80">
                {interviewResults.map((record) => (
                  <div key={record.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs font-bold text-slate-100 truncate">
                          {record.major_title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {record.major_faculty}
                        </div>
                      </div>
                      <StatusBadge status={record.status} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{formatDate(record.created_at)}</span>
                      <span
                        className={`font-black ${
                          record.overall_score >= 70
                            ? 'text-emerald-400'
                            : record.overall_score >= 50
                              ? 'text-amber-400'
                              : 'text-red-400'
                        }`}
                      >
                        {record.overall_score}%
                      </span>
                    </div>
                    <button
                      onClick={() => setDetailModal({ record })}
                      className="w-full flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-2 rounded-xl text-[11px] border border-slate-700 transition"
                    >
                      <Eye size={12} className="text-indigo-400" /> ดูรายละเอียดผลการสัมภาษณ์
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer spacer */}
        <div className="h-4" />
      </div>

      {/* Detail Modal */}
      {detailModal && (
        <DetailModalContent
          record={detailModal.record}
          onClose={() => setDetailModal(null)}
        />
      )}
    </div>
  );
}

function DetailModalContent({
  record,
  onClose,
}: {
  record: InterviewRecord;
  onClose: () => void;
}) {
  const strengths: string[] = record.strengths
    ? (() => {
        try { return JSON.parse(record.strengths); } catch { return []; }
      })()
    : [];

  const recommendations: string[] = record.recommendations
    ? (() => {
        try { return JSON.parse(record.recommendations); } catch { return []; }
      })()
    : [];

  const qaTranscripts: Array<{ questionText: string; answerText: string }> =
    record.qa_transcripts
      ? (() => {
          try { return JSON.parse(record.qa_transcripts); } catch { return []; }
        })()
      : [];

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 pt-8 md:pt-16 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl shadow-2xl space-y-0 animate-fadeIn">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Award size={18} className="text-indigo-400" />
              รายละเอียดผลการสัมภาษณ์
            </h2>
            <p className="text-[11px] text-slate-500">
              {record.major_title} — {formatDate(record.created_at)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition border border-slate-700"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Overall Score */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold">
                คะแนนภาพรวม (Overall Score)
              </span>
              <StatusBadge status={record.status} />
            </div>
            <div className="text-right">
              <span
                className={`text-4xl font-black ${
                  record.overall_score >= 70
                    ? 'text-emerald-400'
                    : record.overall_score >= 50
                      ? 'text-amber-400'
                      : 'text-red-400'
                }`}
              >
                {record.overall_score}
              </span>
              <span className="text-xs text-slate-500 font-normal ml-1">/ 100</span>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <BarChart3 size={14} className="text-indigo-400" /> รายละเอียดคะแนนแต่ละด้าน
            </h3>
            <ScoreBar
              label="ความตั้งใจ & แรงจูงใจ"
              score={record.motivation_score}
              color="bg-emerald-500"
            />
            <ScoreBar
              label="ความรู้พื้นฐานสาขา"
              score={record.knowledge_score}
              color="bg-indigo-500"
            />
            <ScoreBar
              label="การสื่อสาร & ภาษา"
              score={record.communication_score}
              color="bg-sky-500"
            />
            <ScoreBar
              label="การแก้ปัญหา & ตรรกะ"
              score={record.problem_solving_score}
              color="bg-amber-500"
            />
          </div>

          {/* AI Summary */}
          {record.ai_summary && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-2">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <Sparkles size={14} className="text-purple-400" /> บทสรุปจาก AI
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {record.ai_summary}
              </p>
            </div>
          )}

          {/* Strengths & Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {strengths.length > 0 && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 size={14} /> จุดแข็งที่แสดงออก
                </h3>
                <ul className="space-y-1.5">
                  {strengths.map((s, i) => (
                    <li
                      key={i}
                      className="text-[11px] text-slate-300 leading-relaxed flex items-start gap-2"
                    >
                      <span className="text-emerald-400 mt-0.5">•</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {recommendations.length > 0 && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-amber-400 flex items-center gap-2">
                  <AlertTriangle size={14} /> ข้อเสนอแนะเพื่อพัฒนา
                </h3>
                <ul className="space-y-1.5">
                  {recommendations.map((r, i) => (
                    <li
                      key={i}
                      className="text-[11px] text-slate-300 leading-relaxed flex items-start gap-2"
                    >
                      <span className="text-amber-400 mt-0.5">•</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Teacher Notes */}
          {record.teacher_notes && (
            <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-5 space-y-2">
              <h3 className="text-xs font-bold text-indigo-400 flex items-center gap-2">
                <FileText size={14} /> บันทึกจากอาจารย์ผู้ตรวจ
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {record.teacher_notes}
              </p>
            </div>
          )}

          {/* Q&A Transcripts */}
          {qaTranscripts.length > 0 && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <FileText size={14} className="text-sky-400" /> บทสนทนาการสัมภาษณ์
              </h3>
              <div className="space-y-4">
                {qaTranscripts.map((qa, i) => (
                  <div key={i} className="space-y-2">
                    <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-3">
                      <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                        คำถามที่ {i + 1}
                      </span>
                      <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                        {qa.questionText}
                      </p>
                    </div>
                    <div className="bg-slate-800/50 border border-slate-800 rounded-xl p-3 ml-4">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        คำตอบ
                      </span>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {qa.answerText}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-5 py-2.5 rounded-2xl text-xs border border-slate-700 transition"
          >
            ปิดรายละเอียด
          </button>
        </div>
      </div>
    </div>
  );
}
