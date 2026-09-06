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
  studentId?: number;
  applicantName: string;
  applicantEmail: string;
  schoolName: string;
  bioNote: string;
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
  qaTranscripts: InterviewQA[];
  aiSummary: string;
  strengths: string[];
  recommendations: string[];
  teacherNotes?: string;
  recordingId?: string;
  recordingPath?: string;
  questionAudios?: string[];
  status: 'passed' | 'review' | 'failed';
  timestamp: string;
}

export interface UserRole {
  role: 'student' | 'teacher' | 'admin';
  name: string;
  email?: string;
  schoolName?: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'student' | 'teacher' | 'admin';
  school_name: string | null;
  title_prefix?: string | null;
}
