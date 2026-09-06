'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Tv, 
  Sparkles, 
  ArrowRight, 
  GraduationCap, 
  Users, 
  CheckCircle2, 
  Zap, 
  Play, 
  Clock, 
  Filter,
  Award,
  Video,
  UserCheck,
  LogOut
} from 'lucide-react';
import { Major, User } from '@/types';
import MajorDetailModal from '@/components/MajorDetailModal';

export default function StudentHomePage() {
  const router = useRouter();
  const [majorsList, setMajorsList] = useState<Major[]>([]);
  const [selectedFaculty, setSelectedFaculty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalMajor, setActiveModalMajor] = useState<Major | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' });
    localStorage.removeItem('tcas_user');
    setCurrentUser(null);
    setShowLogoutConfirm(false);
  };

  useEffect(() => {
    // Check session and load majors from API
    fetch('/api/auth/session').then(r => r.json()).then(data => {
      if (data.user) setCurrentUser(data.user);
    });

    fetch('/api/majors').then(r => r.json()).then(data => {
      if (data.majors) setMajorsList(data.majors);
    });
  }, []);

  // Extract unique faculties
  const faculties = useMemo(() => {
    const set = new Set(majorsList.map((m) => m.faculty));
    return ['all', ...Array.from(set)];
  }, [majorsList]);

  // Filtered majors based on faculty & search query
  const filteredMajors = useMemo(() => {
    return majorsList.filter((m) => {
      const matchFaculty = selectedFaculty === 'all' || m.faculty === selectedFaculty;
      const matchQuery =
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.faculty.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchFaculty && matchQuery;
    });
  }, [selectedFaculty, searchQuery, majorsList]);

  const totalSeats = useMemo(() => {
    return majorsList.reduce((acc, curr) => acc + curr.seats, 0);
  }, [majorsList]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="theme-logo-title text-base font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent block">
                TCAS AI Admission
              </span>
              <span className="text-[10px] text-indigo-400 font-medium tracking-wide">
                ระบบสัมภาษณ์เข้าเรียนออนไลน์อัจฉริยะ
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <>
                <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  สวัสดี {currentUser.name}
                </span>
                {currentUser.role === 'student' && (
                  <button
                    onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3.5 py-2 rounded-xl text-xs transition"
                  >
                    <UserCheck size={14} /> แดชบอร์ดของฉัน
                  </button>
                )}
                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => router.push('/admin')}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3.5 py-2 rounded-xl text-xs transition"
                  >
                    <UserCheck size={14} /> ไปที่ Dashboard
                  </button>
                )}
                {currentUser.role === 'teacher' && (
                  <button
                    onClick={() => router.push('/faculty')}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3.5 py-2 rounded-xl text-xs transition"
                  >
                    <GraduationCap size={14} /> ไปที่หน้าอาจารย์
                  </button>
                )}
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold px-3.5 py-2 rounded-xl text-xs transition"
                >
                  <LogOut size={14} className="text-slate-400" /> ออกจากระบบ
                </button>
              </>
            ) : (
              <>
                <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  ระบบสัมภาษณ์ AI พร้อมใช้งาน
                </span>

                <button
                  onClick={() => router.push('/auth/login')}
                  className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold px-3.5 py-2 rounded-xl text-xs transition"
                >
                  <UserCheck size={14} className="text-indigo-400" /> เข้าสู่ระบบ
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/60 bg-gradient-to-b from-indigo-950/20 via-slate-950 to-slate-950 py-12 md:py-16 px-4 sm:px-6">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            <Zap size={14} className="text-amber-400 fill-amber-400" />
            เปิดรับสมัคร TCAS รอบ 1-2 • สัมภาษณ์ผ่าน AI แบบ Instant Evaluation
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight leading-tight">
            กระดานเปิดรับสมัคร <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-purple-400 bg-clip-text text-transparent">
              และสัมภาษณ์เข้าเรียนออนไลน์ด้วย AI
            </span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            เลือกล่าเป้าหมายสาขาที่คุณสนใจ ชมคลิปแนะนำหลักสูตร และเข้าสู่ห้องสัมภาษณ์ AI ได้ทันที 
            <span className="text-indigo-300 font-semibold"> โดยไม่ต้องลงทะเบียนหรือล็อกอิน</span>
          </p>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto pt-4">
            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-800 text-center">
              <GraduationCap className="mx-auto text-indigo-400 mb-1" size={22} />
              <div className="text-xl font-black text-slate-100">{majorsList.length}</div>
              <div className="text-[11px] text-slate-400">สาขาวิชาที่เปิดรับ</div>
            </div>

            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-800 text-center">
              <Users className="mx-auto text-emerald-400 mb-1" size={22} />
              <div className="text-xl font-black text-slate-100">{totalSeats}</div>
              <div className="text-[11px] text-slate-400">ที่นั่งทั้งหมด</div>
            </div>

            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-800 text-center">
              <Clock className="mx-auto text-sky-400 mb-1" size={22} />
              <div className="text-xl font-black text-slate-100">5-10 น.</div>
              <div className="text-[11px] text-slate-400">ระยะเวลาสัมภาษณ์</div>
            </div>

            <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-800 text-center">
              <Award className="mx-auto text-amber-400 mb-1" size={22} />
              <div className="text-xl font-black text-slate-100">Real-Time</div>
              <div className="text-[11px] text-slate-400">สรุปผลประเมินฉับไว</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Board Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 flex-1 w-full">
        
        {/* Filter & Search Toolbar */}
        <div className="bg-slate-900/60 backdrop-blur-md p-4 md:p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Filter size={18} className="text-indigo-400" />
                กระดานเปิดรับสมัครรายสาขา (Admission Board)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                เลือกกรองตามคณะหรือค้นหาสาขาที่ต้องการเข้าสอบสัมภาษณ์
              </p>
            </div>

            {/* Search Input Box */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="ค้นหาสาขา, คณะ, คีย์เวิร์ด..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          {/* Faculty Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2">
            <span className="text-xs text-slate-400 font-semibold whitespace-nowrap mr-1">คณะ:</span>
            {faculties.map((fac) => (
              <button
                key={fac}
                onClick={() => setSelectedFaculty(fac)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                  selectedFaculty === fac
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {fac === 'all' ? 'ทุกคณะทั้งหมด' : fac}
              </button>
            ))}
          </div>
        </div>

        {/* Majors Grid */}
        {filteredMajors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMajors.map((m) => (
              <div
                key={m.id}
                className="bg-slate-900 border border-slate-800/90 hover:border-indigo-500/50 rounded-3xl p-6 flex flex-col justify-between space-y-5 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 group"
              >
                {/* Major Card Header */}
                <div className="space-y-4">
                  {/* Badges */}
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[11px] bg-slate-950 text-slate-300 font-medium px-3 py-1 rounded-xl border border-slate-800 truncate">
                      {m.faculty}
                    </span>
                    <span className="text-[11px] bg-indigo-500/10 text-indigo-300 font-bold px-2.5 py-1 rounded-xl border border-indigo-500/20 flex-shrink-0">
                      GPAX {m.minGpax}+
                    </span>
                  </div>

                  {/* Title & Degree */}
                  <div>
                    <h3 className="text-base font-bold text-slate-100 group-hover:text-indigo-400 transition leading-snug">
                      {m.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 font-medium">
                      {m.degree} • รับ {m.seats} คน • {m.duration}
                    </p>
                  </div>

                  {/* Video Clip Preview Card */}
                  <div 
                    onClick={() => setActiveModalMajor(m)}
                    className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 cursor-pointer group/vid"
                  >
                    <img 
                      src={`https://img.youtube.com/vi/${m.videoUrl.split('/embed/')[1]}/hqdefault.jpg`} 
                      alt={`วิดีโอสาขา ${m.title}`}
                      className="w-full h-full object-cover opacity-60 group-hover/vid:opacity-80 group-hover/vid:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-indigo-600/90 text-white flex items-center justify-center shadow-lg group-hover/vid:scale-110 transition duration-300">
                        <Play size={20} className="ml-1 fill-white" />
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-3 text-[10px] font-medium text-slate-300 flex items-center gap-1.5 bg-slate-950/80 px-2.5 py-1 rounded-lg backdrop-blur-sm border border-slate-800">
                      <Tv size={12} className="text-indigo-400" /> ชมคลิปและรายละเอียด
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {m.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {m.tags.slice(0, 3).map((t, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-950 text-slate-400 px-2.5 py-0.5 rounded-lg border border-slate-800">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Major Card Actions */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <button
                    onClick={() => setActiveModalMajor(m)}
                    className="w-full bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-2 border border-slate-800 transition"
                  >
                    <Tv size={14} className="text-indigo-400" /> ดูรายละเอียด & คลิปสาขา
                  </button>

                  <button
                    onClick={() => {
                      if (!currentUser) {
                        // Not logged in → redirect to login
                        router.push(`/auth/login?redirect=/interview?majorId=${m.id}`);
                      } else {
                        // Logged in → go to interview
                        router.push(`/interview?majorId=${m.id}`);
                      }
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/20 group-hover:bg-indigo-500"
                  >
                    <Video size={14} /> {currentUser ? 'เข้าสู่ห้องสัมภาษณ์ AI' : 'ล็อกอินเพื่อสัมภาษณ์'} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
            <p className="text-sm text-slate-400">ไม่พบสาขาวิชาที่ตรงกับคำค้นหาของคุณ</p>
            <button
              onClick={() => { setSelectedFaculty('all'); setSearchQuery(''); }}
              className="text-xs text-indigo-400 font-semibold underline hover:text-indigo-300"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        )}

        {/* AI Interview Process Explanation Banner */}
        <section className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-6 md:p-8 rounded-3xl space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full inline-block mb-3">
              How It Works
            </span>
            <h3 className="text-xl font-bold text-slate-100">ขั้นตอนการสัมภาษณ์ออนไลน์ด้วย AI (3 ขั้นตอนง่ายๆ)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 font-black flex items-center justify-center text-xs">
                01
              </div>
              <h4 className="text-sm font-bold text-slate-200">เลือกสาขาวิชา & ชมคลิป</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                คลิกดูรายละเอียดและคลิปวิดีโอแนะนำของแต่ละสาขาบนกระดาน แล้วกดปุ่มสัมภาษณ์ AI
              </p>
            </div>

            <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 font-black flex items-center justify-center text-xs">
                02
              </div>
              <h4 className="text-sm font-bold text-slate-200">ฝากประวัติ & พูดตอบคำถาม</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                กรอกข้อความฝากประวัติถึงอาจารย์ เปิดกล้องพูดตอบคำถาม หรือพิมพ์ข้อความคำตอบ
              </p>
            </div>

            <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 font-black flex items-center justify-center text-xs">
                03
              </div>
              <h4 className="text-sm font-bold text-slate-200">รับผลประเมิน & อาจารย์ตรวจทาน</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                ระบบวิเคราะห์คำตอบและให้คะแนนทันที พร้อมให้อาจารย์ดูบทสนทนาและประวัติย้อนหลังได้
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-8 px-4 text-center text-xs text-slate-500 space-y-2">
        <p>© 2026 TCAS AI Admission Interview Platform • ระบบเปิดสำหรับนักเรียนและผู้สนใจทั่วไป</p>
        <p className="text-[11px] text-slate-600">อาจารย์และผู้ดูแลระบบสามารถเข้าสู่ระบบเพื่อกำหนดคำถามและตรวจผลการประเมินได้</p>
      </footer>

      {/* Major Detail & Video Modal */}
      <MajorDetailModal
        major={activeModalMajor}
        onClose={() => setActiveModalMajor(null)}
      />

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-5 animate-fadeIn">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto border border-red-500/20">
                <LogOut size={28} />
              </div>
              <h3 className="text-lg font-bold text-slate-100">ยืนยันการออกจากระบบ</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                หากคุณออกจากระบบตอนนี้ ข้อมูลการสัมภาษณ์ที่ยังไม่ได้บันทึกอาจสูญหาย
                กรุณาตรวจสอบว่าได้บันทึกผลการสัมภาษณ์ก่อนออก
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold py-3 rounded-2xl text-xs transition"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-2xl text-xs transition shadow-lg shadow-red-600/20"
              >
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
