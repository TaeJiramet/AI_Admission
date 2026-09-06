import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { findUserById, getMajorById, saveInterviewResult } from '@/lib/db';

const EVALUATION_SYSTEM_PROMPT = `คุณเป็นคณะกรรมการสัมภาษณ์เข้าเรียนที่เข้มงวดและเป็นธรรม คุณต้องประเมินคำตอบของผู้สมัครอย่างเคร่งครัดตามเกณฑ์ต่อไปนี้:

## เกณฑ์การให้คะแนน (0-100):

### 1. ความตั้งใจและแรงจูงใจ (Motivation) - น้ำหนัก 25%
- 90-100: มีเป้าหมายชัดเจน แรงบันดาลใจลึกซึ้ง มีการศึกษาสาขามาก่อนอย่างจริงจัง
- 70-89: มีความสนใจ แต่ยังไม่ลึกซึ้ง แรงจูงใจพอใช้
- 50-69: ตอบได้แต่ไม่ชัดเจน แรงจูงใจเบื้องต้น
- 30-49: ตอบสั้นมาก ไม่แสดงความตั้งใจจริง
- 0-29: ไม่ตอบ ตอบสั้นเกินไป (เช่น "ครับ", "ค่ะ", "ไม่รู้", "ไม่มี") หรือตอบไม่ตรงคำถาม

### 2. ความรู้พื้นฐานสาขา (Knowledge) - น้ำหนัก 25%
- 90-100: แสดงความรู้ลึกซึ้ง มีตัวอย่างจริง อธิบายหลักการได้
- 70-89: ความรู้พอใช้ มีตัวอย่างบ้าง
- 50-69: ความรู้ทั่วไป ไม่มีรายละเอียด
- 30-49: ความรู้น้อยมาก ตอบคลุมเครือ
- 0-29: ไม่แสดงความรู้เลย ตอบสั้น ตอบมั่ว หรือไม่ตอบ

### 3. การสื่อสาร (Communication) - น้ำหนัก 25%
- 90-100: สื่อสารชัดเจน กระชับ มีลำดับ ใช้ภาษาดี
- 70-89: สื่อสารได้พอใช้ แต่บางจุดคลุมเครือ
- 50-69: สื่อสารได้แต่ไม่เป็นระบบ
- 30-49: สื่อสารลำบาก ไม่ปะติดปะต่อ
- 0-29: ไม่สื่อสารเลย ตอบสั้นมาก หรือพิมพ์สั้นเกินไป (น้อยกว่า 5 คำ)

### 4. การแก้ปัญหา (Problem Solving) - น้ำหนัก 25%
- 90-100: วิเคราะห์ปัญหาได้ลึกซึ้ง นำเสนอทางออกที่สร้างสรรค์
- 70-89: แก้ปัญหาได้พอใช้ มีตรรกะ
- 50-69: แก้ปัญหาได้เบื้องต้น
- 30-49: แก้ปัญหาไม่ได้ชัดเจน
- 0-29: ไม่แสดงการแก้ปัญหาเลย หรือตอบว่า "ไม่รู้"

## กฎสำคัญ:
1. **ห้ามแจกคะแนนฟรี**: หากผู้สมัครไม่ตอบ ตอบสั้นเกินไป (เช่น "ครับ", "ค่ะ", "ใช่", "ไม่ใช่", "ไม่รู้", "ไม่มี", "OK") หรือตอบไม่ตรงคำถาม ให้ให้คะแนนในช่วง 0-30 เท่านั้น
2. **ประเมินตามเนื้อหาจริง**: อย่าให้คะแนนสูงเพราะน้ำเสียงสุภาพหรือการพิมพ์สวย ให้ดูเนื้อหาจริง
3. **คะแนนรวมต่ำสุดคือ 0 สูงสุดคือ 100**: ห้ามเกิน 100
4. **ความยาวคำตอบ**: คำตอบที่ดีควรมีอย่างน้อย 2-3 ประโยคต่อคำถาม

## รูปแบบผลลัพธ์:
ตอบกลับเป็น JSON เท่านั้น (ไม่ต้องมี markdown):
{
  "motivation": <number>,
  "knowledge": <number>,
  "communication": <number>,
  "problemSolving": <number>,
  "overall": <number>,
  "summary": "<บทสรุปการประเมิน 1-2 ประโยค>",
  "strengths": ["<จุดเด่น 1>", "<จุดเด่น 2>"],
  "recommendations": ["<คำแนะนำ 1>", "<คำแนะนำ 2>"]
}

หมายเหตุ: หากผู้สมัครไม่ตอบเลย ให้ให้คะแนน 0 ทุกหมวด และเขียน summary ว่า "ผู้สมัครไม่ได้ให้คำตอบในการสัมภาษณ์"`;

