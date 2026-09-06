'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, Sparkles, ArrowLeft, GraduationCap, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [titlePrefix, setTitlePrefix] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน');
      return;
    }

    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }

    // Validate name: only Thai/English letters and spaces
    const nameRegex = /^[ก-๐a-zA-Z\s]+$/;
    if (!titlePrefix) {
      setError('กรุณาเลือกคำนำหน้านาม');
      return;
    }

    if (!nameRegex.test(name)) {
      setError('ชื่อ-นามสกุล ต้องเป็นตัวอักษรภาษาไทยหรืออังกฤษและเว้นวรรคเท่านั้น');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, password, schoolName, titlePrefix }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'เกิดข้อผิดพลาด');
        return;
      }

      // Store user info in localStorage for quick access
      localStorage.setItem('tcas_user', JSON.stringify(data.user));
      router.push('/');
    } catch {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 blur-[140px] rounded-full pointer-events-none"></div>

      <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl space-y-6 relative z-10 animate-fadeIn">
        
        {/* Top Back Home Button */}
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition"
        >
          <ArrowLeft size={14} /> กลับสู่กระดานรับสมัคร
        </button>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-600/20">
            <UserPlus size={30} />
          </div>
          <h1 className="text-2xl font-black text-slate-100">สมัครสมาชิก TCAS AI</h1>
          <p className="text-xs text-slate-400">
            สร้างบัญชีนักเรียนเพื่อเข้าสัมภาษณ์ AI และติดตามผลการประเมิน
          </p>
        </div>

        {/* Title Prefix + Name */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300 block">ชื่อ-นามสกุล</label>
          <div className="flex gap-2">
            <select
              value={titlePrefix}
              onChange={(e) => setTitlePrefix(e.target.value)}
              required
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition w-[180px] flex-shrink-0"
            >
              <option value="" disabled>-- เลือกคำนำหน้านาม --</option>
              <option value="นาย">นาย</option>
              <option value="นาง">นาง</option>
              <option value="นางสาว">นางสาว</option>
            </select>
            <input
              type="text"
              required
              placeholder="เช่น สมชาย ใจดี"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-4 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-xs text-red-400 font-semibold">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-4 pt-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">โรงเรียน / สถาบันเดิม</label>
            <input
              type="text"
              placeholder="เช่น โรงเรียนเตรียมอุดมศึกษา"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-4 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">อีเมล</label>
            <input
              type="email"
              required
              placeholder="เช่น somchai@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-4 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">รหัสผ่าน</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">ยืนยันรหัสผ่าน</label>
            <input
              type="password"
              required
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-4 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-xs transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
          >
            {loading ? 'กำลังสมัครสมาชิก...' : <>สมัครสมาชิก <Sparkles size={16} /></>}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          มีบัญชีอยู่แล้ว?{' '}
          <button
            onClick={() => router.push('/auth/login')}
            className="text-indigo-400 font-semibold hover:text-indigo-300 transition"
          >
            เข้าสู่ระบบ
          </button>
        </div>
      </div>
    </div>
  );
}
