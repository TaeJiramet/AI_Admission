import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { findUserById, updateInterviewResultStatus, getDb } from '@/lib/db';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const decoded = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    const user = findUserById(decoded.id);
    if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดำเนินการ' }, { status: 403 });
    }

    const { id } = await params;
    const { status, teacherNotes } = await request.json();

    if (!status || !['passed', 'review', 'failed'].includes(status)) {
      return NextResponse.json({ error: 'สถานะไม่ถูกต้อง' }, { status: 400 });
    }

    updateInterviewResultStatus(parseInt(id), status, teacherNotes);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating result:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
