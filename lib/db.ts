import Database from 'better-sqlite3';
import path from 'path';
import { MAJORS_DATA } from '@/data/majors';

const DB_PATH = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'data', 'tcas.db');

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;

  // Ensure the data directory exists
  const fs = require('fs');
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  _db = new Database(DB_PATH);
  _db.pragma('busy_timeout = 5000');
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');

  initSchema(_db);
  seedDefaults(_db);

  // Ensure critical data exists (only inserts missing rows, never deletes)
  ensureDataSeeded(_db);

  return _db;
}

function initSchema(db: Database.Database) {
  // ── Users table ──
  // ALWAYS create with IF NOT EXISTS — safe for fresh AND existing databases
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'teacher', 'admin')),
      school_name TEXT,
      title_prefix TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // ── Migration: safely add missing columns to users table ──
  // These ALTER TABLE statements are no-ops if the column already exists
  const userColumns = db.prepare("PRAGMA table_info(users)").all() as { name: string }[];
  const userColNames = userColumns.map(c => c.name);

  if (!userColNames.includes('password_hash')) {
    // Very old schema: column was called 'password' — add password_hash alongside it
    // We do NOT drop/recreate the table. We just add the new column.
    // Existing data in 'password' column is preserved.
    db.exec('ALTER TABLE users ADD COLUMN password_hash TEXT');
  }
  if (!userColNames.includes('school_name')) {
    db.exec('ALTER TABLE users ADD COLUMN school_name TEXT');
  }
  if (!userColNames.includes('title_prefix')) {
    db.exec('ALTER TABLE users ADD COLUMN title_prefix TEXT');
  }

  // ── Interview results table ──
  db.exec(`
    CREATE TABLE IF NOT EXISTS interview_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      major_id TEXT NOT NULL,
      overall_score REAL NOT NULL,
      motivation_score REAL DEFAULT 0,
      knowledge_score REAL DEFAULT 0,
      communication_score REAL DEFAULT 0,
      problem_solving_score REAL DEFAULT 0,
      ai_summary TEXT,
      strengths TEXT,
      recommendations TEXT,
      qa_transcripts TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'review' CHECK(status IN ('passed', 'review', 'failed')),
      teacher_notes TEXT,
      bio_note TEXT,
      school_name TEXT,
      recording_path TEXT,
      question_audios TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES users(id)
    );
  `);

  // ── Migration: safely add missing columns to interview_results ──
  const interviewColumns = db.prepare("PRAGMA table_info(interview_results)").all() as { name: string }[];
  const interviewColNames = interviewColumns.map(c => c.name);

  if (!interviewColNames.includes('recording_path')) {
    db.exec('ALTER TABLE interview_results ADD COLUMN recording_path TEXT');
  }
  if (!interviewColNames.includes('question_audios')) {
    db.exec('ALTER TABLE interview_results ADD COLUMN question_audios TEXT');
  }
  if (!interviewColNames.includes('bio_note')) {
    db.exec('ALTER TABLE interview_results ADD COLUMN bio_note TEXT');
  }
  if (!interviewColNames.includes('school_name')) {
    db.exec('ALTER TABLE interview_results ADD COLUMN school_name TEXT');
  }

  // ── Majors table ──
  db.exec(`
    CREATE TABLE IF NOT EXISTS majors (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      faculty TEXT NOT NULL,
      degree TEXT NOT NULL,
      seats INTEGER NOT NULL DEFAULT 30,
      min_gpax TEXT NOT NULL DEFAULT '2.50',
      duration TEXT NOT NULL DEFAULT '4 ปี',
      tuition_fee TEXT,
      video_url TEXT,
      description TEXT,
      highlights TEXT,
      qualifications TEXT,
      career_paths TEXT,
      interview_questions TEXT NOT NULL,
      tags TEXT,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'closing_soon', 'quota_full'))
    );
  `);

  // ── Indexes ──
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_interview_results_student ON interview_results(student_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_interview_results_major ON interview_results(major_id)');
}

