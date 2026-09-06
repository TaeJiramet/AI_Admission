import { NextResponse } from 'next/server';
import { deleteUser, findUserById } from '@/lib/db';
import { cookies } from 'next/headers';

/**
 * DELETE /api/admin/users/[id]
 * Deletes a user and their related interview results. Requires admin session.
 * Prevents deleting the last admin account.
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const decoded = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    const currentUser = findUserById(decoded.id);
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดำเนินการ' }, { status: 403 });
    }

    const { id } = await params;
    const targetId = parseInt(id, 10);
    if (isNaN(targetId)) {
      return NextResponse.json({ error: 'รหัสสมาชิกไม่ถูกต้อง' }, { status: 400 });
    }

    // Prevent deleting yourself
    if (targetId === currentUser.id) {
      return NextResponse.json({ error: 'ไม่สามารถลบบัญชีตัวเองได้' }, { status: 400 });
    }

    const targetUser = findUserById(targetId);
    if (!targetUser) {
      return NextResponse.json({ error: 'ไม่พบสมาชิกที่ต้องการลบ' }, { status: 404 });
    }

    // Prevent deleting the last admin
    if (targetUser.role === 'admin') {
      const { getAllUsers } = await import('@/lib/db');
      const allUsers = getAllUsers();
      const adminCount = allUsers.filter(u => u.role === 'admin').length;
      if (adminCount <= 1) {
        return NextResponse.json({ error: 'ไม่สามารถลบผู้ดูแลระบบคนสุดท้ายได้' }, { status: 400 });
      }
    }

    const deleted = deleteUser(targetId);
    if (!deleted) {
      return NextResponse.json({ error: 'ไม่พบสมาชิกที่ต้องการลบ' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `ลบสมาชิก "${targetUser.name}" สำเร็จ`,
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการลบสมาชิก' }, { status: 500 });
  }
}
