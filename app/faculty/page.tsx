'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  GraduationCap, 
  Search, 
  Filter, 
  Award, 
  FileText, 
  MessageSquare,  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Plus, 
  Trash2, 
  Save, 
  User, 
  Mail,
  BarChart3, 
  Sparkles, 
  LogOut, 
  BookOpen,
  X,
  ChevronRight,
  TrendingUp,
  Brain,
  Volume2,
  Copy,
  Check,
  Zap,
  Activity,
  Video,
  ListPlus,
  Shield,
  ArrowLeft
} from 'lucide-react';
import { Major, ApplicationRecord } from '@/types';
import InterviewRecordingPlayer from '@/components/InterviewRecordingPlayer';

const QUICK_FEEDBACK_TAGS = [
  '⭐ แนะนำให้ทุนการศึกษาเรียนดี',
  '💻 ทักษะทางเทคนิคและการโค้ดดีมาก',
  '🗣️ การสื่อสารคล่องแคล่วและมั่นใจ',
  '📂 แฟ้มสะสมผลงาน (Portfolio) โดดเด่น',
  '💡 มีความเข้าใจหลักการพื้นฐานดีเลิศ',
  '🤝 ทัศนคติเชิงบวก มุ่งมั่นเพื่อสังคม',
  '⚠️ ความรู้พื้นฐานยังต้องได้รับการพัฒนาเพิ่ม',
];

const AI_SUGGESTED_QUESTIONS: Record<string, string[]> = {
  'ai-computer-eng': [
    "หากรถยนต์ขับเคลื่อนอัตโนมัติ (Self-driving Car) ของคุณต้องเลือกระหว่างการหักหลบเพื่อเลี่ยงอุบัติเหตุกับความเสี่ยงของผู้ขับขี่ ในฐานะวิศวกร AI คุณมีแนวคิดในการตั้งเงื่อนไขการตัดสินใจอย่างไร?",
    "คุณคิดว่า Generative AI อย่าง ChatGPT หรือ Midjourney จะเข้ามาแย่งงานวิศวกรคอมพิวเตอร์และนักออกแบบ หรือมาช่วยเสริมประสิทธิภาพงานมากกว่ากัน เพราะเหตุใด?",
    "ช่วยเล่าถึงอัลกอริทึม หรือคณิตศาสตร์เรื่องสถิติที่คุณเคยศึกษา และคิดว่ามันถูกใช้ใน AI อย่างไร?"
  ],
  'digital-ux-design': [
    "ในมุมมองของคุณ แอปพลิเคชันใดในปัจจุบันที่มีการออกแบบ UI/UX ที่ยอดเยี่ยมที่สุด และมีส่วนใดที่คุณอยากวิจารณ์เพื่อปรับปรุงเพิ่มเติม?",
    "ถ้าคุณต้องแก้ปัญหาระบบสมัครเรียน TCAS ที่ผู้สมัครบ่นว่าเข้าถึงหน้าชำระเงินยากมาก คุณจะใช้วิธีใดในการเก็บพฤติกรรมและแก้ไขแบบร่าง (Wireframe)?",
    "ช่วยอธิบายความสำคัญของ Color Theory (ทฤษฎีสี) และ Typography (แบบอักษร) ในการออกแบบแอปพลิเคชันสำหรับผู้สูงอายุ?"
  ],
  'data-science-analytics': [
    "หากธุรกิจค้าปลีกรายหนึ่งพบว่า ยอดขายสินค้าชนิดหนึ่งลดลงในช่วงหน้าฝน คุณจะใช้สถิติและเครื่องมือ Big Data ชนิดใดในการระบุหาสาเหตุที่แท้จริง?",
    "คุณคิดว่าความแตกต่างระหว่าง Data Analyst, Data Engineer และ Data Scientist อยู่ตรงไหน และคุณสนใจบทบาทใดมากที่สุด?",
    "ถ้ามีฐานข้อมูลที่ประกอบด้วยยอดการใช้งานอินเทอร์เน็ตของประชากร คุณจะเสนอไอเดียอะไรใหม่ๆ เพื่อช่วยแก้ปัญหาความเหลื่อมล้ำในเมืองหลวง?"
  ],
  'cyber-security-cloud': [
    "ในฐานะผู้เชี่ยวชาญ Cyber Security คุณมีแนวทางอธิบายเรื่อง Multi-Factor Authentication (MFA) ให้แก่สมาชิกในครอบครัวที่ไม่สันทัดเทคโนโลยี เพื่อให้พวกเขาตระหนักและยินยอมตั้งใช้งานอย่างไร?",
    "หากเครือข่ายเซิร์ฟเวอร์ของบริษัทโดนเจาะและถูกเข้ารหัสเพื่อเรียกค่าไถ่ (Ransomware) คุณคิดว่าอะไรคือขั้นตอนที่ควรทำทันทีใน 1 ชั่วโมงแรก?",
    "แนวคิดความปลอดภัยแบบ Zero Trust (ไม่ไว้วางใจใครเลย) แตกต่างจากรูปแบบความปลอดภัยเครือข่ายเดิมๆ อย่างไรในความเข้าใจของคุณ?"
  ],
  'robotics-automation': [
    "ถ้าหุ่นยนต์กู้ภัยของคุณต้องสูญเสียการตอบสนองจากโมดูลกล้องเซนเซอร์ในระหว่างปฏิบัติภารกิจ คุณจะเขียน Logic ความปลอดภัยในโปรแกรมควบคุมอย่างไรให้ระบบสามารถพยุงตัวกลับฐานได้?",
    "ช่วยเปรียบเทียบการเลือกใช้บอร์ด Arduino กับ Raspberry Pi ในโครงงานประดิษฐ์ของคุณว่าแตกต่างกันอย่างไร และควรเลือกใช้อย่างไรในแต่ละงาน?",
    "คุณคิดว่าหุ่นยนต์หรือระบบอัตโนมัติจะสามารถช่วยแก้ปัญหาสำคัญอะไรให้แก่ประเทศไทยได้บ้าง?"
  ],
  'digital-business-ent': [
    "หากคุณมีไอเดียสร้างบริการ Startup สำหรับการจองคิวรถสาธารณะออนไลน์ คุณจะใช้วิธีการใดในการสัมภาษณ์หากลุ่มลูกค้าเป้าหมายเพื่อพิสูจน์ไอเดีย (Validation Stage) โดยไม่ต้องเสียเงินลงโฆษณา?",
    "ในความเห็นของคุณ อะไรคือปัจจัยหลักที่ทำให้แบรนด์สินค้าบางประเภทสามารถยิงแอดใน TikTok จนมียอดขายถล่มทลาย ในขณะที่บางแบรนด์ขาดทุน?",
    "ช่วยยกตัวอย่าง Digital Business Model แบบ Subscription ที่คุณคิดว่าสามารถดัดแปลงใช้กับบริการการศึกษาไทยได้อย่างน่าสนใจ?"
  ]
};