function seedDefaults(db: Database.Database) {
  // Seed majors if table is empty — uses INSERT OR IGNORE (safe)
  const count = db.prepare('SELECT COUNT(*) as cnt FROM majors').get() as { cnt: number };
  if (count.cnt === 0) {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO majors (id, title, faculty, degree, seats, min_gpax, duration, tuition_fee, video_url, description, highlights, qualifications, career_paths, interview_questions, tags, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((majors: typeof MAJORS_DATA) => {
      for (const m of majors) {
        insert.run(
          m.id,
          m.title,
          m.faculty,
          m.degree,
          m.seats,
          m.minGpax,
          m.duration,
          m.tuitionFee,
          m.videoUrl,
          m.description,
          JSON.stringify(m.highlights),
          JSON.stringify(m.qualifications),
          JSON.stringify(m.careerPaths),
          JSON.stringify(m.interviewQuestions),
          JSON.stringify(m.tags),
          m.status
        );
      }
    });
    insertMany(MAJORS_DATA);
  }

  // Seed default teacher and admin accounts — uses INSERT OR IGNORE (safe)
  const bcrypt = require('bcryptjs');
  const hash = bcrypt.hashSync('123456', 10);
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (email, name, password_hash, role)
    VALUES (?, ?, ?, ?)
  `);
  insertUser.run('teacher@tcas.ac.th', 'อาจารย์ผู้ตรวจ', hash, 'teacher');
  insertUser.run('admin@tcas.ac.th', 'ผู้ดูแลระบบ', hash, 'admin');
}

// Ensures critical data exists. Only inserts missing rows — never deletes or overwrites.
function ensureDataSeeded(db: Database.Database) {
  // Re-seed majors if table is empty (recovery from data loss)
  const majorCount = db.prepare('SELECT COUNT(*) as cnt FROM majors').get() as { cnt: number };
  if (majorCount.cnt === 0 && MAJORS_DATA.length > 0) {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO majors (id, title, faculty, degree, seats, min_gpax, duration, tuition_fee, video_url, description, highlights, qualifications, career_paths, interview_questions, tags, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertMany = db.transaction((majors: typeof MAJORS_DATA) => {
      for (const m of majors) {
        insert.run(
          m.id, m.title, m.faculty, m.degree, m.seats, m.minGpax,
          m.duration, m.tuitionFee, m.videoUrl, m.description,
          JSON.stringify(m.highlights), JSON.stringify(m.qualifications),
          JSON.stringify(m.careerPaths), JSON.stringify(m.interviewQuestions),
          JSON.stringify(m.tags), m.status
        );
      }
    });
    insertMany(MAJORS_DATA);
  }

  // Re-seed default accounts if missing
  const bcrypt = require('bcryptjs');
  const hash = bcrypt.hashSync('123456', 10);
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (email, name, password_hash, role)
    VALUES (?, ?, ?, ?)
  `);
  insertUser.run('teacher@tcas.ac.th', 'อาจารย์ผู้ตรวจ', hash, 'teacher');
  insertUser.run('admin@tcas.ac.th', 'ผู้ดูแลระบบ', hash, 'admin');
}

