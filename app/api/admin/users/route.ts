import { NextResponse } from 'next/server';
import { getAllUsers, findUserById } from '@/lib/db';
import { cookies } from 'next/headers';

/**
 * GET /api/admin/users
 * Returns all users (without password_hash). Requires admin session.
 */
export async function GET() {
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

    const users = getAllUsers();
    return NextResponse.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
