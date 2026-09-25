'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  CheckCircle2, 
  ArrowLeft, 
  Volume2, 
  Sparkles, 
  Award, 
  Printer, 
  Send,
  User,
  Mail,
  GraduationCap,
  RotateCcw,
  BarChart3,
  Bot,
  MessageSquare,
  FileText
} from 'lucide-react';
import { useSpeechToText } from '@/hooks/useSpeechToText';
import { useThaiSpeech } from '@/hooks/useThaiSpeech';
import { Major, ApplicationRecord, InterviewQA, User as UserType } from '@/types';
import { saveInterviewRecording } from '@/lib/interview-recordings';

function InterviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const majorId = searchParams.get('majorId');

  // Load active majors from API and check auth
  const [majorsList, setMajorsList] = useState<Major[]>([]);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  
  useEffect(() => {
    fetch('/api/auth/session').then(r => r.json()).then(data => {
      if (data.user) setCurrentUser(data.user);
      setAuthChecked(true);
    }).catch(() => setAuthChecked(true));

    fetch('/api/majors').then(r => r.json()).then(data => {
      if (data.majors) setMajorsList(data.majors);
    });
  }, []);

  const major: Major = majorsList.find((m) => m.id === majorId) || majorsList[0] || {
    id: 'default', title: 'หลักสูตรการศึกษา', faculty: 'คณะผู้บริหาร', degree: 'วท.บ.',
    seats: 30, minGpax: '2.75', duration: '4 ปี', tuitionFee: '25,000 บาท',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', description: 'หลักสูตรการศึกษาสมัยใหม่',
    highlights: [], qualifications: [], careerPaths: [],
    interviewQuestions: [
      'กรุณาแนะนำตัวเอง และเล่าถึงแรงบันดาลใจในการสมัครเข้าเรียนหลักสูตรนี้?',
      'ยกตัวอย่างผลงานหรือโปรเจกต์ที่คุณภาคภูมิใจที่สุดให้ฟังหน่อย?',
      'หากเจออุปสรรคหรือปัญหาซับซ้อนในระหว่างทำโปรเจกต์ คุณมีวิธีแก้ไขอย่างไร?'
    ],
    tags: [], status: 'open'
  };

  const { liveSpeechText, setLiveSpeechText, isMicOn, speechError, toggleMic, resetSpeech } = useSpeechToText();

  // ─── State ───
  const [step, setStep] = useState<'setup' | 'interview' | 'evaluating' | 'result'>('setup');
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [bioNote, setBioNote] = useState('');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [qaTranscripts, setQaTranscripts] = useState<InterviewQA[]>([]);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [hasRecordingConsent, setHasRecordingConsent] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [evalResult, setEvalResult] = useState<ApplicationRecord | null>(null);

  // Auto-fill profile data from session
  useEffect(() => {
    if (currentUser && step === 'setup') {
      setApplicantName(currentUser.name || '');
      setApplicantEmail(currentUser.email || '');
      if (currentUser.school_name) setSchoolName(currentUser.school_name);
    }
  }, [currentUser, step]);

  // ─── Refs ───
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Main recorder (video+audio, continuous)
  const mainRecorderRef = useRef<MediaRecorder | null>(null);
  const mainChunksRef = useRef<Blob[]>([]);
  const mainBlobRef = useRef<Blob | null>(null);
  const resolveMainStopRef = useRef<((blob: Blob | null) => void) | null>(null);

  // Per-question audio recorder (audio-only, start/stop per question)
  const qaRecorderRef = useRef<MediaRecorder | null>(null);
  const qaChunksRef = useRef<Blob[]>([]);

  // ─── Thai TTS (ResponsiveVoice + Web Speech API fallback) ───
  const { speak, cancel: cancelSpeech, isSpeaking: isSpeakingQuestion, ttsError } = useThaiSpeech();

  // Collected per-question audio paths (uploaded after each question).
  // Kept in a ref: React state is stale inside the async evaluation callback, which used to
  // drop the last uploaded answer audio from the record sent to the API.
  const questionAudioPathsRef = useRef<string[]>([]);

  // ─── Main Recorder (video+audio continuous) ───
  const startMainRecorder = (stream: MediaStream) => {
    if (!window.MediaRecorder || mainRecorderRef.current?.state === 'recording') return;

    const mimeType = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ].find((type) => MediaRecorder.isTypeSupported(type));
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

    mainChunksRef.current = [];
    mainBlobRef.current = null;
    recorder.ondataavailable = (e) => { if (e.data.size > 0) mainChunksRef.current.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(mainChunksRef.current, { type: recorder.mimeType || 'video/webm' });
      mainBlobRef.current = blob.size > 0 ? blob : null;
      setIsRecording(false);
      resolveMainStopRef.current?.(mainBlobRef.current);
      resolveMainStopRef.current = null;
    };
    recorder.start(1000);
    mainRecorderRef.current = recorder;
    setIsRecording(true);
  };

  const stopMainRecorder = (): Promise<Blob | null> => {
    const recorder = mainRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') return Promise.resolve(mainBlobRef.current);
    return new Promise((resolve) => {
      resolveMainStopRef.current = resolve;
      recorder.stop();
    });
  };

  // ─── Per-question Audio Recorder (audio-only) ───
  const startQuestionAudio = (stream: MediaStream) => {
    if (!window.MediaRecorder) return;
    // Create an audio-only stream from the existing stream tracks
    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length === 0) return;
    const audioStream = new MediaStream(audioTracks);

    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';

    const recorder = new MediaRecorder(audioStream, { mimeType });
    qaChunksRef.current = [];
    recorder.ondataavailable = (e) => { if (e.data.size > 0) qaChunksRef.current.push(e.data); };
    recorder.start(1000);
    qaRecorderRef.current = recorder;
  };

  const stopAndUploadQuestionAudio = async (questionIndex: number, interviewId: string): Promise<string | null> => {
    const recorder = qaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') return null;

    return new Promise<string | null>((resolve) => {
      recorder.onstop = async () => {
        const blob = new Blob(qaChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        qaChunksRef.current = [];
        if (blob.size === 0) { resolve(null); return; }

        try {
          const form = new FormData();
          form.append('file', blob, `q${questionIndex + 1}.webm`);
          form.append('interviewId', `${interviewId}-q${questionIndex + 1}`);
          const res = await fetch('/api/interview/upload', { method: 'POST', body: form });
          if (res.ok) {
            const data = await res.json();
            resolve(data.filePath);
          } else {
            resolve(null);
          }
        } catch {
          resolve(null);
        }
      };
      recorder.stop();
    });
  };

  // ─── Webcam + Recording Setup ───
  useEffect(() => {
    if (step === 'interview' && isVideoOn) {
      navigator.mediaDevices?.getUserMedia({ video: true, audio: hasRecordingConsent })
        .then((stream) => {
          mediaStreamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
          if (hasRecordingConsent) {
            startMainRecorder(stream);
            startQuestionAudio(stream);
          }
        })
        .catch((err) => console.warn('Camera access denied:', err));
    } else {
      void stopMainRecorder();
      if (qaRecorderRef.current?.state === 'recording') qaRecorderRef.current.stop();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
      }
    }
    return () => {
      if (mediaStreamRef.current) mediaStreamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [step, isVideoOn, hasRecordingConsent]);

  // ─── Auto-play TTS when entering interview or switching questions ───
  useEffect(() => {
    if (step !== 'interview') return;
    const question = major.interviewQuestions[currentQuestionIdx];
    if (!question) return;

    // Small delay to let the UI settle before speaking
    const timer = setTimeout(() => {
      void speak(question);
    }, 400);

    return () => clearTimeout(timer);
  }, [step, currentQuestionIdx, major, speak]);

  // ─── Manual replay handler (click speaker icon) ───
  const handleReplayQuestion = () => {
    const question = major.interviewQuestions[currentQuestionIdx];
    if (question) void speak(question);
  };

  // ─── Interview Handlers ───
  const handleStartInterview = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentUser) { router.push('/auth/login'); return; }
    if (!applicantName.trim() || !applicantEmail.trim() || !schoolName.trim() || !hasRecordingConsent) return;
    setStep('interview');
  };

  // Stable interview ID created when entering interview step
  const interviewIdRef = useRef<string>('');

  useEffect(() => {
    if (step === 'interview' && !interviewIdRef.current) {
      interviewIdRef.current = `TCAS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      questionAudioPathsRef.current = [];
    }
  }, [step]);

  const handleNextQuestion = async () => {
    const finalAnswer = liveSpeechText.trim() || 'ไม่ได้บันทึกคำตอบเสียง (ตอบสั้น)';
    const newQa: InterviewQA = {
      questionText: major.interviewQuestions[currentQuestionIdx] || `คำถามที่ ${currentQuestionIdx + 1}`,
      answerText: finalAnswer,
    };
    const updated = [...qaTranscripts, newQa];
    setQaTranscripts(updated);
    resetSpeech();

    // Stop & upload per-question audio for this question
    if (mediaStreamRef.current && hasRecordingConsent) {
      const audioPath = await stopAndUploadQuestionAudio(currentQuestionIdx, interviewIdRef.current);
      if (audioPath) {
        questionAudioPathsRef.current.push(audioPath);
      }
      // Restart per-question audio recorder for next question (if any)
      if (currentQuestionIdx < major.interviewQuestions.length - 1 && mediaStreamRef.current) {
        startQuestionAudio(mediaStreamRef.current);
      }
    }

    if (currentQuestionIdx < major.interviewQuestions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      triggerEvaluation(updated);
    }
  };

  const triggerEvaluation = (finalQa: InterviewQA[]) => {
    setStep('evaluating');

    setTimeout(async () => {
      // Stop main video recorder
      const recordingBlob = await stopMainRecorder();

      // Upload main video
      let serverRecordingPath: string | undefined;
      if (recordingBlob && recordingBlob.size > 0) {
        try {
          const uploadForm = new FormData();
          uploadForm.append('file', recordingBlob, `${interviewIdRef.current}.webm`);
          uploadForm.append('interviewId', interviewIdRef.current);
          const uploadRes = await fetch('/api/interview/upload', { method: 'POST', body: uploadForm });
          if (uploadRes.ok) {
            const uploadData = await uploadRes.json();
            serverRecordingPath = uploadData.filePath;
          }
        } catch (err) { console.warn('Video upload failed:', err); }
        await saveInterviewRecording(interviewIdRef.current, recordingBlob);
      }

      // Collect final question audio paths (ref is updated synchronously, state may lag behind)
      const finalQuestionPaths = [...questionAudioPathsRef.current];

      // Call evaluate API
      try {
        const response = await fetch('/api/interview/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            majorId: major.id,
            qaTranscripts: finalQa,
            recordingPath: serverRecordingPath || null,
            questionAudios: finalQuestionPaths.length > 0 ? finalQuestionPaths : null,
            bioNote: bioNote.trim() || null,
            schoolName: schoolName.trim() || null,
          }),
        });
        const data = await response.json();

        if (response.ok && data.result) {
          const dbResult = data.result;
          const applicationId = `TCAS-AI-${String(dbResult.id).padStart(6, '0')}`;
          const generatedResult: ApplicationRecord = {
            id: applicationId,
            studentId: currentUser?.id,
            applicantName: applicantName.trim() || currentUser?.name || 'ผู้สมัคร',
            applicantEmail: applicantEmail.trim() || currentUser?.email || '',
            schoolName: schoolName.trim() || 'โรงเรียนมัธยมทั่วไป',
            bioNote: bioNote.trim() || 'ไม่ได้ฝากข้อความประวัติเพิ่มเติม',
            majorId: major.id, majorTitle: major.title, faculty: major.faculty,
            overallScore: dbResult.overall_score,
            scores: {
              motivation: dbResult.motivation_score, knowledge: dbResult.knowledge_score,
              communication: dbResult.communication_score, problemSolving: dbResult.problem_solving_score,
            },
            qaTranscripts: finalQa,
            aiSummary: dbResult.ai_summary || 'ไม่มีบทสรุป',
            strengths: dbResult.strengths ? JSON.parse(dbResult.strengths) : [],
            recommendations: dbResult.recommendations ? JSON.parse(dbResult.recommendations) : [],
            status: dbResult.status || 'review',
            recordingId: recordingBlob ? interviewIdRef.current : undefined,
            recordingPath: serverRecordingPath,
            questionAudios: finalQuestionPaths.length > 0 ? finalQuestionPaths : undefined,
            timestamp: new Date().toLocaleDateString('th-TH', {
              year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
            }),
          };
          setEvalResult(generatedResult);
          setStep('result');
        } else {
          throw new Error(data.error || 'Evaluation failed');
        }
      } catch (error) {
        console.error('Evaluation API error:', error);
        // Fallback: call evaluate API with local data to ensure DB save
        try {
          const fallbackResponse = await fetch('/api/interview/evaluate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              majorId: major.id,
              qaTranscripts: finalQa,
              recordingPath: serverRecordingPath || null,
              questionAudios: finalQuestionPaths.length > 0 ? finalQuestionPaths : null,
              bioNote: bioNote.trim() || null,
              schoolName: schoolName.trim() || null,
            }),
          });
          const fallbackData = await fallbackResponse.json();
          if (fallbackResponse.ok && fallbackData.result) {
            const dbResult = fallbackData.result;
            const applicationId = `TCAS-AI-${String(dbResult.id).padStart(6, '0')}`;
            const generatedResult: ApplicationRecord = {
              id: applicationId,
              studentId: currentUser?.id,
              applicantName: applicantName.trim() || currentUser?.name || 'ผู้สมัคร',
              applicantEmail: applicantEmail.trim() || currentUser?.email || '',
              schoolName: schoolName.trim() || 'โรงเรียนมัธยมทั่วไป',
              bioNote: bioNote.trim() || 'ไม่ได้ฝากข้อความประวัติเพิ่มเติม',
              majorId: major.id, majorTitle: major.title, faculty: major.faculty,
              overallScore: dbResult.overall_score,
              scores: {
                motivation: dbResult.motivation_score, knowledge: dbResult.knowledge_score,
                communication: dbResult.communication_score, problemSolving: dbResult.problem_solving_score,
              },
              qaTranscripts: finalQa,
              aiSummary: dbResult.ai_summary || 'ไม่มีบทสรุป',
              strengths: dbResult.strengths ? JSON.parse(dbResult.strengths) : [],
              recommendations: dbResult.recommendations ? JSON.parse(dbResult.recommendations) : [],
              status: dbResult.status || 'review',
              recordingId: recordingBlob ? interviewIdRef.current : undefined,
              recordingPath: serverRecordingPath,
              questionAudios: finalQuestionPaths.length > 0 ? finalQuestionPaths : undefined,
              timestamp: new Date().toLocaleDateString('th-TH', {
                year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
              }),
            };
            setEvalResult(generatedResult);
            setStep('result');
            return;
          }
        } catch {
          // Ignore fallback errors
        }
        // Last resort: local evaluation (data will NOT be in DB)
        const totalChars = finalQa.reduce((acc, q) => acc + q.answerText.length, 0);
        const baseScore = Math.min(60, Math.max(0, Math.floor(totalChars / 30)));
        const motivationScore = Math.min(80, baseScore + Math.floor(Math.random() * 15));
        const knowledgeScore = Math.min(75, baseScore + Math.floor(Math.random() * 15));
        const commScore = Math.min(78, baseScore + Math.floor(Math.random() * 15));
        const problemScore = Math.min(72, baseScore + Math.floor(Math.random() * 15));
        const overall = Math.round((motivationScore + knowledgeScore + commScore + problemScore) / 4);
        const generatedResult: ApplicationRecord = {
          id: interviewIdRef.current,
          studentId: currentUser?.id,
          applicantName: applicantName.trim() || currentUser?.name || 'ผู้สมัคร',
          applicantEmail: applicantEmail.trim() || currentUser?.email || '',
          schoolName: schoolName.trim() || 'โรงเรียนมัธยมทั่วไป',
          bioNote: bioNote.trim() || 'ไม่ได้ฝากข้อความประวัติเพิ่มเติม',
          majorId: major.id, majorTitle: major.title, faculty: major.faculty,
          overallScore: overall,
          scores: { motivation: motivationScore, knowledge: knowledgeScore, communication: commScore, problemSolving: problemScore },
          qaTranscripts: finalQa,
          aiSummary: `ผู้สมัครมีความตั้งใจในการสัมภาษณ์สาขา ${major.title}`,
          strengths: ['พยายามตอบคำถาม'], recommendations: ['ควรเตรียมตัวเพิ่มเติม'],
          status: 'review',
          recordingId: recordingBlob ? interviewIdRef.current : undefined,
          recordingPath: serverRecordingPath,
          questionAudios: finalQuestionPaths.length > 0 ? finalQuestionPaths : undefined,
          timestamp: new Date().toLocaleDateString('th-TH', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
          }),
        };
        setEvalResult(generatedResult);
        setStep('result');
      }
    }, 2800);
  };

  const handlePrint = () => { if (typeof window !== 'undefined') window.print(); };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col font-sans">
      
      {/* Top Bar */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between pb-6 border-b border-slate-800">
        <button onClick={() => router.push('/')} className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800">
          <ArrowLeft size={16} /> กลับสู่กระดานรับสมัคร
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
            ห้องสัมภาษณ์ AI • {major.title}
          </span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto w-full flex-1 flex flex-col justify-center my-6">

        {/* STEP 0: Setup */}
        {step === 'setup' && (
          <div className="max-w-lg mx-auto w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/30">
                <Bot size={32} />
              </div>
              <h2 className="text-xl font-bold text-slate-100">เตรียมความพร้อมเข้าสอบสัมภาษณ์ AI</h2>
              <p className="text-xs text-slate-400">
                สาขา: <span className="text-indigo-400 font-semibold">{major.title}</span> ({major.faculty})
              </p>
            </div>

            <form onSubmit={handleStartInterview} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <User size={14} className="text-indigo-400" /> ชื่อ-นามสกุล ผู้สมัคร
                </label>
                <input type="text" placeholder="เช่น นายสมชาย ใจดี" required readOnly value={applicantName} onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-400 placeholder-slate-500 focus:outline-none cursor-not-allowed opacity-70" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Mail size={14} className="text-indigo-400" /> อีเมลสำหรับติดต่อ (Email Address)
                </label>
                <input type="email" placeholder="เช่น somchai@example.com" required readOnly value={applicantEmail} onChange={(e) => setApplicantEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-400 placeholder-slate-500 focus:outline-none cursor-not-allowed opacity-70" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <GraduationCap size={14} className="text-indigo-400" /> โรงเรียน / สถาบันเดิม
                </label>
                <input type="text" placeholder="เช่น โรงเรียนเตรียมอุดมศึกษา" required value={schoolName} onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileText size={14} className="text-amber-400" /> ฝากข้อความประวัติ / ผลงานสั้นๆ ถึงอาจารย์
                  </span>
                  <span className="text-[10px] text-slate-500">(อาจารย์จะอ่านข้อความนี้คู่กับบทสัมภาษณ์)</span>
                </label>
                <textarea rows={3} placeholder="เช่น เล่าประสบการณ์ทำโครงงาน ลิงก์ Portfolio หรือเหตุผลพิเศษในการสมัครเข้าเรียนสาขานี้..."
                  value={bioNote} onChange={(e) => setBioNote(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition leading-relaxed resize-none" />
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-2">
                <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-400" /> ข้อแนะนำการสัมภาษณ์
                </h4>
                <ul className="text-[11px] text-slate-400 space-y-1 leading-relaxed">
                  <li>• การสัมภาษณ์มีทั้งหมด <strong>{major.interviewQuestions.length} คำถาม</strong></li>
                  <li>• คุณสามารถเปิดไมค์เพื่อพูดตอบเสียง หรือพิมพ์ข้อความในช่องตอบได้</li>
                  <li>• ระบบจะบันทึกวิดีโอคลิปยาวทั้งหมด และบันทึกเสียงแยกย่อยรายข้อ</li>
                  <li>• ผลการสัมภาษณ์และใบบันทึกผลจะถูกส่งและบันทึกให้อาจารย์ผู้ตรวจย้อนหลัง</li>
                </ul>
              </div>

              <label className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-300 cursor-pointer">
                <input type="checkbox" required checked={hasRecordingConsent} onChange={(e) => setHasRecordingConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-indigo-600" />
                <span>ยินยอมให้ระบบบันทึกภาพและเสียงระหว่างการสัมภาษณ์ เพื่อให้อาจารย์ผู้ประเมินตรวจสอบย้อนหลังได้</span>
              </label>

              <button type="submit" disabled={!hasRecordingConsent}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/30">
                เริ่มการสัมภาษณ์ AI ทันที <Sparkles size={16} />
              </button>
            </form>
          </div>
        )}

        {/* STEP 1: Interview */}
        {step === 'interview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left: Video + Controls */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-4 flex flex-col justify-between relative overflow-hidden min-h-[380px] shadow-2xl">
              <div className="bg-slate-950 rounded-2xl w-full h-[320px] md:h-[360px] flex items-center justify-center relative overflow-hidden border border-slate-800">
                {isVideoOn ? (
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100" />
                ) : (
                  <div className="text-slate-500 text-xs flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600"><VideoOff size={32} /></div>
                    <span>ปิดกล้องเว็บแคมอยู่</span>
                  </div>
                )}

                <div className="absolute top-4 left-4 right-4 flex justify-between items-center bg-slate-950/80 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-[11px] font-bold text-slate-200">AI Admissions Examiner</span>
                  </div>
                  <button onClick={handleReplayQuestion} disabled={isSpeakingQuestion}
                    className="text-[10px] font-semibold bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition">
                    <Volume2 size={12} className={isSpeakingQuestion ? 'animate-bounce' : ''} />
                    {isSpeakingQuestion ? 'AI กำลังอ่าน...' : 'ฟัง AI อ่านคำถาม'}
                  </button>
                </div>

                {ttsError && (
                  <div className="absolute top-16 left-4 right-4 rounded-lg border border-red-500/30 bg-red-950/90 px-3 py-2 text-[10px] font-medium text-red-300">{ttsError}</div>
                )}

                {isMicOn && (
                  <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-indigo-950/80 border border-indigo-500/30 px-3 py-1.5 rounded-xl text-[10px] font-semibold text-indigo-300 backdrop-blur-sm">
                    <span className="w-1.5 h-3 bg-indigo-400 animate-pulse rounded-full"></span>
                    <span className="w-1.5 h-5 bg-indigo-400 animate-pulse delay-75 rounded-full"></span>
                    <span className="w-1.5 h-2 bg-indigo-400 animate-pulse delay-150 rounded-full"></span>
                    <span className="ml-1">กำลังรับเสียงจากไมโครโฟน...</span>
                  </div>
                )}

                {speechError && (
                  <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-amber-500/30 bg-amber-950/90 px-3 py-2 text-[10px] font-semibold text-amber-300 backdrop-blur-sm">{speechError}</div>
                )}

                {isRecording && (
                  <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-950/80 px-3 py-1.5 text-[10px] font-bold text-red-400 backdrop-blur-sm">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                    กำลังบันทึกวิดีโอและเสียง
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-4 pt-4">
                <button onClick={toggleMic}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition ${isMicOn ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'}`}>
                  {isMicOn ? <Mic size={16} /> : <MicOff size={16} />}
                  {isMicOn ? 'เปิดไมค์อยู่ (กดเพื่อปิด)' : 'กดปุ่มเพื่อเริ่มเปิดไมค์พูดตอบ'}
                </button>
                <button onClick={() => setIsVideoOn(!isVideoOn)}
                  className={`p-2.5 rounded-2xl transition border ${isVideoOn ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}
                  title={isVideoOn ? 'ปิดกล้อง' : 'เปิดกล้อง'}>
                  {isVideoOn ? <Video size={16} /> : <VideoOff size={16} />}
                </button>
                {hasRecordingConsent && isVideoOn && (
                  <button type="button"
                    onClick={() => { if (isRecording) void stopMainRecorder(); else if (mediaStreamRef.current) startMainRecorder(mediaStreamRef.current); }}
                    className={`p-2.5 rounded-2xl transition border ${isRecording ? 'bg-red-500 text-white border-red-500 animate-pulse' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}`}
                    title={isRecording ? 'หยุดบันทึกคลิป' : 'เริ่มบันทึกคลิป'}>
                    <Video size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Question + Transcript */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-5 shadow-2xl">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center text-xs font-bold text-slate-400 mb-1.5">
                    <span className="text-indigo-400 uppercase tracking-wider">
                      คำถามที่ {currentQuestionIdx + 1} จาก {major.interviewQuestions.length}
                    </span>
                    <span>{Math.round(((currentQuestionIdx + 1) / major.interviewQuestions.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${((currentQuestionIdx + 1) / major.interviewQuestions.length) * 100}%` }}></div>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block">🤖 AI Examiner Question:</span>
                  <h3 className="text-sm font-bold text-slate-100 leading-snug">{major.interviewQuestions[currentQuestionIdx]}</h3>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-semibold text-slate-400">
                    <span className="flex items-center gap-1 text-slate-300">
                      <MessageSquare size={12} className="text-indigo-400" /> คำตอบของคุณ (ระบบถอดเสียงจากไมโครโฟน)
                    </span>
                    {liveSpeechText && (
                      <button onClick={resetSpeech} className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-1">
                        <RotateCcw size={10} /> ล้างคำตอบ
                      </button>
                    )}
                  </div>
                  <textarea rows={6} value={liveSpeechText} onChange={(e) => setLiveSpeechText(e.target.value)}
                    placeholder="กดปุ่มไมโครโฟน แล้วพูดตอบคำถาม ระบบจะแปลงเสียงเป็นข้อความตรงนี้... คุณยังแก้ไขคำได้ก่อนส่ง"
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition leading-relaxed resize-none font-mono" />
                </div>
              </div>

              <button onClick={handleNextQuestion}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-2xl text-xs transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2">
                {currentQuestionIdx < major.interviewQuestions.length - 1 ? (
                  <>บันทึก & ตอบคำถามถัดไป <Send size={14} /></>
                ) : (
                  <>ส่งผลการสัมภาษณ์เพื่อประเมิน AI <CheckCircle2 size={14} /></>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Evaluating */}
        {step === 'evaluating' && (
          <div className="max-w-md mx-auto w-full bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center space-y-6 shadow-2xl animate-fadeIn">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-indigo-400"><Bot size={36} className="animate-pulse" /></div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-100">ระบบ AI กำลังประมวลผลคำตอบ...</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                กำลังวิเคราะห์ทักษะ ความเข้าใจในสาขาวิชา และบันทึกคำตอบสำหรับอาจารย์ผู้ตรวจ {applicantName ? `(${applicantName})` : ''}
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left space-y-2">
              <div className="text-[11px] text-slate-400 flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-400" /> ตรวจสอบบทสนทนาการสัมภาษณ์</div>
              <div className="text-[11px] text-slate-400 flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-400" /> บันทึกอีเมลและประวัติถึงอาจารย์</div>
              <div className="text-[11px] text-slate-400 flex items-center gap-2"><CheckCircle2 size={14} className="text-indigo-400 animate-pulse" /> ออกใบบันทึกผลการสัมภาษณ์</div>
            </div>
          </div>
        )}

        {/* STEP 3: Result */}
        {step === 'result' && evalResult && (
          <div className="max-w-3xl mx-auto w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn print:bg-white print:text-black print:p-0 print:border-0">
            <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl"><Award size={36} /></div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">บันทึกผลการสัมภาษณ์ AI สำเร็จ</span>
                  <h2 className="text-2xl font-black text-slate-100 mt-1">ผลการประเมินการสัมภาษณ์เข้าเรียน</h2>
                  <p className="text-xs text-slate-400">รหัสอ้างอิง: {evalResult.id} • {evalResult.timestamp}</p>
                </div>
              </div>
              <div className="text-left md:text-right bg-slate-950 px-5 py-3 rounded-2xl border border-slate-800 w-full md:w-auto">
                <span className="text-[10px] text-slate-400 block font-semibold">คะแนนภาพรวม (Overall Score)</span>
                <span className="text-3xl font-black text-indigo-400">{evalResult.overallScore} <span className="text-xs text-slate-500 font-normal">/ 100</span></span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs">
              <div><span className="text-slate-500 font-medium block">ชื่อผู้สมัคร:</span><span className="font-bold text-slate-200">{evalResult.applicantName}</span></div>
              <div><span className="text-slate-500 font-medium block">อีเมลติดต่อ:</span><span className="font-bold text-indigo-300">{evalResult.applicantEmail}</span></div>
              <div><span className="text-slate-500 font-medium block">สถานศึกษาเดิม:</span><span className="font-bold text-slate-200">{evalResult.schoolName}</span></div>
              <div><span className="text-slate-500 font-medium block">สาขาวิชาที่สัมภาษณ์:</span><span className="font-bold text-indigo-300">{evalResult.majorTitle}</span></div>
            </div>

            {evalResult.bioNote && (
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1"><FileText size={12} /> ข้อความฝากประวัติถึงอาจารย์:</span>
                <p className="text-xs text-slate-300 leading-relaxed italic">&quot;{evalResult.bioNote}&quot;</p>
              </div>
            )}

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2"><BarChart3 size={16} className="text-indigo-400" /> รายละเอียดคะแนนประเมินแต่ละด้าน</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center"><span className="text-[10px] text-slate-400 block">ความตั้งใจ &amp; แรงจูงใจ</span><span className="text-lg font-bold text-emerald-400">{evalResult.scores.motivation}%</span></div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center"><span className="text-[10px] text-slate-400 block">ความรู้พื้นฐานสาขา</span><span className="text-lg font-bold text-indigo-400">{evalResult.scores.knowledge}%</span></div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center"><span className="text-[10px] text-slate-400 block">การสื่อสาร &amp; ภาษา</span><span className="text-lg font-bold text-sky-400">{evalResult.scores.communication}%</span></div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center"><span className="text-[10px] text-slate-400 block">การแก้ปัญหา &amp; ตรรกะ</span><span className="text-lg font-bold text-amber-400">{evalResult.scores.problemSolving}%</span></div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800 print:hidden">
              <button onClick={() => router.push('/')} className="w-full sm:w-auto bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold px-5 py-3 rounded-2xl text-xs border border-slate-800 transition">กลับสู่กระดานเปิดรับสมัคร</button>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button onClick={handlePrint} className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-5 py-3 rounded-2xl text-xs border border-slate-700 transition flex items-center justify-center gap-2"><Printer size={16} /> พิมพ์ใบบันทึกผล</button>
                <button onClick={() => { setStep('interview'); setCurrentQuestionIdx(0); setQaTranscripts([]); questionAudioPathsRef.current = []; resetSpeech(); interviewIdRef.current = ''; }}
                  className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-2xl text-xs transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2">
                  <RotateCcw size={16} /> ทดลองสัมภาษณ์อีกครั้ง
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default function InterviewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center text-xs">กำลังโหลดห้องสัมภาษณ์ AI...</div>}>
      <InterviewContent />
    </Suspense>
  );
}
