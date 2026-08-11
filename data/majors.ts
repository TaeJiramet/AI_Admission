import { Major } from '@/types';

export const MAJORS_DATA: Major[] = [
  {
    id: 'ai-computer-eng',
    title: 'วิศวกรรมคอมพิวเตอร์และปัญญาประดิษฐ์',
    faculty: 'คณะวิศวกรรมศาสตร์',
    degree: 'วศ.บ. (B.Eng.)',
    seats: 30,
    minGpax: '3.00',
    duration: '4 ปี',
    tuitionFee: '28,000 บาท / ภาคการศึกษา',
    videoUrl: 'https://www.youtube.com/embed/5qap5aO4i9A',
    description: 'หลักสูตรวิศวกรรมคอมพิวเตอร์ยุคใหม่ มุ่งเน้นการสร้างสถาปัตยกรรมระบบ AI, Deep Learning, Cloud Computing และโปรเซสซิ่งขนาดใหญ่ รองรับอุตสาหกรรมเทคโนโลยีระดับโลก',
    highlights: [
      'ห้องปฏิบัติการ High-Performance Supercomputing GPU H100 Cluster',
      'หลักสูตรได้รับการรับรองจากสภาวิศวกร',
      'ความร่วมมือฝึกงานกับบริษัทเทคโนโลยีชั้นนำทั้งในและต่างประเทศ',
      'เน้นการทำโปรเจกต์ซอฟต์แวร์และฮาร์ดแวร์จริงตั้งแต่ปี 2'
    ],
    qualifications: [
      'กำลังศึกษาหรือสำเร็จการศึกษามัธยมศึกษาตอนปลาย (สายวิทย์-คณิต หรือเทียบเท่า)',
      'เกรดเฉลี่ยสะสม (GPAX) ไม่ต่ำกว่า 3.00',
      'มีผลงานหรือความสนใจด้านการเขียนโปรแกรม เทคโนโลยี หรือคอมพิวเตอร์'
    ],
    careerPaths: [
      'AI / Machine Learning Engineer',
      'Full-Stack Software Engineer',
      'Cloud Architecture Engineer',
      'Data & Systems Architect'
    ],
    interviewQuestions: [
      'กรุณาแนะนำตัวเอง และเล่าถึงเหตุผลหรือจุดเริ่มต้นที่ทำให้คุณสนใจเรียนวิศวกรรมคอมพิวเตอร์และ AI?',
      'คุณเคยทำโปรเจกต์ เขียนโค้ด หรือทดลองใช้งานเทคโนโลยี AI ใดบ้าง และเมื่อเจอความผิดพลาด (Bug) คุณแก้ปัญหาอย่างไร?',
      'ในมุมมองของคุณ คุณคิดว่า AI จะเข้ามาเปลี่ยนแปลงสังคมหรืออุตสาหกรรมอย่างไรในอีก 5 ปีข้างหน้า?'
    ],
    tags: ['ยอดนิยม', 'AI & Machine Learning', 'High Salary', 'TCAS 1-2'],
    status: 'open'
  },
  {
    id: 'digital-ux-design',
    title: 'เทคโนโลยีดิจิทัลและการออกแบบ UI/UX',
    faculty: 'คณะเทคโนโลยีสารสนเทศและนิเทศศิลป์',
    degree: 'วท.บ. (B.Sc.)',
    seats: 45,
    minGpax: '2.75',
    duration: '4 ปี',
    tuitionFee: '25,000 บาท / ภาคการศึกษา',
    videoUrl: 'https://www.youtube.com/embed/LXb3EKWsInQ',
    description: 'หลอมรวมศิลปะ การออกแบบประสบการณ์ผู้ใช้ (UX/UI Design) และการพัฒนาเทคโนโลยีเว็บสตรีมมิ่ง/แอปพลิเคชัน เพื่อสร้างดิจิทัลโปรดักต์ระดับพรีเมียม',
    highlights: [
      'เรียนรู้กับ Lead UX Designer จาก Tech Unicorn บริษัทชั้นนำ',
      'Digital Design Studio พร้อมอุปกรณ์ Drawing Tablet และ VR Setup',
      'เน้นการสร้าง Portfolio ผลงานระดับมืออาชีพตลอดหลักสูตร',
      'การทดสอบ Usability Testing กับผู้ใช้งานจริง'
    ],
    qualifications: [
      'เปิดรับผู้สมัครทุกแผนการเรียน (วิทย์-คณิต, ศิลป์-คำนวณ, ศิลป์-ภาษา)',
      'เกรดเฉลี่ยสะสม (GPAX) ไม่ต่ำกว่า 2.75',
      'มีความคิดสร้างสรรค์ สนใจงานออกแบบ หรือประสบการณ์ดิจิทัล'
    ],
    careerPaths: [
      'UX/UI Designer & Product Designer',
      'Front-End Web Developer',
      'Digital Media Specialist',
      'Interactive Design Strategist'
    ],
    interviewQuestions: [
      'กรุณาแนะนำตัวเอง พร้อมเล่าถึงปรัชญาหรือแนวคิดในการออกแบบ (Design Philosophy) ของคุณ?',
      'ช่วยเล่าถึงผลงานการออกแบบ สื่อดิจิทัล หรือแอปพลิเคชันที่คุณภาคภูมิใจที่สุดให้ฟังหน่อย?',
      'หากผู้ใช้งานระบุว่าระบบที่คุณออกแบบใช้งานยากหรือสับสน คุณจะมีกระบวนการวิเคราะห์และแก้ไขดีไซน์อย่างไร?'
    ],
    tags: ['UX/UI Design', 'Creative Tech', 'ทุกสายเรียนสมัครได้', 'TCAS 1-2'],
    status: 'open'
  },
  {
    id: 'data-science-analytics',
    title: 'วิทยาการข้อมูลและการวิเคราะห์เชิงธุรกิจ',
    faculty: 'คณะวิทยาศาสตร์และสถิติประยุกต์',
    degree: 'วท.บ. (B.Sc.)',
    seats: 35,
    minGpax: '3.00',
    duration: '4 ปี',
    tuitionFee: '26,500 บาท / ภาคการศึกษา',
    videoUrl: 'https://www.youtube.com/embed/N-0fKxX0B4g',
    description: 'เรียนรู้กระบวนการเปลี่ยน Big Data เป็นกลยุทธ์ขับเคลื่อนธุรกิจ ครอบคลุมสถิติขั้นสูง Machine Learning, Data Visualization และ Business Intelligence',
    highlights: [
      'สิทธิ์ใช้งาน Cloud Infrastructure และ Data Warehouse ระดับสากลฟรี',
      'โจทย์จริงจากพาร์ทเนอร์ธุรกิจ ธนาคาร และองค์กรชั้นนำ',
      'ครอบคลุมทักษะ Python, SQL, Tableau และ PowerBI',
      'โอกาสรับทุนวิจัยและแข่งขัน Data Hackathon'
    ],
    qualifications: [
      'มัธยมศึกษาตอนปลาย แผนการเรียนวิทย์-คณิต หรือศิลป์-คำนวณ',
      'เกรดเฉลี่ยสะสม (GPAX) ไม่ต่ำกว่า 3.00',
      'มีทักษะพื้นฐานด้านคณิตศาสตร์ ตรรกศาสตร์ หรือสถิติ'
    ],
    careerPaths: [
      'Data Scientist',
      'Data Engineer / Analyst',
      'Business Intelligence Developer',
      'Quantitative Analyst'
    ],
    interviewQuestions: [
      'แนะนำตัวเอง และเหตุผลที่คุณสนใจก้าวเข้าสู่อาชีพ Data Scientist / Data Analyst?',
      'คุณเคยใช้เครื่องมือจัดการข้อมูล เช่น Python, Excel, SQL หรือสถิติในการแก้ปัญหาอย่างไรบ้าง?',
      'ยกตัวอย่างสถานการณ์จริงที่คุณเห็นว่าการนำข้อมูลมาตัดสินใจช่วยให้เกิดผลลัพธ์ที่ดีกว่าการใช้ความรู้สึก?'
    ],
    tags: ['Data Science', 'Business Intel', 'High Demand'],
    status: 'closing_soon'
  },
  {
    id: 'cyber-security-cloud',
    title: 'ความมั่นคงปลอดภัยไซเบอร์และคลาวด์',
    faculty: 'คณะเทคโนโลยีสารสนเทศ',
    degree: 'วท.บ. (B.Sc.)',
    seats: 25,
    minGpax: '2.80',
    duration: '4 ปี',
    tuitionFee: '29,000 บาท / ภาคการศึกษา',
    videoUrl: 'https://www.youtube.com/embed/inWWhr5tnEA',
    description: 'สร้างผู้เชี่ยวชาญการปกป้องระบบสารสนเทศ การทดสอบเจาะระบบอย่างมีจริยธรรม (Ethical Hacking), Digital Forensics และการบริหารคลาวด์ความเสี่ยงต่ำ',
    highlights: [
      'ฝึกปฏิบัติบนระบบจำลอง Cyber Range และ Security Operations Center (SOC)',
      'สนับสนุนค่าสอบใบประกาศนียบัตรสากล (CompTIA Security+, CEH, AWS)',
      'เรียนรู้แนวทางป้องกัน Ransomware, Zero-day Exploit และ DDOS Attack',
      'พาร์ทเนอร์ความร่วมมือกับสมาคมความมั่นคงปลอดภัยไซเบอร์'
    ],
    qualifications: [
      'มัธยมศึกษาตอนปลาย ทุกสายการเรียนที่มีความสนใจด้านเทคโนโลยีเครือข่าย',
      'เกรดเฉลี่ยสะสม (GPAX) ไม่ต่ำกว่า 2.80',
      'มีตรรกะการแก้ปัญหาดีเยี่ยม ซื่อสัตย์ และมีจริยธรรมไซเบอร์'
    ],
    careerPaths: [
      'Cybersecurity Analyst / Specialist',
      'Ethical Hacker / Penetration Tester',
      'Cloud Security Engineer',
      'SOC Operations Analyst'
    ],
    interviewQuestions: [
      'กรุณาแนะนำตัวเอง และอธิบายว่าทำไมสายงาน Cyber Security ถึงมีความสำคัญอย่างยิ่งในปัจจุบัน?',
      'หากองค์กรที่คุณทำงานอยู่ถูกโจมตีด้วย Ransomware คุณจะจัดลำดับขั้นตอนการรับมือและป้องกันอย่างไร?',
      'คุณมีวิธีติดตามข่าวสารภัยคุกคามไซเบอร์ใหม่ๆ และฝึกฝนทักษะความปลอดภัยของตนเองอย่างไร?'
    ],
    tags: ['Cyber Security', 'Cloud Technology', 'Certification Supported'],
    status: 'open'
  },
  {
    id: 'robotics-automation',
    title: 'นวัตกรรมหุ่นยนต์และระบบอัตโนมัติ',
    faculty: 'คณะวิศวกรรมศาสตร์',
    degree: 'วศ.บ. (B.Eng.)',
    seats: 20,
    minGpax: '3.20',
    duration: '4 ปี',
    tuitionFee: '32,000 บาท / ภาคการศึกษา',
    videoUrl: 'https://www.youtube.com/embed/78-1MlkYmfc',
    description: 'บูรณาการหุ่นยนต์ ระบบกลคณิต (Mechatronics), เซนเซอร์ IoT, ระบบแขนกลอุตสาหกรรม และการควบคุมอัตโนมัติด้วย AI สมองกล',
    highlights: [
      'Robot Arena สำหรับประดิษฐ์และทดสอบหุ่นยนต์แข่งขันระดับนานาชาติ',
      'เรียนรู้การเขียนโปรแกรมควบคุม ROS (Robot Operating System), PLC และ Microcontroller',
      'ความร่วมมือกับนิคมอุตสาหกรรม Smart Factory',
      'อาจารย์ผู้เชี่ยวชาญจากสถาบันหุ่นยนต์ระดับโลก'
    ],
    qualifications: [
      'มัธยมศึกษาตอนปลาย แผนการเรียนวิทย์-คณิต',
      'เกรดเฉลี่ยสะสม (GPAX) ไม่ต่ำกว่า 3.20',
      'มีความชื่นชอบด้านฮาร์ดแวร์ กลไก หรือหุ่นยนต์'
    ],
    careerPaths: [
      'Robotics Engineer',
      'Automation System Engineer',
      'Embedded System Developer',
      'IoT Systems Architect'
    ],
    interviewQuestions: [
      'แนะนำตัวเอง และเล่าถึงสิ่งประดิษฐ์หรืออุปกรณ์หุ่นยนต์ที่สร้างแรงบันดาลใจให้คุณอยากเรียนสาขานี้?',
      'เล่าถึงประสบการณ์การทดลองใช้ไมโครคอนโทรลเลอร์ (เช่น Arduino, ESP32, Raspberry Pi) หรือโครงงานวิทย์ที่เคยทำ?',
      'คุณคิดว่าหุ่นยนต์หรือระบบอัตโนมัติจะสามารถช่วยแก้ปัญหาสำคัญอะไรให้แก่ประเทศไทยได้บ้าง?'
    ],
    tags: ['Robotics', 'Mechatronics', 'วิทย์-คณิต'],
    status: 'open'
  },
  {
    id: 'digital-business-ent',
    title: 'นวัตกรรมธุรกิจดิจิทัลและการเป็นผู้ประกอบการ',
    faculty: 'คณะบริหารธุรกิจและนวัตกรรม',
    degree: 'บธ.บ. (B.B.A.)',
    seats: 50,
    minGpax: '2.50',
    duration: '4 ปี',
    tuitionFee: '24,000 บาท / ภาคการศึกษา',
    videoUrl: 'https://www.youtube.com/embed/8v_gWwOey80',
    description: 'ปั้นผู้ประกอบการรุ่นใหม่ Tech Startup Founders และผู้บริหารนวัตกรรม ด้วย E-Commerce, Digital Marketing, FinTech และเครื่องมือ AI สำหรับธุรกิจ',
    highlights: [
      'ศูนย์ Seed Fund สนับสนุนเงินตั้งต้นทำ Startup สูงสุด 100,000 บาท/กลุ่ม',
      'เรียนรู้จาก Founder ตัวจริงที่ประสบความสำเร็จในวงการธุรกิจดิจิทัล',
      'ฝึกปฏิบัติการยิงแอด, SEO, Affiliate Marketing และการวิเคราะห์ตลาด',
      'โอกาส Pitching งานระดับประเทศ'
    ],
    qualifications: [
      'เปิดรับผู้สมัครทุกแผนการเรียน',
      'เกรดเฉลี่ยสะสม (GPAX) ไม่ต่ำกว่า 2.50',
      'มีความสนใจในการทำธุรกิจ มีความคิดสร้างสรรค์ และกล้าคิดกล้าทำ'
    ],
    careerPaths: [
      'Startup Founder / Entrepreneur',
      'Digital Marketing Manager',
      'E-Commerce Specialist',
      'Business Development Lead'
    ],
    interviewQuestions: [
      'แนะนำตนเอง พร้อมเล่าถึงความฝันหรือไอเดียธุรกิจที่คุณอยากสร้างขึ้นในอนาคต?',
      'หากคุณมีเงินลงทุนเริ่มต้น 10,000 บาทในการทำธุรกิจออนไลน์ คุณจะเลือกขายอะไร และใช้กลยุทธ์การตลาดแบบใด?',
      'ยกตัวอย่างแบรนด์หรือธุรกิจดิจิทัลที่คุณชื่นชอบ พร้อมอธิบายว่าอะไรทำให้แบรนด์นั้นประสบความสำเร็จ?'
    ],
    tags: ['Startup Founder', 'E-Commerce', 'เปิดรับทุกสายเรียน'],
    status: 'open'
  }
];
