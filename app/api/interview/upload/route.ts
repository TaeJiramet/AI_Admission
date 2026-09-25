import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { findUserById } from '@/lib/db';
import { writeFile } from 'fs/promises';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    // Verify session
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

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const interviewId = formData.get('interviewId') as string | null;

    if (!file || !interviewId) {
      return NextResponse.json({ error: 'ไฟล์หรือรหัสผลการสัมภาษณ์ไม่ถูกต้อง' }, { status: 400 });
    }

    // Determine file type and target directory
    const isVideo = file.type.startsWith('video/');
    const isAudio = file.type.startsWith('audio/');
    if (!isVideo && !isAudio) {
      return NextResponse.json({ error: 'อนุญาตเฉพาะไฟล์วิดีโอหรือเสียงเท่านั้น' }, { status: 400 });
    }

    const subDir = isVideo ? 'videos' : 'audio';
    // Store recordings under data/uploads (bind-mounted to ./data on the host) instead of
    // public/. Files written into public/ at runtime are NOT served by the Next.js standalone
    // server (its public-file list is built when the server starts), and they are lost when
    // the container is rebuilt. They are served by app/uploads/[...filepath]/route.ts instead.
    const uploadDir = path.join(process.cwd(), 'data', 'uploads', subDir);

    // Create directory synchronously if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate safe filename
    const ext = file.name.split('.').pop() || (isVideo ? 'webm' : 'mp3');
    const safeName = `${interviewId.replace(/[^a-zA-Z0-9-]/g, '_')}.${ext}`;
    const filePath = path.join(uploadDir, safeName);

    // Write file to disk
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    // Verify file was written
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'ไม่สามารถบันทึกไฟล์ได้' }, { status: 500 });
    }

    // Return the public URL path (no DB update here — recording_path is saved via evaluate API)
    const publicPath = `/uploads/${subDir}/${safeName}`;
    return NextResponse.json({ success: true, filePath: publicPath });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์' }, { status: 500 });
  }
}
