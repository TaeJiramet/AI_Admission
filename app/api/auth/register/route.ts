import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { findUserByEmail, createUser } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { email, name, password, schoolName, titlePrefix } = await request.json();

    if (!email || !name || !password || !titlePrefix) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' }, { status: 400 });
    }

    // Validate titlePrefix
    const validPrefixes = ['นาย', 'นาง', 'นางสาว'];
    if (!validPrefixes.includes(titlePrefix)) {
      return NextResponse.json({ error: 'คำนำหน้านามไม่ถูกต้อง' }, { status: 400 });
    }

    // Validate name: only Thai/English letters and spaces
    const nameRegex = /^[ก-๐a-zA-Z\s]+$/;
    if (!nameRegex.test(name)) {
      return NextResponse.json({ error: 'ชื่อ-นามสกุล ต้องเป็นตัวอักษรภาษาไทยหรืออังกฤษและเว้นวรรคเท่านั้น' }, { status: 400 });
    }

    // Check if user already exists
    const existing = findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว' }, { status: 409 });
    }

    // Hash password and create user
    const passwordHash = bcrypt.hashSync(password, 10);
    const user = createUser(email, name, passwordHash, 'student', schoolName, titlePrefix);

    // Create session cookie
    const token = Buffer.from(JSON.stringify({ id: user.id, role: user.role, ts: Date.now() })).toString('base64');
    const response = NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, school_name: user.school_name, title_prefix: user.title_prefix }
    });

    response.cookies.set('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' }, { status: 500 });
  }
}
