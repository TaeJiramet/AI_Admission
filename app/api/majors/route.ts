import { NextResponse } from 'next/server';
import { getAllMajors, getMajorById, insertMajor, updateMajor, deleteMajor, getDb } from '@/lib/db';
import { cookies } from 'next/headers';
import { findUserById } from '@/lib/db';

export async function GET() {
  try {
    const majors = getAllMajors();
    // Transform DB format to frontend format
    const formatted = majors.map(m => ({
      id: m.id,
      title: m.title,
      faculty: m.faculty,
      degree: m.degree,
      seats: m.seats,
      minGpax: m.min_gpax,
      duration: m.duration,
      tuitionFee: m.tuition_fee || '',
      videoUrl: m.video_url || '',
      description: m.description || '',
      highlights: m.highlights ? JSON.parse(m.highlights) : [],
      qualifications: m.qualifications ? JSON.parse(m.qualifications) : [],
      careerPaths: m.career_paths ? JSON.parse(m.career_paths) : [],
      interviewQuestions: JSON.parse(m.interview_questions),
      tags: m.tags ? JSON.parse(m.tags) : [],
      status: m.status as 'open' | 'closing_soon' | 'quota_full',
    }));
    return NextResponse.json({ majors: formatted });
  } catch (error) {
    console.error('Error fetching majors:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const decoded = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    const user = findUserById(decoded.id);
    if (!user || (user.role !== 'admin' && user.role !== 'teacher')) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดำเนินการ' }, { status: 403 });
    }

    const data = await request.json();
    insertMajor({
      id: data.id || `major-${Date.now()}`,
      title: data.title,
      faculty: data.faculty,
      degree: data.degree || '',
      seats: data.seats || 30,
      min_gpax: data.minGpax || '2.50',
      duration: data.duration || '4 ปี',
      tuition_fee: data.tuitionFee || null,
      video_url: data.videoUrl || null,
      description: data.description || null,
      highlights: JSON.stringify(data.highlights || []),
      qualifications: JSON.stringify(data.qualifications || []),
      career_paths: JSON.stringify(data.careerPaths || []),
      interview_questions: JSON.stringify(data.interviewQuestions || []),
      tags: JSON.stringify(data.tags || []),
      status: data.status || 'open',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error creating major:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const decoded = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    const user = findUserById(decoded.id);
    if (!user || (user.role !== 'admin' && user.role !== 'teacher')) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดำเนินการ' }, { status: 403 });
    }

    const data = await request.json();
    if (!data.id) {
      return NextResponse.json({ error: 'ต้องระบุ ID สาขา' }, { status: 400 });
    }

    updateMajor(data.id, {
      title: data.title,
      faculty: data.faculty,
      degree: data.degree,
      seats: data.seats,
      min_gpax: data.minGpax,
      duration: data.duration,
      tuition_fee: data.tuitionFee,
      video_url: data.videoUrl,
      description: data.description,
      highlights: JSON.stringify(data.highlights || []),
      qualifications: JSON.stringify(data.qualifications || []),
      career_paths: JSON.stringify(data.careerPaths || []),
      interview_questions: JSON.stringify(data.interviewQuestions || []),
      tags: JSON.stringify(data.tags || []),
      status: data.status,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating major:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const decoded = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    const user = findUserById(decoded.id);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดำเนินการ' }, { status: 403 });
    }

    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'ต้องระบุ ID สาขา' }, { status: 400 });
    }

    deleteMajor(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting major:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
