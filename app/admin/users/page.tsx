'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Shield,
  Users,
  Trash2,
  ArrowLeft,
  Search,
  Sparkles,
  LogOut,
  GraduationCap,
  AlertTriangle,
} from 'lucide-react';

interface UserRecord {
  id: number;
  email: string;
  name: string;
  role: string;
  school_name: string | null;
  title_prefix: string | null;
  created_at: string;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [usersList, setUsersList] = useState<UserRecord[]>([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModal, setDeleteModal] = useState<{ show: boolean; id: number; name: string; role: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auth check
  useEffect(() => {
    fetch('/api/auth/session').then(r => r.json()).then(data => {
      if (!data.user || data.user.role !== 'admin') {
        router.push('/faculty');
        return;
      }
      setAuthLoading(false);
    }).catch(() => {
      router.push('/faculty');
    });
  }, [router]);

  // Load users
  useEffect(() => {
    if (authLoading) return;
    fetch('/api/admin/users').then(r => r.json()).then(data => {
      if (data.users) setUsersList(data.users);
    }).catch(console.error);
  }, [authLoading]);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filter users by name or email
  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return usersList;
    return usersList.filter(u =>
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [searchQuery, usersList]);

  // Delete handler
  const handleDeleteUser = async () => {
    if (!deleteModal) return;
    const { id, name } = deleteModal;
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        showNotification(data.message || `ลบสมาชิก "${name}" สำเร็จ`);
        const refreshed = await fetch('/api/admin/users').then(r => r.json());
        if (refreshed.users) setUsersList(refreshed.users);
      } else {
        showNotification(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch {
      showNotification('เกิดข้อผิดพลาดในการลบสมาชิก');
    }
    setDeleteModal(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="text-sm text-slate-400">กำลังตรวจสอบสิทธิ์...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-indigo-500 selection:text-white">

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-purple-500/30 text-white pl-4 pr-5 py-3.5 rounded-2xl shadow-2xl shadow-purple-950/50 flex items-center gap-3 text-xs font-bold animate-fadeIn">
          <div className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center animate-pulse">
            <Sparkles size={14} />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <button
              onClick={() => router.push('/admin')}
              className="w-10 h-10 rounded-2xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition border border-slate-700"
              title="กลับหน้า Admin หลัก"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold text-slate-100 tracking-tight leading-tight">จัดการสมาชิกผู้ใช้งาน</h1>
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] px-2 py-0.5 rounded-full font-bold">User Management</span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">รายชื่อผู้สมัครสมาชิกทั้งหมดในระบบ พร้อมสิทธิ์ในการจัดการและลบบัญชี</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/faculty')}
              className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-2 shadow-md shadow-indigo-600/15"
            >
              <GraduationCap size={16} /> หน้าระบบอาจารย์
            </button>
            <button
              onClick={() => router.push('/')}
              className="text-xs bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
            >
              <LogOut size={13} /> หน้ากระดานรับสมัคร
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">

        {/* Stats bar */}
        <div className="flex items-center gap-4">
          <div className="bg-slate-900/60 border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-3">
            <Users size={18} className="text-indigo-400" />
            <div>
              <div className="text-lg font-black text-slate-100">{usersList.length}</div>
              <div className="text-[10px] text-slate-400 font-bold">สมาชิกทั้งหมด</div>
            </div>
          </div>
          <div className="bg-slate-900/60 border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <div>
              <div className="text-lg font-black text-emerald-400">{filteredUsers.length}</div>
              <div className="text-[10px] text-slate-400 font-bold">ผลลัพธ์ค้นหา</div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="ค้นหาชื่อ หรือ อีเมล สมาชิก..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-slate-400 hover:text-white font-bold px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 transition"
            >
              ล้างค้นหา
            </button>
          )}
        </div>

        {/* Users Table */}
        {filteredUsers.length > 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/50">
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">ID</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">ชื่อ</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">อีเมล</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">บทบาท</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px] text-right">ดำเนินการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-950/40 transition">
                      <td className="py-3.5 px-4">
                        <span className="text-slate-500 font-mono">#{u.id}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-[11px] shadow-md shadow-indigo-950/30">
                            {u.name.substring(0, 2)}
                          </div>
                          <span className="font-bold text-slate-200">{u.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-slate-400 font-medium">{u.email}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        {u.role === 'admin' && (
                          <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] px-2.5 py-1 rounded-full font-bold">
                            Admin
                          </span>
                        )}
                        {u.role === 'teacher' && (
                          <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] px-2.5 py-1 rounded-full font-bold">
                            Teacher
                          </span>
                        )}
                        {u.role === 'student' && (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] px-2.5 py-1 rounded-full font-bold">
                            Student
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {u.role !== 'admin' ? (
                          <button
                            onClick={() => setDeleteModal({ show: true, id: u.id, name: u.name, role: u.role })}
                            className="bg-red-950/20 hover:bg-red-900/20 border border-red-950 hover:border-red-500/30 text-red-400 font-bold px-3 py-1.5 rounded-xl text-[11px] transition inline-flex items-center gap-1"
                          >
                            <Trash2 size={11} /> ลบสมาชิก
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-600 font-medium">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
            <Users size={32} className="mx-auto text-slate-600" />
            <p className="text-sm text-slate-400">
              {searchQuery ? `ไม่พบสมาชิกที่ตรงกับ "${searchQuery}"` : 'ยังไม่มีข้อมูลสมาชิกในระบบ'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-indigo-400 font-semibold underline hover:text-indigo-300"
              >
                ล้างตัวกรองค้นหา
              </button>
            )}
          </div>
        )}

      </main>

      {/* Delete User Confirm Modal */}
      {deleteModal && deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-850 rounded-3xl w-full max-w-md p-6 text-center space-y-5 shadow-2xl border-t-4 border-red-500">

            <div className="w-13 h-13 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20 flex items-center justify-center mx-auto">
              <AlertTriangle size={28} className="animate-bounce" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-black text-slate-100">ยืนยันการลบสมาชิก?</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                คุณกำลังจะลบสมาชิก <strong className="text-slate-200">&quot;{deleteModal.name}&quot;</strong> ออกจากระบบ
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-xs text-slate-400 text-left space-y-1.5">
              <span className="font-bold block text-red-400 text-[10px] uppercase tracking-wider">ผลกระทบที่จะเกิดขึ้น:</span>
              <p>- ข้อมูลการสมัครและผลสัมภาษณ์ทั้งหมดของสมาชิกจะถูกลบอย่างถาวร</p>
              <p>- สมาชิกจะไม่สามารถเข้าสู่ระบบได้อีก</p>
              <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-850 italic">*ข้อมูลจะไม่สามารถเรียกคืนได้</p>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={() => setDeleteModal(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-2.5 rounded-xl text-xs transition"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleDeleteUser}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-black py-2.5 rounded-xl text-xs transition shadow-lg shadow-red-600/25"
              >
                ยืนยันการลบสมาชิก
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
