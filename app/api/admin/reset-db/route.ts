import { NextResponse } from 'next/server';
import { forceReseedMajors } from '@/lib/db';
import { cookies } from 'next/headers';
import { findUserById } from '@/lib/db';

/**
 * POST /api/admin/reset-db
 *
 * Drops all rows from the `majors` table and re-inserts the seed data
 * from MAJORS_DATA.  Requires an admin session cookie.
 *
 * This lets developers and admins re-seed without needing to manually
 * delete the SQLite file (which is often locked on Windows).
 */
export async function POST() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const decoded = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    const user = findUserById(decoded.id);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดำเนินการ (ต้องเป็น Admin)' }, { status: 403 });
    }

    const count = forceReseedMajors();

    return NextResponse.json({
      success: true,
      message: `รีเซ็ตและฉีดข้อมูลสาขาวิชา ${count} สาขาเรียบร้อย`,
      count,
    });
  } catch (error) {
    console.error('Error resetting database:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการรีเซ็ตฐานข้อมูล' }, { status: 500 });
  }
}