export default function FacultyDashboardPage() {
  const router = useRouter();

  // Current user state (for admin role detection)
  const [currentUser, setCurrentUser] = useState<{ role: string; name: string } | null>(null);

  // Active Tab: 'candidates' | 'questions'
  const [activeTab, setActiveTab] = useState<'candidates' | 'questions'>('candidates');

  // Applications Data State
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [selectedApp, setSelectedApp] = useState<ApplicationRecord | null>(null);
  const [modalSubTab, setModalSubTab] = useState<'scores' | 'transcript' | 'recording' | 'bio' | 'evaluate'>('scores');

  // Teacher assessment (pass / consider / fail) — lives inside the same modal, no extra page
  const [noteInput, setNoteInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState<ApplicationRecord['status'] | null>(null);

  const [candidateSearch, setCandidateSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [majorFilter, setMajorFilter] = useState<string>('all');

  // Copy email state
  const [copiedId, setCopiedId] = useState<string | null>(null);


  // Success Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Majors & Custom Questions State
  const [majorsList, setMajorsList] = useState<Major[]>([]);
  const [selectedMajorForEdit, setSelectedMajorForEdit] = useState<Major | null>(null);
  const [questionsEditList, setQuestionsEditList] = useState<string[]>([]);
  const [newQuestionInput, setNewQuestionInput] = useState('');

  // Load Data on Mount from SQLite API
  useEffect(() => {
    // Check session for role
    fetch('/api/auth/session').then(r => r.json()).then(data => {
      if (data.user) setCurrentUser(data.user);
    }).catch(() => {});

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
          recordingPath: (r.recording_path as string) || undefined,
          questionAudios: r.question_audios ? JSON.parse(r.question_audios as string) : undefined,
          status: r.status as 'passed' | 'review' | 'failed',
          timestamp: r.created_at || '',
        }));
        setApplications(mapped);
      }
    }).catch(console.error);

    // Load majors from SQLite
    fetch('/api/majors').then(r => r.json()).then(data => {
      if (data.majors) {
        setMajorsList(data.majors);
        if (data.majors.length > 0) {
          setSelectedMajorForEdit(data.majors[0]);
          setQuestionsEditList(data.majors[0].interviewQuestions || []);
        }
      }
    }).catch(console.error);
  }, []);


  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Helper to copy email
  const handleCopyEmail = (email: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    showNotification(`คัดลอกอีเมลสำเร็จ!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Helper to add quick tag to the assessment note
  const handleAddQuickTag = (tag: string) => {
    if (noteInput.includes(tag)) return;
    const separator = noteInput.trim() === '' ? '' : '\n';
    setNoteInput(prev => `${prev}${separator}${tag}`);
  };

  // Save the teacher decision (and note) then sync local state — no page change needed.
  // `closeAfter` closes the candidate modal once a decision is confirmed.
  const saveDecision = async (status: ApplicationRecord['status'], notes: string, successMsg: string, closeAfter = false) => {
    if (!selectedApp) return;
    setIsSaving(true);
    try {
      const numericId = parseInt(selectedApp.id.replace('TCAS-AI-', ''), 10);
      const res = await fetch(`/api/interview/results/${numericId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, teacherNotes: notes }),
      });

      if (res.ok) {
        setApplications(prev => prev.map(a => (a.id === selectedApp.id ? { ...a, status, teacherNotes: notes } : a)));
        setNoteInput(notes);
        showNotification(successMsg);
        if (closeAfter) {
          // Decision confirmed → close the candidate modal and go back to the list
          setSelectedApp(null);
        } else {
          setSelectedApp(prev => (prev ? { ...prev, status, teacherNotes: notes } : prev));
        }
      } else {
        showNotification('เกิดข้อผิดพลาดในการบันทึก กรุณาลองใหม่อีกครั้ง');
      }
    } catch {
      showNotification('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setIsSaving(false);
      setConfirmStatus(null);
    }
  };

  // Logout handler
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const handleLogout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' });
    localStorage.removeItem('tcas_user');
    router.push('/');
  };

  // Filtered Applications
  const filteredApps = applications.filter((app) => {
    const matchStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchMajor = majorFilter === 'all' || app.majorId === majorFilter;
    const matchSearch = 
      app.applicantName.toLowerCase().includes(candidateSearch.toLowerCase()) ||
      (app.applicantEmail && app.applicantEmail.toLowerCase().includes(candidateSearch.toLowerCase())) ||
      app.schoolName.toLowerCase().includes(candidateSearch.toLowerCase()) ||
      app.id.toLowerCase().includes(candidateSearch.toLowerCase());

    return matchStatus && matchMajor && matchSearch;
  });

  // Dynamic Statistics Calculations
  const totalCount = applications.length;
  const passedCount = applications.filter(a => a.status === 'passed').length;
  const reviewCount = applications.filter(a => a.status === 'review').length;
  const averageAiScore = totalCount > 0 
    ? Math.round(applications.reduce((sum, app) => sum + app.overallScore, 0) / totalCount) 
    : 0;

  // Handle Major Select for Question Editing
  const handleSelectMajorForQuestions = (majorId: string) => {
    const found = majorsList.find((m) => m.id === majorId);
    if (found) {
      setSelectedMajorForEdit(found);
      setQuestionsEditList([...found.interviewQuestions]);
    }
  };

  // Add Question
  const handleAddQuestion = () => {
    if (!newQuestionInput.trim()) return;
    const updated = [...questionsEditList, newQuestionInput.trim()];
    setQuestionsEditList(updated);
    setNewQuestionInput('');
  };

  // Add AI Suggested Question
  const handleAddSuggestedQuestion = (question: string) => {
    if (questionsEditList.includes(question)) {
      showNotification("คำถามนี้มีอยู่ในรายการแล้ว");
      return;
    }
    const updated = [...questionsEditList, question];
    setQuestionsEditList(updated);
    showNotification("ดึงคำถามแนะนำจาก AI เข้าสู่ชุดคำถามเรียบร้อย!");
  };

  // Remove Question
  const handleRemoveQuestion = (index: number) => {
    const updated = questionsEditList.filter((_, idx) => idx !== index);
    setQuestionsEditList(updated);
  };

  // Save Questions via API
  const handleSaveQuestions = async () => {
    if (!selectedMajorForEdit) return;
    try {
      const res = await fetch('/api/majors', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedMajorForEdit.id,
          interviewQuestions: questionsEditList,
          title: selectedMajorForEdit.title,
          faculty: selectedMajorForEdit.faculty,
          degree: selectedMajorForEdit.degree,
          seats: selectedMajorForEdit.seats,
          minGpax: selectedMajorForEdit.minGpax,
          duration: selectedMajorForEdit.duration,
          tuitionFee: selectedMajorForEdit.tuitionFee,
          videoUrl: selectedMajorForEdit.videoUrl,
          description: selectedMajorForEdit.description,
          highlights: selectedMajorForEdit.highlights,
          qualifications: selectedMajorForEdit.qualifications,
          careerPaths: selectedMajorForEdit.careerPaths,
          tags: selectedMajorForEdit.tags,
          status: selectedMajorForEdit.status,
        }),
      });
      if (res.ok) {
        const data = await fetch('/api/majors').then(r => r.json());
        if (data.majors) setMajorsList(data.majors);
        showNotification(`บันทึกชุดคำถามสัมภาษณ์ AI สาขา ${selectedMajorForEdit.title} สำเร็จ!`);
      }
    } catch {
      showNotification('เกิดข้อผิดพลาดในการบันทึก');
    }
  };

  // Generate beautiful background avatar gradients
  const getAvatarGradient = (name: string) => {
    const gradients = [
      'from-indigo-500 to-purple-600',
      'from-emerald-400 to-teal-600',
      'from-amber-400 to-orange-500',
      'from-pink-500 to-rose-600',
      'from-sky-400 to-indigo-600',
    ];
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    return gradients[sum % gradients.length];
  };

  // Get Initials for Avatar (First 2 chars or typical Thai naming structure)
  const getInitials = (fullName: string) => {
    const cleanName = fullName.replace(/^(นาย|นางสาว|เด็กชาย|เด็กหญิง|ด\.ช\.|ด\.ญ\.)\s*/, '');
    return cleanName.substring(0, 2);
  };

  return (
    <div className="h-screen max-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-indigo-500/30 text-white pl-4 pr-5 py-3.5 rounded-2xl shadow-2xl shadow-indigo-950/50 flex items-center gap-3 text-xs font-bold animate-fadeIn animate-duration-300">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center animate-pulse">
            <Sparkles size={14} />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Navigation */}
      <header className="h-16 flex-shrink-0 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-600/25">
              <GraduationCap size={22} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold text-slate-100 tracking-tight leading-tight">ระบบอาจารย์ผู้ประเมิน</h1>
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] px-2 py-0.5 rounded-full font-bold">Faculty Portal</span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">สแกนใบประวัติ สรุปทักษะด้วยระบบ AI และตัดสินสัมภาษณ์</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Mock Professor Account Profile */}
            <div className="hidden md:flex items-center gap-2.5 bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 py-1.5 text-right">
              <div className="flex flex-col text-xs">
                <span className="font-bold text-slate-200">ผศ. ดร. สมเกียรติ พรพัฒน์</span>
                <span className="text-[9px] text-indigo-400">ประธานคณะกรรมการสอบ</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-black text-xs">
                สก
              </div>
            </div>

            {/* Admin Portal button - shown only when admin views as teacher */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => router.push('/admin')}
                className="text-xs bg-purple-600 hover:bg-purple-500 text-white font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-2 shadow-md shadow-purple-600/20"
              >
                <ArrowLeft size={14} /> กลับหน้าแอดมิน (Admin Portal)
              </button>
            )}

            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="text-xs bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 hover:border-slate-700 text-slate-300 font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
            >
              <LogOut size={13} /> ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      {/* Main Container - Adjusted to prevent overflow and take full space */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 min-h-0 w-full flex flex-col space-y-4 overflow-hidden">
        
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-900 gap-6 text-xs font-black tracking-wide uppercase flex-shrink-0">
          <button
            onClick={() => setActiveTab('candidates')}
            className={`pb-4 border-b-2 flex items-center gap-2 transition ${
              activeTab === 'candidates'
                ? 'border-indigo-500 text-indigo-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <User size={16} className={activeTab === 'candidates' ? 'text-indigo-400' : 'text-slate-500'} /> 
            รายชื่อและผลการสอบสัมภาษณ์ ({applications.length})
          </button>

          <button
            onClick={() => setActiveTab('questions')}
            className={`pb-4 border-b-2 flex items-center gap-2 transition ${
              activeTab === 'questions'
                ? 'border-indigo-500 text-indigo-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen size={16} className={activeTab === 'questions' ? 'text-indigo-400' : 'text-slate-500'} /> 
            กำหนดคำถามสัมภาษณ์ AI แต่ละสาขา
          </button>
        </div>

        {/* TAB 1: Candidates & Transcripts Review (FULL SCREEN WITHOUT BODY SCROLL) */}
        {activeTab === 'candidates' && (
          <div className="flex-1 min-h-0 flex flex-col space-y-4 overflow-hidden">

            {/* HIGH-END METRIC SUMMARY CARDS - Fixed layout height */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
              {/* Stat Card 1 */}
              <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-850 relative overflow-hidden group hover:border-slate-800 transition">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-500"></div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">ผู้เข้าสอบทั้งหมด</span>
                  <div className="w-7 h-7 rounded-lg bg-slate-950 flex items-center justify-center text-slate-400">
                    <User size={13} />
                  </div>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-xl font-black text-slate-100">{totalCount}</span>
                  <span className="text-[9px] text-slate-500 font-bold">คน</span>
                </div>
              </div>

              {/* Stat Card 2 */}
              <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-850 relative overflow-hidden group hover:border-slate-800 transition">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all duration-500"></div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">ผ่านการประเมินแล้ว</span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 size={13} />
                  </div>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-xl font-black text-emerald-400">{passedCount}</span>
                  <span className="text-[9px] text-slate-500 font-bold">
                    ({totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0}%)
                  </span>
                </div>
              </div>

              {/* Stat Card 3 */}
              <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-850 relative overflow-hidden group hover:border-slate-800 transition">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-500"></div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold text-amber-400 uppercase tracking-wider">อยู่ระหว่างพิจารณา</span>
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Clock size={13} />
                  </div>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-xl font-black text-amber-400">{reviewCount}</span>
                  <span className="text-[9px] text-slate-500 font-bold">คน</span>
                </div>
              </div>

              {/* Stat Card 4 */}
              <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-850 relative overflow-hidden group hover:border-slate-800 transition">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-500"></div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">คะแนนสอบเฉลี่ย AI</span>
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center animate-pulse">
                    <Activity size={13} />
                  </div>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-xl font-black text-slate-100">{averageAiScore}</span>
                  <span className="text-[10px] text-slate-500 font-extrabold">/ 100</span>
                </div>
              </div>
            </div>
            
            {/* Toolbar Filters - Compact padding */}
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-900 flex flex-col gap-3 flex-shrink-0">
              
              <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                
                {/* Search candidate inputs */}
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                  <input
                    type="text"
                    placeholder="ค้นหาชื่อผู้สมัคร, อีเมล, โรงเรียน, หรือรหัสอ้างอิง..."
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                {/* Major Select Filter dropdown */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-slate-500 text-xs font-bold hidden sm:inline flex-shrink-0">กรองตามสาขา:</span>
                  <select
                    value={majorFilter}
                    onChange={(e) => setMajorFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 cursor-pointer min-w-[200px]"
                  >
                    <option value="all">ทุกสาขาวิชาในโครงการ</option>
                    {majorsList.map((m) => (
                      <option key={m.id} value={m.id}>{m.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SEGMENTED TAB FILTERS FOR STATUS */}
              <div className="border-t border-slate-850 pt-2.5 flex flex-wrap gap-2 items-center">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-wider mr-1">สถานะประเมิน:</span>
                
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    statusFilter === 'all'
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'bg-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  ทั้งหมด ({applications.length})
                </button>

                <button
                  onClick={() => setStatusFilter('passed')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    statusFilter === 'passed'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-sm'
                      : 'bg-transparent text-slate-400 hover:text-emerald-400'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  ผ่านแล้ว ({applications.filter(a => a.status === 'passed').length})
                </button>

                <button
                  onClick={() => setStatusFilter('review')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    statusFilter === 'review'
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25 shadow-sm'
                      : 'bg-transparent text-slate-400 hover:text-amber-400'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                  รอพิจารณา ({applications.filter(a => a.status === 'review').length})
                </button>

                <button
                  onClick={() => setStatusFilter('failed')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    statusFilter === 'failed'
                      ? 'bg-red-500/15 text-red-400 border border-red-500/25 shadow-sm'
                      : 'bg-transparent text-slate-400 hover:text-red-400'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                  ไม่ผ่าน ({applications.filter(a => a.status === 'failed').length})
                </button>
              </div>
            </div>

            {/* Candidates Scrollable Table Card (FULL CONTAINER FILL & SCROLLABLE INSIDE) */}
            {filteredApps.length > 0 ? (
              <div className="flex-1 min-h-0 flex flex-col bg-slate-900 border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
                {/* Scrollable table container */}
                <div className="flex-1 overflow-y-auto min-h-0">
                  <table className="w-full text-left text-xs text-slate-300 border-collapse table-auto">
                    {/* Fixed Headers */}
                    <thead className="bg-slate-950/90 backdrop-blur-md text-slate-400 font-bold uppercase tracking-wider border-b border-slate-900 whitespace-nowrap text-[10px] sticky top-0 z-10">
                      <tr>
                        <th className="p-4 min-w-[220px]">ผู้สอบสัมภาษณ์ & สถาบัน</th>
                        <th className="p-4 min-w-[170px]">อีเมลติดต่อ</th>
                        <th className="p-4 min-w-[200px]">สาขาวิชาที่เลือกสมัคร</th>
                        <th className="p-4 text-center min-w-[120px]">สรุปคะแนน AI</th>
                        <th className="p-4 min-w-[200px]">ฝากประวัติถึงกรรมการ</th>
                        <th className="p-4 text-center min-w-[140px]">สถานะประเมิน</th>
                        <th className="p-4 text-right min-w-[140px]">ดำเนินการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850/60">
                      {filteredApps.map((app) => (
                        <tr key={app.id} className="hover:bg-slate-950/40 transition group">
                          
                          {/* Name and School Info */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-3">
                              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${getAvatarGradient(app.applicantName)} flex items-center justify-center font-extrabold text-white text-xs shadow-md shadow-indigo-950/40 transform group-hover:scale-105 transition`}>
                                {getInitials(app.applicantName)}
                              </div>
                              <div>
                                <div className="font-extrabold text-slate-100 text-xs tracking-wide">{app.applicantName}</div>
                                <div className="text-[10px] text-slate-400 mt-0.5 font-medium">{app.schoolName}</div>
                              </div>
                            </div>
                          </td>

                          {/* Email Copy Button */}
                          <td className="p-3.5 whitespace-nowrap">
                            <button
                              onClick={(e) => handleCopyEmail(app.applicantEmail, app.id, e)}
                              className="text-left font-medium text-slate-400 hover:text-indigo-400 flex items-center gap-1.5 transition bg-slate-950/60 hover:bg-indigo-500/10 px-2.5 py-1.5 rounded-xl border border-slate-850 hover:border-indigo-500/20 group/btn"
                            >
                              <Mail size={12} className="text-slate-500 group-hover/btn:text-indigo-400" />
                              <span className="truncate max-w-[120px] text-[11px]">{app.applicantEmail || 'ไม่ได้ระบุ'}</span>
                              {copiedId === app.id ? (
                                <Check size={11} className="text-emerald-400 flex-shrink-0 animate-bounce" />
                              ) : (
                                <Copy size={11} className="text-slate-500 group-hover/btn:text-indigo-400 opacity-0 group-hover:opacity-100 transition flex-shrink-0" />
                              )}
                            </button>
                          </td>

                          {/* Major and Faculty */}
                          <td className="p-3.5">
                            <span className="font-bold text-slate-200 block text-xs">{app.majorTitle}</span>
                            <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">{app.faculty}</span>
                          </td>

                          {/* AI Score Badge */}
                          <td className="p-3.5 text-center whitespace-nowrap">
                            <div className="inline-flex items-center gap-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.06)] px-2.5 py-1 rounded-xl font-black text-xs">
                              <Sparkles size={11} className="text-amber-400 flex-shrink-0 animate-pulse" />
                              <span>{app.overallScore}</span>
                              <span className="text-[10px] text-slate-500 font-normal">/100</span>
                            </div>
                          </td>

                          {/* Bio Note */}
                          <td className="p-3.5 max-w-xs truncate">
                            <span className="text-slate-400 italic text-[11px]">
                              {app.bioNote ? `"${app.bioNote}"` : 'ไม่ได้ระบุ'}
                            </span>
                          </td>

                          {/* Status badge */}
                          <td className="p-3.5 text-center whitespace-nowrap">
                            {app.status === 'passed' && (
                              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shadow-[0_0_12px_rgba(16,185,129,0.08)]">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                ผ่านการประเมิน
                              </span>
                            )}
                            {app.status === 'review' && (
                              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shadow-[0_0_12px_rgba(245,158,11,0.08)]">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                                รอพิจารณา
                              </span>
                            )}
                            {app.status === 'failed' && (
                              <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                                ไม่ผ่านเกณฑ์
                              </span>
                            )}
                          </td>

                          {/* Open Candidate Button */}
                          <td className="p-3.5 text-right whitespace-nowrap">
                            <button
                              onClick={() => {
                                setSelectedApp(app);
                                setNoteInput(app.teacherNotes || '');
                                setConfirmStatus(null);
                                setModalSubTab('scores');
                              }}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition shadow-md shadow-indigo-600/20 flex items-center gap-1 ml-auto hover:translate-x-0.5 duration-200"
                            >
                              ตรวจประวัติ <ChevronRight size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-slate-900 border border-slate-900 rounded-2xl p-12 text-center text-slate-500 text-xs">
                ไม่พบข้อมูลการประเมินผู้สมัครรายใดที่ตรงกับตัวกรองในปัจจุบัน
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Customize Interview Questions per Major (Viewport-locked Split layout) */}
        {activeTab === 'questions' && (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
            
            {/* Left Major Selector (4 cols) - scrollable list */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-900 rounded-2xl p-4 flex flex-col min-h-0 overflow-hidden">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex-shrink-0">เลือกสาขาวิชาเพื่อกำหนดคำถาม</h3>
              
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
                {majorsList.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => handleSelectMajorForQuestions(m.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition text-xs flex justify-between items-center ${
                      selectedMajorForEdit?.id === m.id
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white border-indigo-500 shadow-lg shadow-indigo-950/40'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-850 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold">{m.title}</div>
                      <div className="text-[10px] opacity-80 mt-1 font-medium">{m.faculty}</div>
                    </div>
                    <span className={`text-[9px] px-2 py-1 rounded-lg font-bold flex-shrink-0 ml-2 ${
                      selectedMajorForEdit?.id === m.id ? 'bg-slate-950/40 text-indigo-200' : 'bg-slate-900 text-slate-400'
                    }`}>
                      {m.interviewQuestions?.length || 0} ข้อ
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Question Manager (8 cols) - scrollable area + static bottom */}
            {selectedMajorForEdit && (
              <div className="lg:col-span-8 bg-slate-900 border border-slate-900 rounded-2xl p-5 flex flex-col min-h-0 overflow-hidden shadow-2xl">
                
                {/* Header detail */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-850 pb-4 flex-shrink-0">
                  <div>
                    <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider">ชุดคำถามสัมภาษณ์เสียง AI</span>
                    <h2 className="text-base font-extrabold text-slate-100 mt-0.5 tracking-tight">{selectedMajorForEdit.title}</h2>
                    <p className="text-[11px] text-slate-400 font-medium">{selectedMajorForEdit.faculty}</p>
                  </div>

                  <button
                    onClick={handleSaveQuestions}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-lg shadow-emerald-600/15 flex items-center gap-1.5"
                  >
                    <Save size={15} /> บันทึกชุดคำถาม
                  </button>
                </div>

                {/* Question Area (Scrollable section) */}
                <div className="flex-1 overflow-y-auto space-y-5 my-4 pr-1 min-h-0">
                  
                  {/* Question List display */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-300 block">คำถามประเมินปัจจุบัน:</label>
                    
                    {questionsEditList.map((q, idx) => (
                      <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 flex items-start justify-between gap-3 group">
                        <div className="flex items-start gap-3 text-xs text-slate-200 leading-relaxed flex-1 font-medium">
                          <span className="w-5.5 h-5.5 rounded-full bg-indigo-500/15 text-indigo-400 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{q}</span>
                        </div>

                        <button
                          onClick={() => handleRemoveQuestion(idx)}
                          className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition flex-shrink-0 opacity-80 group-hover:opacity-100"
                          title="ลบคำถามนี้"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* AI SUGGESTION DESK */}
                  <div className="bg-indigo-950/20 border border-indigo-500/15 p-4 rounded-xl space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-indigo-500/20 text-indigo-400 flex items-center justify-center animate-pulse">
                        <Brain size={12} />
                      </div>
                      <span className="text-[11px] font-black uppercase text-indigo-400 tracking-wide">💡 ข้อแนะนำคำถามเสริมจากระบบ TCAS AI</span>
                    </div>
                    
                    <div className="space-y-2">
                      {(AI_SUGGESTED_QUESTIONS[selectedMajorForEdit.id] || []).map((suggested, sIdx) => {
                        const isAdded = questionsEditList.includes(suggested);
                        return (
                          <div key={sIdx} className="bg-slate-950/85 p-3 rounded-lg border border-slate-850/60 flex items-center justify-between gap-3 text-xs">
                            <p className="text-slate-300 leading-relaxed italic text-[11px] flex-1">"{suggested}"</p>
                            <button
                              onClick={() => handleAddSuggestedQuestion(suggested)}
                              disabled={isAdded}
                              className={`flex-shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition flex items-center gap-1 ${
                                isAdded 
                                  ? 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-850/40' 
                                  : 'bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white border border-indigo-500/10'
                              }`}
                            >
                              <ListPlus size={11} />
                              {isAdded ? 'ดึงเข้าแล้ว' : 'เพิ่มคำถาม'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* Add New Custom Question Input - Anchored at the bottom */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 flex-shrink-0 space-y-2.5">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">เพิ่มคำถามสัมภาษณ์ออกแบบเอง:</label>
                  
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="ป้อนคำถามประเมินทักษะที่ต้องการกำหนดเอง..."
                      value={newQuestionInput}
                      onChange={(e) => setNewQuestionInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddQuestion(); }}}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-medium"
                    />

                    <button
                      onClick={handleAddQuestion}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition flex items-center gap-1"
                    >
                      <Plus size={14} /> เพิ่มคำถาม
                    </button>
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* Candidate Detail Modal - Fits perfectly within single viewport */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-850 rounded-3xl w-full max-w-4xl h-[90vh] max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
            
            {/* Modal Header Bar */}
            <div className="p-5 md:p-6 border-b border-slate-850 bg-slate-900 flex justify-between items-start flex-shrink-0">
              <div className="space-y-2 pr-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[9px] font-black bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded-full border border-indigo-500/20 tracking-wider">
                    ID: {selectedApp.id}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold bg-slate-950 px-2 py-0.5 rounded-lg">
                    📅 สัมภาษณ์เมื่อ: {selectedApp.timestamp}
                  </span>
                </div>
                
                <h2 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight">{selectedApp.applicantName}</h2>
                
                <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
                  <span>🏫 {selectedApp.schoolName}</span>
                  <span className="text-slate-600">•</span>
                  <span>✉️ {selectedApp.applicantEmail || 'ไม่ได้ระบุอีเมล'}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-indigo-400">{selectedApp.majorTitle} ({selectedApp.faculty})</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedApp(null)}
                className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition flex-shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Navigation Sub-Tabs */}
            <div className="flex border-b border-slate-800 bg-slate-950/70 px-6 gap-4 text-xs font-black tracking-wide uppercase overflow-x-auto flex-shrink-0">
              <button
                onClick={() => setModalSubTab('scores')}
                className={`py-3.5 px-2.5 flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  modalSubTab === 'scores'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 size={15} className={modalSubTab === 'scores' ? 'text-indigo-400' : 'text-slate-500'} /> 
                สรุปประเมิน AI & ทักษะ
              </button>

              <button
                onClick={() => setModalSubTab('transcript')}
                className={`py-3.5 px-2.5 flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  modalSubTab === 'transcript'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <MessageSquare size={15} className={modalSubTab === 'transcript' ? 'text-indigo-400' : 'text-slate-500'} /> 
                คำตอบสัมภาษณ์และเสียงบันทึก ({selectedApp.qaTranscripts?.length || 0})
              </button>

              <button
                onClick={() => setModalSubTab('recording')}
                className={`py-3.5 px-2.5 flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  modalSubTab === 'recording'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Video size={15} className={modalSubTab === 'recording' ? 'text-indigo-400' : 'text-slate-500'} />
                คลิปสัมภาษณ์
              </button>

              <button
                onClick={() => setModalSubTab('bio')}
                className={`py-3.5 px-2.5 flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  modalSubTab === 'bio'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText size={15} className={modalSubTab === 'bio' ? 'text-indigo-400' : 'text-slate-500'} /> 
                ประวัติ & ผลงานฝากถึงอาจารย์
              </button>

              <button
                onClick={() => setModalSubTab('evaluate')}
                className={`py-3.5 px-2.5 flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  modalSubTab === 'evaluate'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Award size={15} className={modalSubTab === 'evaluate' ? 'text-indigo-400' : 'text-slate-500'} />
                ลงมติประเมินผล
              </button>
            </div>

            {/* Modal Body Content (Scrollable) */}
            <div className="p-6 overflow-y-auto flex-1 min-h-0 space-y-6">
              
              {/* SUB TAB 1: AI Scores Breakdown */}
              {modalSubTab === 'scores' && (
                <div className="space-y-6 animate-fadeIn">
                  
                  {/* High-Tech Overall Score Circular Gauge Layout */}
                  <div className="bg-gradient-to-r from-slate-950 via-slate-950 to-indigo-950/20 p-5 rounded-2xl border border-indigo-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-2 flex-1 text-center md:text-left">
                      <div className="flex items-center gap-2 justify-center md:justify-start">
                        <Sparkles size={13} className="text-amber-400" />
                        <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider block">บทวิเคราะห์ประเมินทันทีโดย AI</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-100">สรุปความเห็นของสมองกล AI</h3>
                      <p className="text-slate-300 text-xs leading-relaxed max-w-xl font-medium">"{selectedApp.aiSummary}"</p>
                    </div>

                    {/* Circular Score Badge with Ring */}
                    <div className="bg-slate-900 border border-indigo-500/20 p-4.5 rounded-2xl text-center min-w-[170px] flex-shrink-0 flex flex-col items-center justify-center shadow-lg relative overflow-hidden group">
                      <div className="relative w-20 h-20 flex items-center justify-center">
                        <svg className="absolute w-full h-full transform -rotate-90">
                          <circle cx="40" cy="40" r="34" stroke="currentColor" className="text-slate-800" strokeWidth="5" fill="transparent" />
                          <circle cx="40" cy="40" r="34" stroke="currentColor" className="text-indigo-500" strokeWidth="5.5" strokeDasharray="213.6" strokeDashoffset={213.6 - (213.6 * selectedApp.overallScore) / 100} fill="transparent" strokeLinecap="round" />
                        </svg>
                        <div className="text-xl font-black text-slate-100">{selectedApp.overallScore}</div>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-2 block">คะแนนสมรรถนะรวม</span>
                    </div>
                  </div>

                  {/* 4 Skill Cards Grid */}
                  <div className="space-y-3.5">
                    <h4 className="font-bold text-slate-200 text-xs flex items-center gap-2">
                      <BarChart3 size={15} className="text-indigo-400" /> คะแนนวิเคราะห์เชิงมิติ (Cognitive Dimension Scores)
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Motivation */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 hover:border-slate-800 transition">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-300 text-xs">🔥 ความมุ่งมั่น & แรงจูงใจสัมภาษณ์</span>
                          <span className="font-black text-emerald-400 text-xs">{selectedApp.scores?.motivation}/100</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-850/60 relative">
                          <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all" style={{ width: `${selectedApp.scores?.motivation}%` }}></div>
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">ความกระตือรือร้น, จุดประสงค์ชัดเจนในการเรียนต่อสาขานี้</div>
                      </div>

                      {/* Knowledge */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 hover:border-slate-800 transition">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-300 text-xs">🧠 ความรู้ความสามารถเชิงพื้นฐานสาขา</span>
                          <span className="font-black text-indigo-400 text-xs">{selectedApp.scores?.knowledge}/100</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-850/60 relative">
                          <div className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-full rounded-full transition-all" style={{ width: `${selectedApp.scores?.knowledge}%` }}></div>
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">ความเข้าใจวิชาการ, มีพื้นฐานความรู้และทักษะประยุกต์ที่ดี</div>
                      </div>

                      {/* Communication */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 hover:border-slate-800 transition">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-300 text-xs">🗣️ ทักษะการสื่อสารภาษา & การถอดความ</span>
                          <span className="font-black text-sky-400 text-xs">{selectedApp.scores?.communication}/100</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-850/60 relative">
                          <div className="bg-gradient-to-r from-sky-500 to-sky-400 h-full rounded-full transition-all" style={{ width: `${selectedApp.scores?.communication}%` }}></div>
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">การอธิบายแนวคิด, เรียบเรียงเป็นธรรมชาติและเข้าใจง่าย</div>
                      </div>

                      {/* Problem Solving */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 hover:border-slate-800 transition">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-300 text-xs">⚡ ตรรกะความคิด & การแก้ปัญหาเฉพาะหน้า</span>
                          <span className="font-black text-amber-400 text-xs">{selectedApp.scores?.problemSolving}/100</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-850/60 relative">
                          <div className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full transition-all" style={{ width: `${selectedApp.scores?.problemSolving}%` }}></div>
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">การจัดระบบคิดเป็นขั้นตอน และวิเคราะห์แก้โจทย์คำถาม</div>
                      </div>

                    </div>
                  </div>

                  {/* Strengths & Recommendations */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                    <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3.5">
                      <h5 className="font-bold text-emerald-400 text-xs flex items-center gap-1.5">
                        <CheckCircle2 size={13} /> จุดเด่นสะดุดตา (Applicant Strengths)
                      </h5>
                      <div className="space-y-2">
                        {selectedApp.strengths?.map((str, idx) => (
                          <div key={idx} className="bg-emerald-500/5 text-emerald-300 p-3 rounded-lg border border-emerald-500/10 text-xs leading-relaxed font-medium">
                            • {str}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3.5">
                      <h5 className="font-bold text-amber-400 text-xs flex items-center gap-1.5">
                        <Sparkles size={13} /> คำแนะนำเพิ่มโอกาสเติบโต (Recommendations)
                      </h5>
                      <div className="space-y-2">
                        {selectedApp.recommendations?.map((rec, idx) => (
                          <div key={idx} className="bg-amber-500/5 text-amber-300 p-3 rounded-lg border border-amber-500/10 text-xs leading-relaxed font-medium">
                            • {rec}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* SUB TAB 2: Interview Transcripts */}
              {modalSubTab === 'transcript' && (
                <div className="space-y-5 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                    <h4 className="font-bold text-slate-200 text-xs flex items-center gap-2">
                      <MessageSquare size={15} className="text-indigo-400" /> 
                      ถอดบทสนทนาและเสียงบันทึกสัมภาษณ์ ({selectedApp.applicantName})
                    </h4>
                    <span className="text-[10px] text-slate-500 font-semibold italic">*จำลองระบบตรวจสอบคลื่นเสียงและคำบรรยาย AI</span>
                  </div>

                  <div className="space-y-4">
                    {selectedApp.qaTranscripts?.map((qa, idx) => {
                      return (
                        <div key={idx} className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden">
                          
                          {/* Question Header */}
                          <div className="bg-slate-900/60 p-4 border-b border-slate-850/80 flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <span className="w-5.5 h-5.5 rounded-full bg-indigo-600 text-white font-extrabold flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <div>
                                <span className="text-[9px] font-bold uppercase text-indigo-400 block">คำถามประเมินของ AI</span>
                                <span className="font-bold text-slate-200 text-xs leading-snug">{qa.questionText}</span>
                              </div>
                            </div>
                          </div>

                          {/* Answer and Audio Playback */}
                          <div className="p-4 bg-slate-950/40 space-y-4">
                            
                            {/* Per-question audio player (if available), else fall back to main recording */}
                            {selectedApp.questionAudios?.[idx] ? (
                              <div className="bg-slate-900/50 border border-slate-850 p-3 rounded-xl space-y-2">
                                <div className="flex items-center gap-2.5 mb-1">
                                  <Volume2 size={14} className="text-indigo-400" />
                                  <span className="text-[10px] font-bold text-slate-300">
                                    เสียงบันทึกคำตอบผู้สมัคร (ข้อที่ {idx + 1})
                                  </span>
                                </div>
                                <audio
                                  controls
                                  className="w-full h-10"
                                  src={`${selectedApp.questionAudios[idx]}?v=${Date.now()}`}
                                />
                                <span className="text-[9px] text-slate-500 block">
                                  เสียงบันทึกจากไมโครโฟนเฉพาะข้อนี้
                                </span>
                              </div>
                            ) : selectedApp.recordingPath ? (
                              <div className="bg-slate-900/50 border border-slate-850 p-3 rounded-xl space-y-2">
                                <div className="flex items-center gap-2.5 mb-1">
                                  <Volume2 size={14} className="text-indigo-400" />
                                  <span className="text-[10px] font-bold text-slate-300">
                                    คลิปวิดีโอการสัมภาษณ์ (ข้อที่ {idx + 1})
                                  </span>
                                </div>
                                <audio
                                  controls
                                  className="w-full h-10"
                                  src={`${selectedApp.recordingPath}?v=${Date.now()}`}
                                />
                                <span className="text-[9px] text-slate-500 block">
                                  ไฟล์คลิปหลัก — เลื่อนไปยังช่วงเวลาที่ต้องการฟัง
                                </span>
                              </div>
                            ) : (
                              <div className="bg-slate-900/50 border border-slate-850 p-3 rounded-xl">
                                <span className="text-[10px] text-slate-500 italic">
                                  ไม่มีไฟล์เสียงบันทึกสำหรับคำถามข้อนี้
                                </span>
                              </div>
                            )}

                            {/* Transcription text */}
                            <div className="space-y-1.5">
                              <span className="text-[10px] text-slate-500 font-bold block flex items-center gap-1">
                                <Volume2 size={11} className="text-slate-500" /> ข้อความถอดรหัสจากเสียงพูด:
                              </span>
                              <p className="text-slate-100 leading-relaxed font-mono bg-slate-950 p-4 rounded-xl border border-slate-850/80 text-xs">
                                {qa.answerText || <span className="text-slate-500 italic">ผู้สมัครไม่ได้ส่งไฟล์เสียง หรือไม่ได้บันทึกคำตอบ</span>}
                              </p>
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {modalSubTab === 'recording' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                    <h4 className="font-bold text-slate-200 text-xs flex items-center gap-2">
                      <Video size={15} className="text-indigo-400" /> คลิปบันทึกการสัมภาษณ์
                    </h4>
                    <span className="text-[10px] text-slate-500">บันทึกจากอุปกรณ์ของผู้สมัคร</span>
                  </div>
                  <InterviewRecordingPlayer key={selectedApp.recordingPath ?? selectedApp.recordingId ?? selectedApp.id} recordingId={selectedApp.recordingId} recordingPath={selectedApp.recordingPath} />
                </div>
              )}

              {/* SUB TAB 3: Bio Note */}
              {modalSubTab === 'bio' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-indigo-950/20 border border-indigo-500/10 p-5 rounded-2xl space-y-3">
                    <span className="text-indigo-400 font-bold text-xs block flex items-center gap-1.5">
                      <FileText size={15} /> ข้อความฝากประวัติส่วนตัวและเกียรติบัตรถึงกรรมการ
                    </span>
                    <p className="text-slate-200 leading-relaxed text-xs italic bg-slate-950/80 p-4.5 rounded-xl border border-slate-850/70 font-medium">
                      "{selectedApp.bioNote || 'ผู้สมัครไม่ได้เขียนข้อความแนะนำตัวเพิ่มเติม'}"
                    </p>
                  </div>
                </div>
              )}

              {/* SUB TAB 5: TEACHER ASSESSMENT — ผ่าน / พิจารณา / ไม่ผ่าน (อยู่ในโมดัลเดียวกัน ไม่ต้องเปิดหน้าใหม่) */}
              {modalSubTab === 'evaluate' && (
                <div className="space-y-5 animate-fadeIn max-w-2xl mx-auto">
                  {/* สถานะปัจจุบัน */}
                  <div className="bg-slate-950 border border-indigo-500/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Award size={18} className="text-indigo-400" />
                      <div>
                        <h4 className="font-extrabold text-slate-100 text-sm">ลงมติประเมินผลโดยอาจารย์ผู้ประเมิน</h4>
                        <span className="text-[10px] text-slate-500">กรอกหมายเหตุ แล้วเลือกผลการตัดสินด้านล่าง</span>
                      </div>
                    </div>
                    <span className={`text-[11px] font-black px-3 py-1.5 rounded-full border whitespace-nowrap self-start sm:self-auto ${
                      selectedApp.status === 'passed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : selectedApp.status === 'review' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {selectedApp.status === 'passed' ? 'ผ่านการประเมิน' : selectedApp.status === 'review' ? 'รอพิจารณา' : 'ไม่ผ่านการประเมิน'}
                    </span>
                  </div>

                  {/* Quick tags */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-400 block">💡 เครื่องมือช่วยกรอก: คลิกเพื่อเพิ่มลงในหมายเหตุ</span>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_FEEDBACK_TAGS.map((tag) => (
                        <button
                          key={tag}
                          onClick={() => handleAddQuickTag(tag)}
                          className="text-[11px] bg-slate-950 hover:bg-slate-800 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-800 hover:border-indigo-500/50 transition font-medium"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ช่องหมายเหตุ */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 block">บันทึกความเห็นของคณะกรรมการ</label>
                    <textarea
                      rows={8}
                      placeholder="ป้อนรายละเอียดความเห็นของคณะกรรมการ เช่น แฟ้มผลงานโดดเด่นมาก มีประวัติแข่งขันยอดเยี่ยม ควรรับเข้าศึกษาต่อ..."
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition font-medium leading-relaxed resize-y min-h-[180px]"
                    />
                  </div>

                  <button
                    onClick={() => void saveDecision(selectedApp.status, noteInput, `บันทึกหมายเหตุของ "${selectedApp.applicantName}" เรียบร้อยแล้ว`)}
                    disabled={isSaving}
                    className="w-full bg-slate-800 hover:bg-slate-750 disabled:opacity-60 text-slate-200 font-bold py-3 rounded-2xl text-xs transition flex items-center justify-center gap-2 border border-slate-700"
                  >
                    <Save size={15} /> บันทึกหมายเหตุอย่างเดียว
                  </button>

                  {/* ปุ่มตัดสิน 3 ปุ่ม */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800">
                    <button
                      onClick={() => setConfirmStatus('passed')}
                      disabled={isSaving}
                      className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-black py-4 rounded-2xl text-sm transition shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={18} /> ผ่าน
                    </button>

                    <button
                      onClick={() => setConfirmStatus('review')}
                      disabled={isSaving}
                      className="bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white font-black py-4 rounded-2xl text-sm transition shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2"
                    >
                      <Clock size={18} /> พิจารณา
                    </button>

                    <button
                      onClick={() => setConfirmStatus('failed')}
                      disabled={isSaving}
                      className="bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-black py-4 rounded-2xl text-sm transition shadow-lg shadow-red-600/20 flex items-center justify-center gap-2"
                    >
                      <XCircle size={18} /> ไม่ผ่าน
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    * หมายเหตุจะถูกบันทึกพร้อมกับการตัดสิน และอัปเดตในตารางรายชื่อทันที
                  </p>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* Decision Confirmation Modal */}
      {confirmStatus && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-850 rounded-3xl w-full max-w-md p-6 text-center space-y-5 shadow-2xl border-t-4 border-indigo-500">
            <div className="w-13 h-13 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto">
              <AlertTriangle size={28} className="animate-bounce text-indigo-400" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-black text-slate-100">
                ยืนยันการประเมินเป็น &quot;{confirmStatus === 'passed' ? 'ผ่านการประเมิน' : confirmStatus === 'review' ? 'รอพิจารณา' : 'ไม่ผ่านการประเมิน'}&quot;
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                คุณกำลังตัดสินผลสัมภาษณ์ของ <strong className="text-slate-200">{selectedApp.applicantName}</strong>
                <br /><span className="text-slate-500 text-[10px]">(สาขา {selectedApp.majorTitle})</span>
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-xs text-slate-300 text-left space-y-2">
              <span className="font-bold block text-indigo-400 text-[10px] uppercase tracking-wider">สรุปรายงานการตัดสิน:</span>
              <p className="font-semibold text-slate-200">
                • ผลลัพธ์สุดท้าย:{' '}
                <span className={`px-2 py-0.5 rounded text-[11px] font-black ${
                  confirmStatus === 'passed' ? 'bg-emerald-500/15 text-emerald-400'
                    : confirmStatus === 'review' ? 'bg-amber-500/15 text-amber-400'
                      : 'bg-red-500/15 text-red-400'
                }`}>
                  {confirmStatus === 'passed' ? 'ผ่านการประเมิน' : confirmStatus === 'review' ? 'รอพิจารณา' : 'ไม่ผ่านการประเมิน'}
                </span>
              </p>
              {noteInput.trim() && (
                <p className="text-[11px] text-slate-400 italic line-clamp-3">• บันทึกคณะกรรมการ: &quot;{noteInput}&quot;</p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setConfirmStatus(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-2.5 rounded-xl text-xs transition"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => void saveDecision(
                  confirmStatus,
                  noteInput,
                  `บันทึกการประเมินของ "${selectedApp.applicantName}" เป็น "${confirmStatus === 'passed' ? 'ผ่านการประเมิน' : confirmStatus === 'review' ? 'รอพิจารณา' : 'ไม่ผ่านการประเมิน'}" เรียบร้อยแล้ว`,
                  true
                )}
                disabled={isSaving}
                className={`flex-1 font-black py-2.5 rounded-xl text-xs transition text-white shadow-lg disabled:opacity-60 ${
                  confirmStatus === 'passed' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                    : confirmStatus === 'review' ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20'
                      : 'bg-red-600 hover:bg-red-500 shadow-red-600/20'
                }`}
              >
                {isSaving ? 'กำลังบันทึก...' : 'ยืนยันการตัดสิน'}
              </button>
            </div>
          </div>
        </div>
      )}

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
                คุณกำลังจะออกจากระบบในฐานะอาจารย์ผู้ตรวจ
                ข้อมูลการประเมินที่ยังไม่ได้บันทึกจะสูญหาย กรุณาตรวจสอบก่อนออก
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
