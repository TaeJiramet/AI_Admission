export interface Major {
  id: string;
  title: string;
  faculty: string;
  degree: string;
  seats: number;
  minGpax: string;
  duration: string;
  tuitionFee: string;
  videoUrl: string;
  description: string;
  highlights: string[];
  qualifications: string[];
  careerPaths: string[];
  interviewQuestions: string[];
  tags: string[];
  status: 'open' | 'closing_soon' | 'quota_full';
}

export interface InterviewQA {
  questionText: string;
  answerText: string;
}

export interface ApplicationRecord {
  id: string;
  applicantName: string;
  applicantEmail: string; // อีเมลสำหรับติดต่อผู้สมัคร
  schoolName: string;
  bioNote: string; // ข้อความแนะนำตัว/ฝากประวัติถึงอาจารย์
  majorId: string;
  majorTitle: string;
  faculty: string;
  overallScore: number;
  scores: {
    motivation: number;
    knowledge: number;
    communication: number;
    problemSolving: number;
  };
  qaTranscripts: InterviewQA[]; // บันทึกการตอบคำถามของผู้สมัคร
  aiSummary: string;
  strengths: string[];
  recommendations: string[];
  teacherNotes?: string; // หมายเหตุเพิ่มเติมจากอาจารย์
  recordingId?: string;
  status: 'passed' | 'review' | 'failed';
  timestamp: string;
}

export interface UserRole {
  role: 'student' | 'faculty' | 'admin';
  name: string;
  email?: string;
  facultyName?: string;
}
