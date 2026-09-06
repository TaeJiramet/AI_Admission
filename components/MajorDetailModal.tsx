'use client';

import { useState } from 'react';
import { Major } from '@/types';
import { 
  X, 
  Play, 
  BookOpen, 
  Award, 
  Briefcase, 
  GraduationCap, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight,
  Tv,
  DollarSign,
  Users,
  Clock
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface MajorDetailModalProps {
  major: Major | null;
  onClose: () => void;
}

export default function MajorDetailModal({ major, onClose }: MajorDetailModalProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'video' | 'overview' | 'criteria'>('video');

  if (!major) return null;

  const handleStartInterview = () => {
    onClose();
    // Check if user is logged in via session cookie
    fetch('/api/auth/session').then(r => r.json()).then(data => {
      if (data.user) {
        router.push(`/interview?majorId=${major.id}`);
      } else {
        router.push(`/auth/login?redirect=/interview?majorId=${major.id}`);
      }
    }).catch(() => {
      router.push(`/auth/login?redirect=/interview?majorId=${major.id}`);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-900/90 sticky top-0 z-10">
          <div className="space-y-1 pr-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
                {major.faculty}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
                {major.degree}
              </span>
              <span className="text-xs font-bold px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                เปิดรับสมัคร (TCAS)
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-100 mt-2">{major.title}</h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition flex-shrink-0"
            aria-label="ปิดหน้าต่าง"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-6 gap-4 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('video')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
              activeTab === 'video'
                ? 'border-indigo-500 text-indigo-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tv size={16} /> คลิปแนะนำสาขา (Video Intro)
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-indigo-500 text-indigo-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen size={16} /> รายละเอียด & จุดเด่นหลักสูตร
          </button>

          <button
            onClick={() => setActiveTab('criteria')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
              activeTab === 'criteria'
                ? 'border-indigo-500 text-indigo-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award size={16} /> คุณสมบัติ & เกณฑ์สัมภาษณ์
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Tab 1: Video */}
          {activeTab === 'video' && (
            <div className="space-y-4">
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
                <iframe
                  src={`${major.videoUrl}?autoplay=1&mute=0`}
                  title={`คลิปแนะนำสาขา ${major.title}`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 flex items-start gap-3">
                <Sparkles className="text-indigo-400 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">เกี่ยวกับการสัมภาษณ์ด้วย AI</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    วิดีโอนี้สรุปภาพรวมการเรียนการสอน จุดเด่น และบรรยากาศของสาขา {major.title} หลังชมคลิปแล้ว คุณสามารถกดปุ่มเริ่มสัมภาษณ์ AI ด้านล่างเพื่อตอบคำถามจำลองได้ทันที
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Overview & Highlights */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-2">รายละเอียดหลักสูตร</h3>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-slate-800/80">
                  {major.description}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                  <Sparkles size={16} className="text-amber-400" /> จุดเด่นของหลักสูตร (Key Highlights)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {major.highlights.map((highlight, idx) => (
                    <div key={idx} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex items-start gap-3">
                      <CheckCircle2 size={16} className="text-indigo-400 flex-shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-300">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                  <Briefcase size={16} className="text-emerald-400" /> โอกาสและอาชีพหลังสำเร็จการศึกษา
                </h3>
                <div className="flex flex-wrap gap-2">
                  {major.careerPaths.map((career, idx) => (
                    <span 
                      key={idx} 
                      className="text-xs bg-slate-950 text-emerald-300 border border-emerald-500/20 px-3.5 py-1.5 rounded-xl font-medium"
                    >
                      💼 {career}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Criteria & Qualification */}
          {activeTab === 'criteria' && (
            <div className="space-y-6">
              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
                  <Users className="mx-auto text-indigo-400 mb-1" size={20} />
                  <span className="text-[10px] text-slate-400 block font-medium">จำนวนรับ</span>
                  <span className="text-sm font-bold text-slate-100">{major.seats} คน</span>
                </div>
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
                  <GraduationCap className="mx-auto text-amber-400 mb-1" size={20} />
                  <span className="text-[10px] text-slate-400 block font-medium">เกรดเฉลี่ยขั้นต่ำ</span>
                  <span className="text-sm font-bold text-amber-400">GPAX {major.minGpax}+</span>
                </div>
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
                  <Clock className="mx-auto text-sky-400 mb-1" size={20} />
                  <span className="text-[10px] text-slate-400 block font-medium">ระยะเวลาศึกษา</span>
                  <span className="text-sm font-bold text-slate-100">{major.duration}</span>
                </div>
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
                  <DollarSign className="mx-auto text-emerald-400 mb-1" size={20} />
                  <span className="text-[10px] text-slate-400 block font-medium">ค่าธรรมเนียมการศึกษา</span>
                  <span className="text-xs font-bold text-slate-100">{major.tuitionFee}</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3">คุณสมบัติเฉพาะของผู้สมัคร</h3>
                <ul className="space-y-2.5">
                  {major.qualifications.map((qual, idx) => (
                    <li key={idx} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-start gap-2.5 text-xs text-slate-300">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                        {idx + 1}
                      </span>
                      <span>{qual}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3">ตัวอย่างแนวคำถามสัมภาษณ์ AI ของสาขานี้</h3>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                  {major.interviewQuestions.map((q, idx) => (
                    <div key={idx} className="text-xs text-slate-400 flex items-start gap-2">
                      <span className="text-indigo-400 font-semibold">•</span>
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/90 flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-0 z-10">
          <div className="text-xs text-slate-400 text-center sm:text-left">
            ✨ ไม่ต้องลงทะเบียนล็อกอิน • เริ่มสัมภาษณ์ AI และรู้ผลได้ทันที
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition w-full sm:w-auto"
            >
              ปิด
            </button>
            <button
              onClick={handleStartInterview}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 w-full sm:w-auto"
            >
              เข้าสู่ห้องสัมภาษณ์ AI <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