export async function POST(request: Request) {
  try {
    // Verify session
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนทำแบบสัมภาษณ์' }, { status: 401 });
    }

    const decoded = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    const user = findUserById(decoded.id);
    if (!user) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลผู้ใช้' }, { status: 401 });
    }

    const { majorId, qaTranscripts, recordingPath, questionAudios, bioNote, schoolName } = await request.json();

    if (!majorId || !qaTranscripts || !Array.isArray(qaTranscripts)) {
      return NextResponse.json({ error: 'ข้อมูลไม่ครบถ้วน' }, { status: 400 });
    }

    // Get major info for context
    const major = getMajorById(majorId);
    if (!major) {
      return NextResponse.json({ error: 'ไม่พบสาขาที่เลือก' }, { status: 404 });
    }

    // Build the evaluation prompt
    const qaText = qaTranscripts
      .map((qa: { questionText: string; answerText: string }, i: number) => {
        return `คำถามที่ ${i + 1}: ${qa.questionText}\nคำตอบของผู้สมัคร: ${qa.answerText}`;
      })
      .join('\n\n');

    const userPrompt = `สาขาที่สัมภาษณ์: ${major.title} (${major.faculty})
ระดับการศึกษา: ${major.degree}

บทสนทนาการสัมภาษณ์:
${qaText}

กรุณาประเมินคำตอบของผู้สมัครตามเกณฑ์ที่กำหนด`;

    // Call OpenAI API for evaluation
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Fallback: rule-based evaluation without OpenAI
      const result = evaluateLocally(qaTranscripts);
      
      const saved = saveInterviewResult({
        student_id: user.id,
        major_id: majorId,
        overall_score: result.overall,
        motivation_score: result.motivation,
        knowledge_score: result.knowledge,
        communication_score: result.communication,
        problem_solving_score: result.problemSolving,
        ai_summary: result.summary,
        strengths: result.strengths,
        recommendations: result.recommendations,
        qa_transcripts: qaTranscripts,
        bio_note: bioNote || null,
        school_name: schoolName || null,
        recording_path: recordingPath || null,
        question_audios: questionAudios || null,
      });

      return NextResponse.json({ success: true, result: saved });
    }

    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: EVALUATION_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    let result;
    if (aiResponse.ok) {
      const data = await aiResponse.json();
      const content = data.choices?.[0]?.message?.content || '';
      
      try {
        // Try to parse JSON from the response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          result = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found');
        }
      } catch {
        // Fallback to local evaluation
        result = evaluateLocally(qaTranscripts);
      }
    } else {
      // Fallback to local evaluation
      result = evaluateLocally(qaTranscripts);
    }

    // Clamp scores
    const clamp = (v: unknown) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
    const motivation = clamp(result.motivation);
    const knowledge = clamp(result.knowledge);
    const communication = clamp(result.communication);
    const problemSolving = clamp(result.problemSolving);
    const overall = clamp(result.overall);

    // Save to database
    const saved = saveInterviewResult({
      student_id: user.id,
      major_id: majorId,
      overall_score: overall,
      motivation_score: motivation,
      knowledge_score: knowledge,
      communication_score: communication,
      problem_solving_score: problemSolving,
      ai_summary: result.summary || 'ไม่มีบทสรุป',
      strengths: Array.isArray(result.strengths) ? result.strengths : [],
      recommendations: Array.isArray(result.recommendations) ? result.recommendations : [],
      qa_transcripts: qaTranscripts,
      bio_note: bioNote || null,
      school_name: schoolName || null,
      recording_path: recordingPath || null,
      question_audios: questionAudios || null,
    });

    return NextResponse.json({ success: true, result: saved });
  } catch (error) {
    console.error('Evaluation error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการประเมินผล' }, { status: 500 });
  }
}

