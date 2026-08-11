export const runtime = 'nodejs';

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: 'ยังไม่ได้ตั้งค่าเสียง AI บนเซิร์ฟเวอร์' }, { status: 503 });
  }

  const { text } = await request.json() as { text?: unknown };
  if (typeof text !== 'string' || !text.trim() || text.length > 4096) {
    return Response.json({ error: 'ข้อความคำถามไม่ถูกต้อง' }, { status: 400 });
  }

  let response: Response;
  try {
    response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: 'coral',
        input: text,
        instructions: 'พูดภาษาไทยให้ชัดเจน เป็นธรรมชาติ น้ำเสียงสุภาพ และอ่านคำภาษาอังกฤษที่อยู่ในประโยคอย่างเข้าใจง่าย',
        response_format: 'mp3',
      }),
      cache: 'no-store',
    });
  } catch {
    return Response.json({ error: 'เชื่อมต่อบริการเสียง AI ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต' }, { status: 502 });
  }

  if (!response.ok || !response.body) {
    if (response.status === 401) {
      return Response.json({ error: 'OPENAI_API_KEY ไม่ถูกต้องหรือหมดอายุ กรุณาตรวจสอบคีย์ใน .env.local แล้วรีสตาร์ตเซิร์ฟเวอร์' }, { status: 401 });
    }
    if (response.status === 429) {
      return Response.json({ error: 'โควตาเสียง AI ไม่พอหรือเรียกใช้งานถี่เกินไป กรุณาตรวจสอบ Billing/Usage ของ OpenAI' }, { status: 429 });
    }
    return Response.json({ error: `บริการเสียง AI ตอบกลับผิดพลาด (HTTP ${response.status})` }, { status: response.status || 502 });
  }

  return new Response(response.body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'no-store',
    },
  });
}
