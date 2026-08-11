'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Sparkles, ArrowLeft, GraduationCap, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<'faculty' | 'admin'>('faculty');
  const [username, setUsername] = useState('teacher@tcas.ac.th');
  const [password, setPassword] = useState('123456');

  const handleRoleSelect = (newRole: 'faculty' | 'admin') => {
    setRole(newRole);
    if (newRole === 'faculty') {
      setUsername('teacher@tcas.ac.th');
    } else if (newRole === 'admin') {
      setUsername('admin@tcas.ac.th');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.setItem('user_role', role);
      localStorage.setItem('user_name', username.split('@')[0] || 'User');
    }

    if (role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/faculty');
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
          <ArrowLeft size={14} /> กลับสู่กระดานรับสมัคร (หน้าผู้ใช้ทั่วไป)
        </button>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-600/20">
            <Shield size={30} />
          </div>
          <h1 className="text-2xl font-black text-slate-100">เข้าสู่ระบบ TCAS AI</h1>
          <p className="text-xs text-slate-400">
            เข้าใช้งานสำหรับอาจารย์ผู้ตรวจ คณะกรรมการ และผู้ดูแลระบบ
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => handleRoleSelect('faculty')}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 ${
              role === 'faculty'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap size={16} />
            <span>อาจารย์ผู้ตรวจ</span>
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
            <span>ผู้ดูแลระบบ</span>
          </button>

        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4 pt-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">อีเมล / อีเมลสถาบัน</label>
            <div className="relative">
              <input
                type="email"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">รหัสผ่าน</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300 flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" /> Demo Credentials:
            </div>
            {role === 'faculty' && <p>• อาจารย์: สิทธิ์ดูบันทึกผู้สมัคร, คะแนน AI, และกำหนดคำถาม</p>}
            {role === 'admin' && <p>• ผู้ดูแลระบบ: สิทธิ์บริหารจัดการระบบและจัดการสาขาวิชา</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-2xl text-xs transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
          >
            เข้าสู่ระบบในฐานะ {role === 'faculty' ? 'อาจารย์ผู้ตรวจ' : 'ผู้ดูแลระบบ'} <Sparkles size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
