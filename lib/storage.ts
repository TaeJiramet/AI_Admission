import { Major, ApplicationRecord } from '@/types';
import { MAJORS_DATA } from '@/data/majors';

// Server-side functions to fetch from SQLite API
export async function fetchMajorsFromAPI(): Promise<Major[]> {
  try {
    const res = await fetch('/api/majors');
    const data = await res.json();
    return data.majors || [];
  } catch {
    return MAJORS_DATA;
  }
}

export async function fetchApplicationsFromAPI(): Promise<ApplicationRecord[]> {
  try {
    const res = await fetch('/api/interview/results');
    const data = await res.json();
    if (!data.results) return [];
    return data.results.map((r: Record<string, unknown>) => ({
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
  } catch {
    return [];
  }
}

const STORAGE_KEYS = {
  MAJORS: 'tcas_ai_majors_v1',
  APPLICATIONS: 'tcas_ai_applications_v1',
  USER_SESSION: 'tcas_ai_session_v1',
};

// Initial Mock Applications for Faculty/Admin demo
const INITIAL_APPLICATIONS: ApplicationRecord[] = [
  {
    id: 'TCAS-AI-892104',
    applicantName: 'นายณัฐภัทร วงศ์สวัสดิ์',
    applicantEmail: 'nattapat.w@gmail.com',
    schoolName: 'โรงเรียนเตรียมอุดมศึกษา',
    bioNote: 'สวัสดีครับอาจารย์ ผมเป็นผู้พัฒนาแอปพลิเคชันช่วยเหลือคนหูหนวก ได้รางวัลรองชนะเลิศอันดับ 1 การแข่งขันโปรแกรมมิ่งระดับชาติ สนใจเข้าศึกษาต่อด้าน AI เพื่อนำเทคโนโลยีไปพัฒนาคุณภาพชีวิตผู้คนครับ',
    majorId: 'ai-computer-eng',
    majorTitle: 'วิศวกรรมคอมพิวเตอร์และปัญญาประดิษฐ์',
    faculty: 'คณะวิศวกรรมศาสตร์',
    overallScore: 92,
    scores: {
      motivation: 96,
      knowledge: 94,
      communication: 90,
      problemSolving: 88,
    },
    qaTranscripts: [
      {
        questionText: 'กรุณาแนะนำตัวเอง และเล่าถึงเหตุผลหรือจุดเริ่มต้นที่ทำให้คุณสนใจเรียนวิศวกรรมคอมพิวเตอร์และ AI?',
        answerText: 'สวัสดีครับ ผมณัฐภัทร เริ่มสนใจคอมพิวเตอร์ตั้งแต่ตอน ม.4 ได้ลองฝึกเขียน Python ทำระบบจำแนกวัตถุวัตถุจากกล้องเว็บแคม ผมมองว่า AI เป็นเครื่องมือที่มีพลังสูงมากในการช่วยแก้ปัญหาสังคมครับ'
      },
      {
        questionText: 'คุณเคยทำโปรเจกต์ เขียนโค้ด หรือทดลองใช้งานเทคโนโลยี AI ใดบ้าง และเมื่อเจอความผิดพลาด (Bug) คุณแก้ปัญหาอย่างไร?',
        answerText: 'ผมเคยทำแอปแปลภาษามือเป็นข้อความด้วย MediaPipe และ YOLOv8 ตอนเจอปัญหา Overfitting ผมแก้ปัญหาด้วยการเพิ่ม Data Augmentation และปรับปรุง Hyperparameter ครับ'
      },
      {
        questionText: 'ในมุมมองของคุณ คุณคิดว่า AI จะเข้ามาเปลี่ยนแปลงสังคมหรืออุตสาหกรรมอย่างไรในอีก 5 ปีข้างหน้า?',
        answerText: 'ผมคิดว่า AI จะกลายเป็น Co-pilot ในทุกสาขาอาชีพ ไม่ว่าจะเป็นการแพทย์ วิศวกรรม หรือการศึกษา มนุษย์จะย้ายไปเน้นความคิดสร้างสรรค์และการตัดสินใจระดับกลยุทธ์มากขึ้นครับ'
      }
    ],
    aiSummary: 'ผู้สมัครมีความรู้พื้นฐานทางเทคนิค AI สูงมาก มีผลงานการปฏิบัติจริงชัดเจน สื่อสารได้ตรงประเด็นและมีความพร้อมสูงยิ่งในการเข้าศึกษา',
    strengths: [
      'ประสบการณ์ตรงในการพัฒนาโปรเจกต์ Computer Vision',
      'มีเป้าหมายและเจตจำนงในการใช้นวัตกรรมเพื่อสังคม',
      'ความเข้าใจในหลักการของ Machine Learning ลึกซึ้งเกินระดับมัธยม'
    ],
    recommendations: [
      'สนับสนุนให้เข้าร่วมกลุ่มวิจัย AI Lab ของคณะตั้งแต่ปี 1',
      'ต่อยอดผลงานเดิมเพื่อตีพิมพ์หรือเข้าแข่งขันระดับอุตสาหกรรม'
    ],
    teacherNotes: 'ผู้สมัครมีศักยภาพสูงมาก สมควรได้รับทุนการศึกษาแรกเข้า',
    status: 'passed',
    timestamp: '11 สิงหาคม 2569, 10:30 น.'
  },
  {
    id: 'TCAS-AI-654219',
    applicantName: 'นางสาวกานต์ดา ชัยเจริญ',
    applicantEmail: 'karnda.c@outlook.com',
    schoolName: 'โรงเรียนสวนกุหลาบวิทยาลัย',
    bioNote: 'หนูชื่นชอบการออกแบบ UX/UI มีประสบการณ์ทำ Wireframe ให้กับร้านค้าในชุมชนผ่าน Figma ฝากอาจารย์ช่วยพิจารณาผลงานใน Portfolio ด้วยนะคะ',
    majorId: 'digital-ux-design',
    majorTitle: 'เทคโนโลยีดิจิทัลและการออกแบบ UI/UX',
    faculty: 'คณะเทคโนโลยีสารสนเทศและนิเทศศิลป์',
    overallScore: 86,
    scores: {
      motivation: 90,
      knowledge: 84,
      communication: 88,
      problemSolving: 82,
    },
    qaTranscripts: [
      {
        questionText: 'กรุณาแนะนำตัวเอง พร้อมเล่าถึงปรัชญาหรือแนวคิดในการออกแบบ (Design Philosophy) ของคุณ?',
        answerText: 'สวัสดีค่ะ หนูชื่อกานต์ดา ปรัชญาการออกแบบของหนูคือ User-Centric Design ดีไซน์ที่ดีต้องไม่ใช่แค่สวยงาม แต่ต้องแก้ปัญหาและอำนวยความสะดวกให้ผู้ใช้งานได้อย่างเป็นธรรมชาติที่สุดค่ะ'
      },
      {
        questionText: 'ช่วยเล่าถึงผลงานการออกแบบ สื่อดิจิทัล หรือแอปพลิเคชันที่คุณภาคภูมิใจที่สุดให้ฟังหน่อย?',
        answerText: 'หนูออกแบบแอปจองคิวร้านอาหารในท้องถิ่นค่ะ มีการทำ User Research สัมภาษณ์ผู้ใช้งานจริง และออกแบบดีไซน์ซิสเต็มจนสามารถนำไปพัฒนาเป็นเว็บแอปได้จริงค่ะ'
      },
      {
        questionText: 'หากผู้ใช้งานระบุว่าระบบที่คุณออกแบบใช้งานยากหรือสับสน คุณจะมีกระบวนการวิเคราะห์และแก้ไขดีไซน์อย่างไร?',
        answerText: 'หนูจะจัดทำ Usability Testing สังเกตพฤติกรรมจุดที่ผู้ใช้เกิด Friction หรือหยุดชะงัก นำ Feedback มาทำ Heatmap และออกแบบ Iteration ใหม่เพื่อทดสอบซ้ำค่ะ'
      }
    ],
    aiSummary: 'ผู้สมัครเข้าใจกระบวนการ UX Research และการทำ Usability Testing เป็นอย่างดี มีความตั้งใจสูงและมีแฟ้มสะสมผลงานตรงสาย',
    strengths: [
      'เข้าใจกระบวนการออกแบบประสบการณ์ผู้ใช้ (User Experience) อย่างเป็นระบบ',
      'สื่อสารความคิดในการออกแบบได้ชัดเจน อ่อนน้อมถ่อมตน'
    ],
    recommendations: [
      'เสริมทักษะการเขียนโค้ด Front-end (HTML/CSS/React) เพื่อเติมเต็มสาย Product Design'
    ],
    status: 'passed',
    timestamp: '11 สิงหาคม 2569, 13:15 น.'
  }
];

const isClient = typeof window !== 'undefined';

export const getMajorsFromStorage = (): Major[] => {
  if (!isClient) return MAJORS_DATA;
  const saved = localStorage.getItem(STORAGE_KEYS.MAJORS);
  if (!saved) {
    localStorage.setItem(STORAGE_KEYS.MAJORS, JSON.stringify(MAJORS_DATA));
    return MAJORS_DATA;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return MAJORS_DATA;
  }
};

export const saveMajorsToStorage = (majors: Major[]) => {
  if (!isClient) return;
  localStorage.setItem(STORAGE_KEYS.MAJORS, JSON.stringify(majors));
};

export const updateMajorQuestions = (majorId: string, questions: string[]) => {
  const majors = getMajorsFromStorage();
  const index = majors.findIndex((m) => m.id === majorId);
  if (index !== -1) {
    majors[index].interviewQuestions = questions;
    saveMajorsToStorage(majors);
  }
};

export const getApplicationsFromStorage = (): ApplicationRecord[] => {
  if (!isClient) return INITIAL_APPLICATIONS;
  const saved = localStorage.getItem(STORAGE_KEYS.APPLICATIONS);
  if (!saved) {
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(INITIAL_APPLICATIONS));
    return INITIAL_APPLICATIONS;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return INITIAL_APPLICATIONS;
  }
};

export const saveApplicationToStorage = (newApp: ApplicationRecord) => {
  if (!isClient) return;
  const apps = getApplicationsFromStorage();
  const updated = [newApp, ...apps];
  localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(updated));
};

export const updateApplicationStatusInStorage = (
  id: string, 
  status: 'passed' | 'review' | 'failed', 
  teacherNotes?: string
) => {
  if (!isClient) return;
  const apps = getApplicationsFromStorage();
  const index = apps.findIndex((a) => a.id === id);
  if (index !== -1) {
    apps[index].status = status;
    if (teacherNotes !== undefined) {
      apps[index].teacherNotes = teacherNotes;
    }
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));
  }
};
