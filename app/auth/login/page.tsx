'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Shield, Sparkles, ArrowLeft, GraduationCap, CheckCircle2, Eye, EyeOff, UserPlus } from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';
  const [mode, setMode] = useState<'login' | 'selectRole'>('login');
  const [role, setRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (newRole: 'student' | 'teacher' | 'admin') => {
    setRole(newRole);
    setError('');
    if (newRole === 'teacher') {
      setEmail('teacher@tcas.ac.th');
    } else if (newRole === 'admin') {
      setEmail('admin@tcas.ac.th');
    } else {
      setEmail('');
    }
    setPassword('');
    setMode('login');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
        return;
      }

      // Store user info in localStorage for quick access
      localStorage.setItem('tcas_user', JSON.stringify(data.user));

      // Redirect based on role or redirect param
      if (redirectTo !== '/' && data.user.role === 'student') {
        router.push(redirectTo);
      } else if (data.user.role === 'admin') {
        router.push('/admin');
      } else if (data.user.role === 'teacher') {
        router.push('/faculty');
      } else {
        router.push('/');
      }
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
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-600/20">
            <Shield size={30} />
          </div>
          <h1 className="text-2xl font-black text-slate-100">เข้าสู่ระบบ TCAS AI</h1>
          <p className="text-xs text-slate-400">
            {role === 'student' && 'เข้าใช้งานในฐานะนักเรียนเพื่อทำสัมภาษณ์ AI'}
            {role === 'teacher' && 'เข้าใช้งานสำหรับอาจารย์ผู้ตรวจ คณะกรรมการ'}
            {role === 'admin' && 'เข้าใช้งานสำหรับผู้ดูแลระบบ'}
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => handleRoleSelect('student')}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 ${
              role === 'student'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap size={16} />
            <span>นักเรียน</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect('teacher')}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 ${
              role === 'teacher'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap size={16} />
            <span>อาจารย์</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect('admin')}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 ${
              role === 'admin'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield size={16} />
            <span>ผู้ดูแล</span>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-xs text-red-400 font-semibold">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4 pt-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">อีเมล / อีเมลสถาบัน</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === 'student' ? 'somchai@example.com' : `${role}@tcas.ac.th`}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-4 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">รหัสผ่าน</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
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

          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300 flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" /> Demo Credentials:
            </div>
            {role === 'student' && <p>• นักเรียน: สมัครสมาชิกใหม่เพื่อเข้าสัมภาษณ์ AI</p>}
            {role === 'teacher' && <p>• อาจารย์: teacher@tcas.ac.th / 123456</p>}
            {role === 'admin' && <p>• ผู้ดูแลระบบ: admin@tcas.ac.th / 123456</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-xs transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
          >
            {loading ? 'กำลังเข้าสู่ระบบ...' : (
              <>
                เข้าสู่ระบบ
                {role === 'student' ? 'ในฐานะนักเรียน' : role === 'teacher' ? 'ในฐานะอาจารย์' : 'ในฐานะผู้ดูแลระบบ'}
                <Sparkles size={16} />
              </>
            )}
          </button>
        </form>

        {role === 'student' && (
          <div className="text-center text-xs text-slate-500">
            ยังไม่มีบัญชี?{' '}
            <button
              onClick={() => router.push('/auth/register')}
              className="text-indigo-400 font-semibold hover:text-indigo-300 transition flex items-center gap-1 inline-flex"
            >
              <UserPlus size={12} /> สมัครสมาชิก
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">กำลังโหลด...</div>}>
      <LoginContent />
    </Suspense>
  );
}
