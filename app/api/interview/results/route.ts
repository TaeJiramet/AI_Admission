import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { findUserById, getAllInterviewResults, getInterviewResultsByStudent } from '@/lib/db';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const decoded = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    const user = findUserById(decoded.id);
    if (!user) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลผู้ใช้' }, { status: 401 });
    }

    let results;
    if (user.role === 'student') {
      results = getInterviewResultsByStudent(user.id);
    } else {
      // teacher and admin can see all results
      results = getAllInterviewResults();
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Error fetching results:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
