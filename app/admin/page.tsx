'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Shield, 
  Users, 
  CheckCircle2, 
  Clock, 
  GraduationCap, 
  LogOut, 
  Sparkles, 
  ArrowRight,
  Trash2,
  X,
  PlusCircle,
  Search,
  Sliders,
  Video,
  Pencil,
  AlertTriangle,
  UserCircle,
} from 'lucide-react';
import { Major, ApplicationRecord } from '@/types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [majors, setMajors] = useState<Major[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<{role: string} | null>(null);
  
  // Search and filter state for majors list
  const [majorSearch, setMajorSearch] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMajor, setEditingMajor] = useState<Major | null>(null);

  // Custom Delete Modal State
  const [deleteModal, setDeleteModal] = useState<{
    show: boolean;
    id: string;
    title: string;
  } | null>(null);

  // Success Notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form Fields State
  const [formTitle, setFormTitle] = useState('');
  const [formFaculty, setFormFaculty] = useState('');
  const [formDegree, setFormDegree] = useState('');
  const [formMinGpax, setFormMinGpax] = useState('2.50');
  const [formSeats, setFormSeats] = useState<number>(30);
  const [formDuration, setFormDuration] = useState('4 ปี');
  const [formTuitionFee, setFormTuitionFee] = useState('');
  const [formVideoUrl, setFormVideoUrl] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formHighlights, setFormHighlights] = useState<string[]>([]);
  const [formQualifications, setFormQualifications] = useState<string[]>([]);
  const [formCareerPaths, setFormCareerPaths] = useState<string[]>([]);
  const [formTags, setFormTags] = useState<string[]>([]);
  const [formStatus, setFormStatus] = useState<'open' | 'closing_soon' | 'quota_full'>('open');
  const [formInterviewQuestions, setFormInterviewQuestions] = useState<string[]>([]);

  // Individual Form Add Item states
  const [newHighlight, setNewHighlight] = useState('');
  const [newQualification, setNewQualification] = useState('');
  const [newCareerPath, setNewCareerPath] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newQuestion, setNewQuestion] = useState('');

  // Check role on mount — only admin allowed
  useEffect(() => {
    fetch('/api/auth/session').then(r => r.json()).then(data => {
      if (!data.user || data.user.role !== 'admin') {
        router.push('/faculty');
        return;
      }
      setCurrentUser(data.user);
      setAuthLoading(false);
    }).catch(() => {
      router.push('/faculty');
    });
  }, [router]);

  // Load state on mount from SQLite API
  useEffect(() => {
    if (authLoading || !currentUser) return;

    // Load majors from SQLite
    fetch('/api/majors').then(r => r.json()).then(data => {
      if (data.majors) setMajors(data.majors);
    }).catch(console.error);

    // Load applications from SQLite
    fetch('/api/interview/results').then(r => r.json()).then(data => {
      if (data.results) {
        const mapped: ApplicationRecord[] = data.results.map((r: Record<string, unknown>) => ({
          id: `TCAS-AI-${String(r.id).padStart(6, '0')}`,
          studentId: r.student_id,
          applicantName: r.student_name,
          applicantEmail: r.student_email,
          schoolName: r.student_school || '',
          bioNote: r.bio_note || '',
          majorId: r.major_id,
          majorTitle: r.major_title,
          faculty: r.major_faculty,
          overallScore: r.overall_score,
          scores: {
            motivation: r.motivation_score,
            knowledge: r.knowledge_score,
            communication: r.communication_score,
            problemSolving: r.problem_solving_score,
          },
          qaTranscripts: JSON.parse(r.qa_transcripts as string || '[]'),
          aiSummary: r.ai_summary || '',
          strengths: r.strengths ? JSON.parse(r.strengths as string) : [],
          recommendations: r.recommendations ? JSON.parse(r.recommendations as string) : [],
          teacherNotes: r.teacher_notes || undefined,
          status: r.status as 'passed' | 'review' | 'failed',
          timestamp: r.created_at || '',
        }));
        setApplications(mapped);
      }
    }).catch(console.error);
  }, [authLoading, currentUser]);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const passedCount = applications.filter((a) => a.status === 'passed').length;
  const reviewCount = applications.filter((a) => a.status === 'review').length;
  const totalSeats = majors.reduce((acc, curr) => acc + curr.seats, 0);

  // List of unique faculties for filter
  const facultiesList = Array.from(new Set(majors.map((m) => m.faculty)));

  // Filtered Majors
  const filteredMajors = majors.filter((m) => {
    const matchSearch = m.title.toLowerCase().includes(majorSearch.toLowerCase()) ||
                        m.faculty.toLowerCase().includes(majorSearch.toLowerCase()) ||
                        m.degree.toLowerCase().includes(majorSearch.toLowerCase());
    const matchFaculty = facultyFilter === 'all' || m.faculty === facultyFilter;
    return matchSearch && matchFaculty;
  });

  // Open Form Modal for Creating New Major (prefilled sensible defaults)
  const handleOpenAddModal = () => {
    setEditingMajor(null);
    setFormTitle('');
    setFormFaculty('คณะวิศวกรรมศาสตร์');
    setFormDegree('วศ.บ. (B.Eng.)');
    setFormMinGpax('2.75');
    setFormSeats(30);
    setFormDuration('4 ปี');
    setFormTuitionFee('28,000 บาท / ภาคการศึกษา');
    setFormVideoUrl('https://www.youtube.com/embed/5qap5aO4i9A');
    setFormDescription('');
    setFormHighlights([
      'ห้องปฏิบัติการอุปกรณ์ระดับไฮเอนด์',
      'เรียนรู้กับคณาจารย์ปริญญาเอกและผู้เชี่ยวชาญจากบริษัทชั้นนำ',
      'โอกาสสหกิจศึกษากับบริษัทยักษ์ใหญ่และมีทุนเรียนดี'
    ]);
    setFormQualifications([
      'สำเร็จการศึกษาหรือกำลังศึกษาระดับ ม.6 (หรือเทียบเท่า)',
      'เกรดเฉลี่ยสะสม (GPAX) ไม่ต่ำกว่าเกณฑ์ที่สาขากำหนด'
    ]);
    setFormCareerPaths([
      'วิศวกรซอฟต์แวร์เฉพาะด้าน',
      'นักพัฒนาปัญญาประดิษฐ์ (AI Developer)'
    ]);
    setFormTags(['สาขายอดนิยม', 'TCAS 1']);
    setFormStatus('open');
    setFormInterviewQuestions([
      'แนะนำตัวเองและประวัติสั้นๆ รวมถึงจุดเริ่มต้นความสนใจในสาขานี้?',
      'เล่าถึงโครงงานวิทย์หรือโปรเจกต์คอมพิวเตอร์ที่เคยเข้าร่วมและผลลัพธ์?',
      'หากถูกตอบรับเข้าศึกษา คุณคาดหวังจะพัฒนาตนเองในทักษะด้านใดมากที่สุด?'
    ]);
    
    // Clear array text helper states
    setNewHighlight('');
    setNewQualification('');
    setNewCareerPath('');
    setNewTag('');
    setNewQuestion('');

    setIsModalOpen(true);
  };

  // Open Form Modal for Editing Existing Major
  const handleOpenEditModal = (major: Major) => {
    setEditingMajor(major);
    setFormTitle(major.title);
    setFormFaculty(major.faculty);
    setFormDegree(major.degree);
    setFormMinGpax(major.minGpax);
    setFormSeats(major.seats);
    setFormDuration(major.duration);
    setFormTuitionFee(major.tuitionFee);
    setFormVideoUrl(major.videoUrl);
    setFormDescription(major.description);
    setFormHighlights(major.highlights || []);
    setFormQualifications(major.qualifications || []);
    setFormCareerPaths(major.careerPaths || []);
    setFormTags(major.tags || []);
    setFormStatus(major.status || 'open');
    setFormInterviewQuestions(major.interviewQuestions || []);

    // Clear helper inputs
    setNewHighlight('');
    setNewQualification('');
    setNewCareerPath('');
    setNewTag('');
    setNewQuestion('');

    setIsModalOpen(true);
  };

  // Save changes via API
  const handleSaveMajor = async () => {
    if (!formTitle.trim()) {
      showNotification("กรุณากรอกชื่อสาขาวิชา");
      return;
    }
    if (!formFaculty.trim()) {
      showNotification("กรุณากรอกชื่อคณะ");
      return;
    }

    const targetId = editingMajor ? editingMajor.id : `major-${Date.now()}`;
    const payload = {
      id: targetId,
      title: formTitle.trim(),
      faculty: formFaculty.trim(),
      degree: formDegree.trim(),
      seats: Number(formSeats) || 30,
      minGpax: formMinGpax.trim(),
      duration: formDuration.trim(),
      tuitionFee: formTuitionFee.trim(),
      videoUrl: formVideoUrl.trim(),
      description: formDescription.trim(),
      highlights: formHighlights,
      qualifications: formQualifications,
      careerPaths: formCareerPaths,
      interviewQuestions: formInterviewQuestions,
      tags: formTags,
      status: formStatus
    };

    try {
      const method = editingMajor ? 'PUT' : 'POST';
      const res = await fetch('/api/majors', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        // Reload majors from API
        const data = await fetch('/api/majors').then(r => r.json());
        if (data.majors) setMajors(data.majors);
        showNotification(editingMajor 
          ? `ปรับปรุงประกาศรับสมัคร "${formTitle}" สำเร็จ!`
          : `เพิ่มสาขาวิชา "${formTitle}" สู่ระบบรับสมัครเรียบร้อย!`
        );
      } else {
        const err = await res.json();
        showNotification(err.error || 'เกิดข้อผิดพลาด');
      }
    } catch {
      showNotification('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    }
    setIsModalOpen(false);
  };

  // Trigger custom delete modal
  const handleRequestDelete = (id: string, title: string) => {
    setDeleteModal({ show: true, id, title });
  };

  // Execute actual deletion via API
  const handleExecuteDelete = async () => {
    if (!deleteModal) return;
    const { id, title } = deleteModal;
    try {
      const res = await fetch('/api/majors', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        // Reload majors from API
        const data = await fetch('/api/majors').then(r => r.json());
        if (data.majors) setMajors(data.majors);
        showNotification(`ลบสาขาวิชา "${title}" ออกจากระบบรับสมัครแล้ว`);
      }
    } catch {
      showNotification('เกิดข้อผิดพลาดในการลบ');
    }
    setDeleteModal(null);
  };

  // Form array helpers: Highlights
  const addHighlight = () => {
    if (!newHighlight.trim()) return;
    setFormHighlights([...formHighlights, newHighlight.trim()]);
    setNewHighlight('');
  };
  const removeHighlight = (idx: number) => {
    setFormHighlights(formHighlights.filter((_, i) => i !== idx));
  };

  // Form array helpers: Qualifications
  const addQualification = () => {
    if (!newQualification.trim()) return;
    setFormQualifications([...formQualifications, newQualification.trim()]);
    setNewQualification('');
  };
  const removeQualification = (idx: number) => {
    setFormQualifications(formQualifications.filter((_, i) => i !== idx));
  };

  // Form array helpers: CareerPaths
  const addCareerPath = () => {
    if (!newCareerPath.trim()) return;
    setFormCareerPaths([...formCareerPaths, newCareerPath.trim()]);
    setNewCareerPath('');
  };
  const removeCareerPath = (idx: number) => {
    setFormCareerPaths(formCareerPaths.filter((_, i) => i !== idx));
  };

  // Form array helpers: Tags
  const addTag = () => {
    if (!newTag.trim()) return;
    if (formTags.includes(newTag.trim())) return;
    setFormTags([...formTags, newTag.trim()]);
    setNewTag('');
  };
  const removeTag = (idx: number) => {
    setFormTags(formTags.filter((_, i) => i !== idx));
  };

  // Form array helpers: Interview Questions
  const addQuestion = () => {
    if (!newQuestion.trim()) return;
    setFormInterviewQuestions([...formInterviewQuestions, newQuestion.trim()]);
    setNewQuestion('');
  };
  const removeQuestion = (idx: number) => {
    setFormInterviewQuestions(formInterviewQuestions.filter((_, i) => i !== idx));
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
      
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-purple-500/30 text-white pl-4 pr-5 py-3.5 rounded-2xl shadow-2xl shadow-purple-950/50 flex items-center gap-3 text-xs font-bold animate-fadeIn">
          <div className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center animate-pulse">
            <Sparkles size={14} />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Bar Navigation */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-purple-600/20">
              <Shield size={22} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold text-slate-100 tracking-tight leading-tight">ระบบผู้ดูแลระบบ (Admin Portal)</h1>
                <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] px-2 py-0.5 rounded-full font-bold">Admission Controller</span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">เพิ่ม ลบ แก้ไข โพสประกาศสาขาวิชา และจัดการสมาชิกในระบบ</span>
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

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        
        {/* Metric Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/60 border border-slate-900 p-5 rounded-2xl space-y-2 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl"></div>
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">ผู้สัมภาษณ์ทั้งหมด</span>
              <Users size={16} className="text-indigo-400" />
            </div>
            <div className="text-2xl font-black text-slate-100">{applications.length} คน</div>
            <p className="text-[10px] text-slate-500 font-semibold">ส่งผลประวัติจำลองเข้าระบบ</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-900 p-5 rounded-2xl space-y-2 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl"></div>
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">ผ่านสัมภาษณ์แล้ว</span>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400">{passedCount} คน</div>
            <p className="text-[10px] text-slate-500 font-semibold">
              คิดเป็น {applications.length > 0 ? Math.round((passedCount / applications.length) * 100) : 0}% จากทั้งหมด
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-900 p-5 rounded-2xl space-y-2 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl"></div>
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">รอพิจารณาเพิ่ม</span>
              <Clock size={16} className="text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400">{reviewCount} คน</div>
            <p className="text-[10px] text-slate-500 font-semibold">รอบอร์ดคณาจารย์ตรวจทานซ้ำ</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-900 p-5 rounded-2xl space-y-2 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl"></div>
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">ที่นั่งรับรวมทั้งหมด</span>
              <GraduationCap size={16} className="text-purple-400" />
            </div>
            <div className="text-2xl font-black text-purple-400">{totalSeats} ที่นั่ง</div>
            <p className="text-[10px] text-slate-500 font-semibold">จาก {majors.length} หลักสูตรที่เปิดรับ</p>
          </div>
        </div>

        {/* Quick Actions Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => router.push('/admin/users')}
            className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 text-left transition group hover:shadow-lg hover:shadow-indigo-500/5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/20 transition">
                  <UserCircle size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-100 group-hover:text-indigo-400 transition">จัดการผู้ใช้งาน</h3>
                  <p className="text-[10px] text-slate-400 font-medium">ดูรายชื่อ ค้นหา และลบสมาชิก</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition" />
            </div>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="bg-slate-900 border border-slate-800 hover:border-purple-500/40 rounded-2xl p-5 text-left transition group hover:shadow-lg hover:shadow-purple-500/5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:bg-purple-500/20 transition">
                  <PlusCircle size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-100 group-hover:text-purple-400 transition">เพิ่มสาขาใหม่</h3>
                  <p className="text-[10px] text-slate-400 font-medium">สร้างโพสต์สาขาวิชาเปิดรับสมัคร</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-600 group-hover:text-purple-400 group-hover:translate-x-1 transition" />
            </div>
          </button>
        </div>

        {/* Major Controller Section (CRUD) */}
        <div className="bg-slate-900 border border-slate-900 rounded-3xl p-6 space-y-6 shadow-2xl">
          
          {/* Header Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-850 pb-5">
            <div>
              <h2 className="text-lg font-black text-slate-100 tracking-tight flex items-center gap-2">
                <Sliders size={18} className="text-purple-400" /> บริหารจัดการโพสต์สาขาวิชาเปิดรับสมัคร
              </h2>
              <p className="text-xs text-slate-400 font-medium">เพิ่ม ลบ หรือแก้ไขรายชื่อคณะ แผนการเรียน คุณสมบัติ และรายละเอียดโพสต์</p>
            </div>
          </div>

          {/* Search and Filters inside table dashboard */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col md:flex-row gap-3.5 justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
              <input
                type="text"
                placeholder="ค้นหาชื่อโพสหลักสูตร, ชื่องานอาชีพ, หรือชื่อคณะ..."
                value={majorSearch}
                onChange={(e) => setMajorSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={facultyFilter}
                onChange={(e) => setFacultyFilter(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-purple-500 cursor-pointer"
              >
                <option value="all">กรองตามทุกคณะวิชา</option>
                {facultiesList.map((f, idx) => (
                  <option key={idx} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Grid Layout of active majors */}
          {filteredMajors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredMajors.map((m) => {
                const majorApps = applications.filter((a) => a.majorId === m.id);
                return (
                  <div key={m.id} className="bg-slate-950 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between group hover:border-slate-800 transition shadow-lg">
                    
                    <div className="space-y-3.5">
                      {/* Top faculty and seats display */}
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] bg-slate-900 text-slate-300 font-extrabold px-2.5 py-1 rounded-lg border border-slate-800 uppercase tracking-wider">
                          {m.faculty}
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          {m.status === 'open' && (
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] px-2 py-0.5 rounded-full font-bold">
                              เปิดรับอยู่
                            </span>
                          )}
                          {m.status === 'closing_soon' && (
                            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] px-2 py-0.5 rounded-full font-bold">
                              ใกล้ปิดรับ
                            </span>
                          )}
                          {m.status === 'quota_full' && (
                            <span className="bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] px-2 py-0.5 rounded-full font-bold">
                              ที่นั่งเต็มแล้ว
                            </span>
                          )}
                          <span className="text-[10px] bg-purple-500/10 text-purple-400 font-bold px-2 py-0.5 rounded-full border border-purple-500/20">
                            รับ {m.seats} คน
                          </span>
                        </div>
                      </div>

                      {/* Main Title info */}
                      <div>
                        <h3 className="text-sm font-black text-slate-100 tracking-tight leading-tight group-hover:text-purple-400 transition">{m.title}</h3>
                        <p className="text-[11px] text-slate-400 mt-1 font-bold">{m.degree} • เกรดขั้นต่ำ {m.minGpax}+</p>
                      </div>

                      {/* Description clip */}
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        {m.description || 'ไม่มีคำอธิบายหลักสูตรเพิ่ม'}
                      </p>

                      {/* Info counter blocks */}
                      <div className="pt-3 border-t border-slate-900/60 flex justify-between text-[11px] text-slate-400">
                        <span className="font-semibold">ชุดคำถาม AI: <strong className="text-indigo-400 font-black">{m.interviewQuestions?.length || 0} ข้อ</strong></span>
                        <span className="font-semibold">ผู้สมัครสอบแล้ว: <strong className="text-emerald-400 font-black">{majorApps.length} คน</strong></span>
                      </div>
                    </div>

                    {/* Action buttons (Edit & Delete) */}
                    <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-slate-900 mt-4">
                      <button
                        onClick={() => handleOpenEditModal(m)}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold px-3 py-2 rounded-xl text-xs transition border border-slate-850 hover:border-slate-700 flex items-center justify-center gap-1"
                      >
                        <Pencil size={12} className="text-purple-400" /> แก้ไขโพส
                      </button>

                      <button
                        onClick={() => handleRequestDelete(m.id, m.title)}
                        className="bg-red-950/20 hover:bg-red-900/20 border border-red-950 hover:border-red-500/30 text-red-400 font-bold px-3 py-2 rounded-xl text-xs transition flex items-center justify-center gap-1"
                      >
                        <Trash2 size={12} /> ลบโพสออก
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-950 border border-slate-850 rounded-2xl p-12 text-center text-slate-500 text-xs">
              ไม่พบรายชื่อโพสต์สาขาวิชาเปิดรับสมัครเรียนตามชื่อที่ค้นหาในปัจจุบัน
            </div>
          )}
        </div>

      </main>

      {/* ADD / EDIT MAJOR MULTI-FIELD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-850 rounded-3xl w-full max-w-4xl h-[92vh] max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-850 bg-slate-900 flex justify-between items-center flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
                  <Sliders size={16} />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-100">
                    {editingMajor ? `แก้ไขข้อมูลโพสต์: "${formTitle}"` : 'สร้างโพสต์ประกาศสาขาวิชาเปิดใหม่'}
                  </h2>
                  <p className="text-[10px] text-slate-400 font-medium">กรอกข้อมูลให้ครบถ้วนเพื่ออัปเดตกระดานรับสมัครสอบจำลอง</p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition flex-shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Scrollable Fields Container */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Row 1: Title, Faculty, Status */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">ชื่อหลักสูตร / สาขาวิชาเปิดรับสมัคร <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    placeholder="เช่น วิศวกรรมปัญญาประดิษฐ์และซอฟต์แวร์ขั้นสูง"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  />
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">สังกัดคณะวิชา <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    placeholder="เช่น คณะวิศวกรรมศาสตร์"
                    value={formFaculty}
                    onChange={(e) => setFormFaculty(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  />
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">สถานะการเปิดสมัคร</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 cursor-pointer font-bold"
                  >
                    <option value="open">เปิดรับสมัครปกติ (Open)</option>
                    <option value="closing_soon">ใกล้ปิดระบบรับ (Closing Soon)</option>
                    <option value="quota_full">ที่นั่งโควตาเต็มแล้ว (Quota Full)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Degree, Seats, Min GPAX, Duration, Tuition */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">คุณวุฒิปริญญา</label>
                  <input
                    type="text"
                    placeholder="เช่น วศ.บ. (B.Eng.)"
                    value={formDegree}
                    onChange={(e) => setFormDegree(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">จำนวนรับ (ที่นั่ง)</label>
                  <input
                    type="number"
                    min={1}
                    value={formSeats}
                    onChange={(e) => setFormSeats(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">เกรดขั้นต่ำสะสม (Min GPAX)</label>
                  <input
                    type="text"
                    placeholder="เช่น 2.75"
                    value={formMinGpax}
                    onChange={(e) => setFormMinGpax(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">ระยะเวลาการศึกษา</label>
                  <input
                    type="text"
                    placeholder="เช่น 4 ปี"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  />
                </div>

                <div className="col-span-2 md:col-span-1 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">ค่าธรรมเนียมการเรียน (ค่าเทอม)</label>
                  <input
                    type="text"
                    placeholder="เช่น 28,000 บาท / ภาคเรียน"
                    value={formTuitionFee}
                    onChange={(e) => setFormTuitionFee(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  />
                </div>
              </div>

              {/* Description & Video URL */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">เนื้อหาคำอธิบายหลักสูตรหลัก</label>
                  <textarea
                    rows={3}
                    placeholder="ป้อนรายละเอียดจุดประสงค์และภาพรวมของสาขาวิชาเปิดรับสมัคร..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  ></textarea>
                </div>

                <div className="md:col-span-5 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block flex items-center gap-1"><Video size={12} className="text-red-400" /> YouTube Embed URL (ลิงก์วิดีโอแนะนำคณะ)</label>
                  <input
                    type="text"
                    placeholder="เช่น https://www.youtube.com/embed/5qap5aO4i9A"
                    value={formVideoUrl}
                    onChange={(e) => setFormVideoUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
                  />
                  <span className="text-[9px] text-slate-500 block italic leading-snug">*ใช้ในหน้ารายละเอียดหลักสูตรสำหรับการแนะนำบรรยากาศด้วยคลิป</span>
                </div>
              </div>

              {/* MULTI-ITEMS ARRAYS: Highlights, Qualifications, Career Paths, Tags, Interview Questions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-850/60">
                
                {/* Highlights list editor */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3">
                  <label className="text-xs font-bold text-slate-200 block flex items-center gap-1">จุดเด่นและสิ่งอำนวยความสะดวกสาขา ({formHighlights.length})</label>
                  
                  {/* Active List */}
                  <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                    {formHighlights.map((hl, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-900 border border-slate-800/80 p-2 rounded-lg text-xs font-medium">
                        <span className="truncate flex-1 pr-2">- {hl}</span>
                        <button onClick={() => removeHighlight(idx)} className="text-red-400 hover:text-red-300 font-bold p-1">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                    {formHighlights.length === 0 && <span className="text-[10px] text-slate-600 block">ยังไม่ได้ระบุจุดเด่นคณะ</span>}
                  </div>

                  {/* Add Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="เช่น มีห้อง GPU Supercomputing ระดับสูง"
                      value={newHighlight}
                      onChange={(e) => setNewHighlight(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addHighlight(); }}}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500"
                    />
                    <button onClick={addHighlight} className="bg-purple-600/20 text-purple-400 border border-purple-500/10 px-3 rounded-lg text-xs font-bold hover:bg-purple-600 hover:text-white transition">เพิ่ม</button>
                  </div>
                </div>

                {/* Qualifications list editor */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3">
                  <label className="text-xs font-bold text-slate-200 block flex items-center gap-1">คุณสมบัติผู้สิทธิ์สมัครเรียน ({formQualifications.length})</label>
                  
                  <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                    {formQualifications.map((ql, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-900 border border-slate-800/80 p-2 rounded-lg text-xs font-medium">
                        <span className="truncate flex-1 pr-2">- {ql}</span>
                        <button onClick={() => removeQualification(idx)} className="text-red-400 hover:text-red-300 font-bold p-1">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                    {formQualifications.length === 0 && <span className="text-[10px] text-slate-600 block">ยังไม่ได้ระบุคุณสมบัติ</span>}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="เช่น สายวิทย์-คณิต หรือสอบเทียบเท่า"
                      value={newQualification}
                      onChange={(e) => setNewQualification(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addQualification(); }}}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500"
                    />
                    <button onClick={addQualification} className="bg-purple-600/20 text-purple-400 border border-purple-500/10 px-3 rounded-lg text-xs font-bold hover:bg-purple-600 hover:text-white transition">เพิ่ม</button>
                  </div>
                </div>

                {/* Career Paths list editor */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3">
                  <label className="text-xs font-bold text-slate-200 block flex items-center gap-1">แนวทางประกอบสัมมาชีพเมื่อจบการศึกษา ({formCareerPaths.length})</label>
                  
                  <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                    {formCareerPaths.map((cp, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-900 border border-slate-800/80 p-2 rounded-lg text-xs font-medium">
                        <span className="truncate flex-1 pr-2">- {cp}</span>
                        <button onClick={() => removeCareerPath(idx)} className="text-red-400 hover:text-red-300 font-bold p-1">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                    {formCareerPaths.length === 0 && <span className="text-[10px] text-slate-600 block">ยังไม่ได้ระบุแนวทางสายอาชีพ</span>}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="เช่น AI Engineering หรือ ML Specialist"
                      value={newCareerPath}
                      onChange={(e) => setNewCareerPath(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCareerPath(); }}}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500"
                    />
                    <button onClick={addCareerPath} className="bg-purple-600/20 text-purple-400 border border-purple-500/10 px-3 rounded-lg text-xs font-bold hover:bg-purple-600 hover:text-white transition">เพิ่ม</button>
                  </div>
                </div>

                {/* Tags editor */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3">
                  <label className="text-xs font-bold text-slate-200 block flex items-center gap-1">ป้ายสติ๊กเกอร์แท็กช่วยนำสายตา ({formTags.length})</label>
                  
                  <div className="flex flex-wrap gap-1.5 max-h-[85px] overflow-y-auto p-1 border border-slate-900 bg-slate-900/40 rounded-lg min-h-[36px]">
                    {formTags.map((t, idx) => (
                      <span key={idx} className="bg-purple-500/15 border border-purple-500/20 text-purple-400 font-extrabold text-[10px] pl-2 pr-1.5 py-1 rounded-full flex items-center gap-1 flex-shrink-0">
                        {t}
                        <button onClick={() => removeTag(idx)} className="text-purple-400 hover:text-red-400">
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                    {formTags.length === 0 && <span className="text-[10px] text-slate-600 block p-1 font-semibold">ยังไม่มีแท็กสาขา</span>}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="เช่น รายได้เฉลี่ยสูง หรือ ทุกสายเรียนสมัครได้"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); }}}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500"
                    />
                    <button onClick={addTag} className="bg-purple-600/20 text-purple-400 border border-purple-500/10 px-3 rounded-lg text-xs font-bold hover:bg-purple-600 hover:text-white transition">เพิ่ม</button>
                  </div>
                </div>
              </div>

              {/* Interview Questions Editor */}
              <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3 pt-2 border-t border-slate-850/60">
                <label className="text-xs font-bold text-slate-200 block">คำถามสัมภาษณ์ AI สำหรับสาขานี้ ({formInterviewQuestions.length} ข้อ)</label>
                
                <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                  {formInterviewQuestions.map((q, idx) => (
                    <div key={idx} className="flex justify-between items-start bg-slate-900 border border-slate-800/80 p-2.5 rounded-lg text-xs font-medium gap-2">
                      <span className="text-slate-300 flex-1 leading-relaxed"><span className="text-indigo-400 font-black mr-1.5">Q{idx + 1}.</span>{q}</span>
                      <button onClick={() => removeQuestion(idx)} className="text-red-400 hover:text-red-300 font-bold p-1 flex-shrink-0 mt-0.5">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  {formInterviewQuestions.length === 0 && <span className="text-[10px] text-slate-600 block">ยังไม่ได้กำหนดคำถามสัมภาษณ์</span>}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="พิมพ์คำถามสัมภาษณ์ใหม่..."
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addQuestion(); }}}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500"
                  />
                  <button onClick={addQuestion} className="bg-purple-600/20 text-purple-400 border border-purple-500/10 px-3 rounded-lg text-xs font-bold hover:bg-purple-600 hover:text-white transition">เพิ่ม</button>
                </div>
              </div>

            </div>

            {/* Modal Footer Save Button */}
            <div className="p-5 border-t border-slate-850 bg-slate-900 flex-shrink-0">
              <button
                onClick={handleSaveMajor}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-black py-3 rounded-xl text-xs transition shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2"
              >
                <Sliders size={14} /> บันทึกและเผยแพร่ประกาศ
              </button>
            </div>

          </div>
        </div>
      )}

      {/* CUSTOM BEAUTIFUL DELETE CONFIRMATION MODAL */}
      {deleteModal && deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-850 rounded-3xl w-full max-w-md p-6 text-center space-y-5 shadow-2xl border-t-4 border-red-500">
            
            <div className="w-13 h-13 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20 flex items-center justify-center mx-auto">
              <AlertTriangle size={28} className="animate-bounce" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-black text-slate-100">ยืนยันการลบโพสต์ประกาศรับสมัคร?</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                คุณกำลังจะลบสาขาวิชา <strong className="text-slate-200">"{deleteModal.title}"</strong> ออกจากฐานข้อมูลระบบสมัครเรียนอย่างถาวร
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-xs text-slate-400 text-left space-y-1.5">
              <span className="font-bold block text-red-400 text-[10px] uppercase tracking-wider">คำเตือนความเสี่ยงสำคัญ:</span>
              <p>- ผู้สมัครจะไม่สามารถมองเห็นและสมัครเข้าศึกษาในสาขาวิชานี้ได้อีก</p>
              <p>- รายการคำถามประเมินเสียงของ AI จะถูกลบออกไปทั้งหมด</p>
              <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-850 italic">*ข้อมูลจะไม่สามารถเรียกคืนได้ ยกเว้นแต่คุณจะรีเซ็ตค่าเริ่มต้นข้อมูลใหม่</p>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={() => setDeleteModal(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-2.5 rounded-xl text-xs transition"
              >
                ยกเลิก
              </button>

              <button
                onClick={handleExecuteDelete}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-black py-2.5 rounded-xl text-xs transition shadow-lg shadow-red-600/25"
              >
                ยืนยันการลบออก
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