// Force re-seed all majors: clears the table and re-inserts from MAJORS_DATA.
// Returns the number of majors inserted.
export function forceReseedMajors(): number {
  const db = getDb();
  db.exec('DELETE FROM majors');
  const insert = db.prepare(`
    INSERT OR IGNORE INTO majors (id, title, faculty, degree, seats, min_gpax, duration, tuition_fee, video_url, description, highlights, qualifications, career_paths, interview_questions, tags, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMany = db.transaction((majors: typeof MAJORS_DATA) => {
    for (const m of majors) {
      insert.run(
        m.id, m.title, m.faculty, m.degree, m.seats, m.minGpax,
        m.duration, m.tuitionFee, m.videoUrl, m.description,
        JSON.stringify(m.highlights), JSON.stringify(m.qualifications),
        JSON.stringify(m.careerPaths), JSON.stringify(m.interviewQuestions),
        JSON.stringify(m.tags), m.status
      );
    }
  });
  insertMany(MAJORS_DATA);
  return MAJORS_DATA.length;
}

// ─── User Queries ───

export interface DBUser {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  role: 'student' | 'teacher' | 'admin';
  school_name: string | null;
  title_prefix: string | null;
  created_at: string;
}

export function findUserByEmail(email: string): DBUser | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) as DBUser | undefined;
}

export function findUserById(id: number): DBUser | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as DBUser | undefined;
}

export function createUser(email: string, name: string, passwordHash: string, role: 'student' | 'teacher' | 'admin', schoolName?: string, titlePrefix?: string): DBUser {
  const db = getDb();
  const result = db.prepare(
    'INSERT INTO users (email, name, password_hash, role, school_name, title_prefix) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(email, name, passwordHash, role, schoolName || null, titlePrefix || null);
  
  return db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as DBUser;
}

export function getAllUsers(): Omit<DBUser, 'password_hash'>[] {
  const db = getDb();
  return db.prepare('SELECT id, email, name, role, school_name, title_prefix, created_at FROM users ORDER BY id').all() as Omit<DBUser, 'password_hash'>[];
}

export function deleteUser(id: number): boolean {
  const db = getDb();
  // First delete related interview results (cascade)
  db.prepare('DELETE FROM interview_results WHERE student_id = ?').run(id);
  // Then delete the user
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
  return result.changes > 0;
}

// ─── Interview Result Queries ───

export interface DBInterviewResult {
  id: number;
  student_id: number;
  major_id: string;
  overall_score: number;
  motivation_score: number;
  knowledge_score: number;
  communication_score: number;
  problem_solving_score: number;
  ai_summary: string | null;
  strengths: string | null;
  recommendations: string | null;
  qa_transcripts: string;
  status: string;
  teacher_notes: string | null;
  bio_note: string | null;
  school_name: string | null;
  recording_path: string | null;
  question_audios: string | null;
  created_at: string;
}

export interface DBInterviewResultWithStudent extends DBInterviewResult {
  student_name: string;
  student_email: string;
  student_school: string | null;
  major_title: string;
  major_faculty: string;
}

export function saveInterviewResult(data: {
  student_id: number;
  major_id: string;
  overall_score: number;
  motivation_score: number;
  knowledge_score: number;
  communication_score: number;
  problem_solving_score: number;
  ai_summary: string;
  strengths: string[];
  recommendations: string[];
  qa_transcripts: Array<{ questionText: string; answerText: string }>;
  status?: string;
  bio_note?: string | null;
  school_name?: string | null;
  recording_path?: string | null;
  question_audios?: string[] | null;
}): DBInterviewResult {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO interview_results (student_id, major_id, overall_score, motivation_score, knowledge_score, communication_score, problem_solving_score, ai_summary, strengths, recommendations, qa_transcripts, status, bio_note, school_name, recording_path, question_audios)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.student_id,
    data.major_id,
    data.overall_score,
    data.motivation_score,
    data.knowledge_score,
    data.communication_score,
    data.problem_solving_score,
    data.ai_summary,
    JSON.stringify(data.strengths),
    JSON.stringify(data.recommendations),
    JSON.stringify(data.qa_transcripts),
    data.status || 'review',
    data.bio_note || null,
    data.school_name || null,
    data.recording_path || null,
    data.question_audios ? JSON.stringify(data.question_audios) : null
  );

  return db.prepare('SELECT * FROM interview_results WHERE id = ?').get(result.lastInsertRowid) as DBInterviewResult;
}

export function getAllInterviewResults(): DBInterviewResultWithStudent[] {
  const db = getDb();
  return db.prepare(`
    SELECT 
      ir.id, ir.student_id, ir.major_id, ir.overall_score,
      ir.motivation_score, ir.knowledge_score, ir.communication_score, ir.problem_solving_score,
      ir.ai_summary, ir.strengths, ir.recommendations, ir.qa_transcripts,
      ir.status, ir.teacher_notes, ir.bio_note, ir.school_name, ir.recording_path, ir.question_audios, ir.created_at,
      u.name as student_name,
      u.email as student_email,
      COALESCE(ir.school_name, u.school_name) as student_school,
      m.title as major_title,
      m.faculty as major_faculty
    FROM interview_results ir
    JOIN users u ON ir.student_id = u.id
    JOIN majors m ON ir.major_id = m.id
    ORDER BY ir.created_at DESC
  `).all() as DBInterviewResultWithStudent[];
}

export function getInterviewResultsByStudent(studentId: number): DBInterviewResultWithStudent[] {
  const db = getDb();
  return db.prepare(`
    SELECT 
      ir.id, ir.student_id, ir.major_id, ir.overall_score,
      ir.motivation_score, ir.knowledge_score, ir.communication_score, ir.problem_solving_score,
      ir.ai_summary, ir.strengths, ir.recommendations, ir.qa_transcripts,
      ir.status, ir.teacher_notes, ir.bio_note, ir.school_name, ir.recording_path, ir.question_audios, ir.created_at,
      u.name as student_name,
      u.email as student_email,
      COALESCE(ir.school_name, u.school_name) as student_school,
      m.title as major_title,
      m.faculty as major_faculty
    FROM interview_results ir
    JOIN users u ON ir.student_id = u.id
    JOIN majors m ON ir.major_id = m.id
    WHERE ir.student_id = ?
    ORDER BY ir.created_at DESC
  `).all(studentId) as DBInterviewResultWithStudent[];
}

export function updateInterviewResultStatus(id: number, status: string, teacherNotes?: string) {
  const db = getDb();
  if (teacherNotes !== undefined) {
    db.prepare('UPDATE interview_results SET status = ?, teacher_notes = ? WHERE id = ?').run(status, teacherNotes, id);
  } else {
    db.prepare('UPDATE interview_results SET status = ? WHERE id = ?').run(status, id);
  }
}



// ─── Major Queries ───

export interface DBMajor {
  id: string;
  title: string;
  faculty: string;
  degree: string;
  seats: number;
  min_gpax: string;
  duration: string;
  tuition_fee: string | null;
  video_url: string | null;
  description: string | null;
  highlights: string | null;
  qualifications: string | null;
  career_paths: string | null;
  interview_questions: string;
  tags: string | null;
  status: string;
}

export function getAllMajors(): DBMajor[] {
  const db = getDb();
  return db.prepare('SELECT * FROM majors ORDER BY title').all() as DBMajor[];
}

export function getMajorById(id: string): DBMajor | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM majors WHERE id = ?').get(id) as DBMajor | undefined;
}

export function updateMajor(id: string, data: Partial<DBMajor>) {
  const db = getDb();
  const fields: string[] = [];
  const values: unknown[] = [];

  for (const [key, value] of Object.entries(data)) {
    if (key === 'id') continue;
    fields.push(`${key} = ?`);
    values.push(typeof value === 'object' ? JSON.stringify(value) : value);
  }
  values.push(id);

  if (fields.length > 0) {
    db.prepare(`UPDATE majors SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteMajor(id: string) {
  const db = getDb();
  db.prepare('DELETE FROM majors WHERE id = ?').run(id);
}

export function insertMajor(data: DBMajor) {
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO majors (id, title, faculty, degree, seats, min_gpax, duration, tuition_fee, video_url, description, highlights, qualifications, career_paths, interview_questions, tags, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.id, data.title, data.faculty, data.degree, data.seats,
    data.min_gpax, data.duration, data.tuition_fee, data.video_url,
    data.description, data.highlights, data.qualifications, data.career_paths,
    data.interview_questions, data.tags, data.status
  );
}