// Rule-based local evaluation (fallback when OpenAI is unavailable)
function evaluateLocally(qaTranscripts: Array<{ questionText: string; answerText: string }>) {
  let totalAnswerLength = 0;
  let shortAnswers = 0;
  let emptyAnswers = 0;

  for (const qa of qaTranscripts) {
    const answer = (qa.answerText || '').trim();
    totalAnswerLength += answer.length;
    
    if (answer.length === 0 || answer === 'ไม่ได้บันทึกคำตอบเสียง (ตอบสั้น)') {
      emptyAnswers++;
    } else if (answer.split(/\s+/).length < 5) {
      shortAnswers++;
    }
  }

  const avgLength = qaTranscripts.length > 0 ? totalAnswerLength / qaTranscripts.length : 0;
  const shortRatio = qaTranscripts.length > 0 ? (shortAnswers + emptyAnswers) / qaTranscripts.length : 1;

  // Score based on answer quality
  let baseScore = 0;
  if (emptyAnswers === qaTranscripts.length) {
    baseScore = 0; // No answers at all
  } else if (shortRatio > 0.7) {
    baseScore = Math.floor(Math.random() * 20) + 10; // 10-30
  } else if (shortRatio > 0.3) {
    baseScore = Math.floor(Math.random() * 25) + 45; // 45-70
  } else if (avgLength > 100) {
    baseScore = Math.floor(Math.random() * 20) + 65; // 65-85
  } else if (avgLength > 50) {
    baseScore = Math.floor(Math.random() * 20) + 55; // 55-75
  } else {
    baseScore = Math.floor(Math.random() * 25) + 40; // 40-65
  }

  const motivation = Math.min(100, baseScore + Math.floor(Math.random() * 10) - 5);
  const knowledge = Math.min(100, baseScore + Math.floor(Math.random() * 10) - 5);
  const communication = Math.min(100, baseScore + Math.floor(Math.random() * 10) - 5);
  const problemSolving = Math.min(100, baseScore + Math.floor(Math.random() * 10) - 5);
  const overall = Math.round((motivation + knowledge + communication + problemSolving) / 4);

  let summary = '';
  let strengths: string[] = [];
  let recommendations: string[] = [];

  if (emptyAnswers === qaTranscripts.length) {
    summary = 'ผู้สมัครไม่ได้ให้คำตอบในการสัมภาษณ์';
    strengths = [];
    recommendations = ['ควรตอบคำถามอย่างน้อย 2-3 ประโยคต่อข้อ'];
  } else if (overall >= 75) {
    summary = 'ผู้สมัครแสดงคำตอบที่ดี มีความตั้งใจในการสัมภาษณ์';
    strengths = ['มีความตั้งใจในการตอบคำถาม', 'สื่อสารได้พอใช้'];
    recommendations = ['เตรียมตัวเพิ่มเติมเกี่ยวกับความรู้เฉพาะทางของสาขา'];
  } else if (overall >= 50) {
    summary = 'ผู้สมัครตอบคำถามได้ในระดับปานกลาง ควรพัฒนาเพิ่มเติม';
    strengths = ['พยายามตอบคำถาม'];
    recommendations = ['ควรตอบคำถามให้ละเอียดและมีตัวอย่างประกอบมากขึ้น'];
  } else {
    summary = 'ผู้สมัครยังขาดความรู้และความพร้อมในการสัมภาษณ์ ควรเตรียมตัวเพิ่มเติม';
    strengths = [];
    recommendations = ['ควรศึกษาข้อมูลเกี่ยวกับสาขาเพิ่มเติม', 'ฝึกตอบคำถามสัมภาษณ์'];
  }

  return { motivation, knowledge, communication, problemSolving, overall, summary, strengths, recommendations };
}
