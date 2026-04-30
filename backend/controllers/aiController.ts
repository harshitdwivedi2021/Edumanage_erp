import { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { StudentModel } from '../models/Student';
import { PerformanceRecordModel } from '../models/Exam';
import { AttendanceRecordModel } from '../models/Attendance';
import { FeeRecordModel } from '../models/Payment';

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

async function askGemini(prompt: string): Promise<string | null> {
  const client = getAIClient();
  if (!client) return null;
  try {
    const response = await client.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt, 
    });
    return response.text || null;
  } catch (err) {
    console.error('Gemini API error (using local fallback):', err);
    return null;
  }
}

// ─── 1. Student Performance Prediction ─────────────────────────
export async function predictPerformance(req: Request, res: Response) {
  try {
    const { studentId } = req.body;
    if (!studentId) return res.status(400).json({ error: 'studentId is required.' });

    const student = await StudentModel.findById(studentId);
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const performances = await PerformanceRecordModel.find({ studentId });
    const attendanceRecords = await AttendanceRecordModel.find({});
    const fees = await FeeRecordModel.find({ studentId });

    // Calculate attendance %
    let totalClasses = 0;
    let attended = 0;
    for (const rec of attendanceRecords) {
      if (student.batchIds?.includes(rec.batchId || '')) {
        totalClasses++;
        if (rec.presentStudentIds?.includes(studentId)) attended++;
      }
    }
    const attendancePct = totalClasses > 0 ? Math.round((attended / totalClasses) * 100) : 0;

    // Build exam scores summary
    const scoresSummary = performances.map(p =>
      `${p.examName}: ${p.score}/${p.maxScore} (${Math.round(((p.score || 0) / (p.maxScore || 1)) * 100)}%)`
    ).join('\n') || 'No exam records.';

    const feeStatus = fees.length > 0
      ? `${fees.filter(f => f.status === 'paid').length}/${fees.length} fees paid`
      : 'No fee records';

    const prompt = `You are an academic performance analyst for an educational institution.

Student: ${student.name}
Status: ${student.status}
Attendance: ${attendancePct}% (${attended}/${totalClasses} classes)
Fee Status: ${feeStatus}

Exam Scores:
${scoresSummary}

Based on this data, provide:
1. **Performance Prediction** – Predict their likely score range in upcoming exams (give a percentage range).
2. **Trend Analysis** – Are they improving, declining, or stable?
3. **Risk Assessment** – Low / Medium / High risk of academic failure with brief reasoning.
4. **Key Strengths** and **Areas for Improvement**.
5. **Actionable Recommendations** – 3–5 specific steps the student should take.

Format your response with clear sections using markdown headers. Be data-driven but encouraging.`;

    let analysis = await askGemini(prompt);

    if (!analysis) {
      // Local data-driven fallback
      const scores = performances.map(p => Math.round(((p.score || 0) / (p.maxScore || 1)) * 100));
      const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const latestScores = scores.slice(-3);
      const trend = latestScores.length >= 2
        ? latestScores[latestScores.length - 1] > latestScores[0] ? 'Improving 📈' : latestScores[latestScores.length - 1] < latestScores[0] ? 'Declining 📉' : 'Stable ➡️'
        : 'Insufficient data for trend analysis';
      const riskLevel = avgScore >= 70 && attendancePct >= 75 ? 'Low ✅' : avgScore >= 50 && attendancePct >= 60 ? 'Medium ⚠️' : 'High 🔴';
      const predictedRange = scores.length > 0
        ? `${Math.max(0, avgScore - 10)}% – ${Math.min(100, avgScore + 10)}%`
        : 'Not enough data to predict';

      analysis = `## 📊 Performance Prediction\n\n**Predicted Score Range:** ${predictedRange}\n**Average Score:** ${avgScore}%\n\n` +
        `## 📈 Trend Analysis\n\n**Trend:** ${trend}\n` +
        (scores.length > 0 ? `**Recent Scores:** ${latestScores.join('%, ')}%\n\n` : '\n') +
        `## ⚠️ Risk Assessment\n\n**Risk Level:** ${riskLevel}\n**Attendance:** ${attendancePct}%\n**Fee Status:** ${feeStatus}\n\n` +
        `## 💪 Key Strengths\n\n` +
        (avgScore >= 70 ? '• Strong academic performance\n' : '') +
        (attendancePct >= 80 ? '• Excellent attendance record\n' : '') +
        (performances.length > 0 ? `• Completed ${performances.length} exam(s)\n` : '• Newly enrolled — fresh start!\n') +
        `\n## 📝 Areas for Improvement\n\n` +
        (avgScore < 60 ? '• Focus on improving exam scores — aim for 60%+ consistently\n' : '') +
        (attendancePct < 75 ? '• Improve attendance — target 75% minimum\n' : '') +
        (feeStatus.includes('0/') || fees.filter(f => f.status !== 'paid').length > 0 ? '• Clear pending fee dues\n' : '') +
        `\n## 🎯 Recommendations\n\n` +
        `1. ${attendancePct < 80 ? 'Attend all classes regularly to improve understanding' : 'Keep up the excellent attendance'}\n` +
        `2. ${avgScore < 70 ? 'Dedicate 1-2 extra hours daily for revision of weak topics' : 'Continue consistent study habits'}\n` +
        `3. Use the **Study Materials** section for additional practice\n` +
        `4. Try **AI Test Generator** to practice with sample papers\n` +
        `5. Set weekly study goals and track progress`;
    }

    res.json({ student: student.name, attendancePct, examsCount: performances.length, analysis });
  } catch (err) {
    console.error('Performance prediction error:', err);
    res.status(500).json({ error: 'Failed to generate prediction.' });
  }
}

// ─── 2. AI Test Generator ──────────────────────────────────────
export async function generateTest(req: Request, res: Response) {
  try {
    const { subject, topic, difficulty, questionCount, questionTypes } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({ error: 'subject and topic are required.' });
    }

    const count = questionCount || 10;
    const diff = difficulty || 'medium';
    const types = questionTypes?.length
      ? questionTypes.join(', ')
      : 'MCQ, Short Answer, Long Answer';

    const prompt = `You are an expert test paper generator for an educational institution.

Create a well-structured test paper with the following specifications:
- **Subject**: ${subject}
- **Topic**: ${topic}
- **Difficulty**: ${diff} (easy / medium / hard)
- **Number of Questions**: ${count}
- **Question Types**: ${types}

Requirements:
1. Include clear instructions at the top.
2. Divide into sections by question type.
3. For MCQs, provide 4 options (A–D) and mark the correct answer at the end.
4. For each question, indicate marks allocation.
5. Include a mix of knowledge, comprehension, and application-level questions.
6. Provide an **Answer Key** section at the end.
7. Add total marks and suggested time duration.

Format the entire test paper in clean markdown.`;

    let testPaper = await askGemini(prompt);

    if (!testPaper) {
      // Local fallback — generate a structured template
      const mcqCount = Math.ceil(count * 0.4);
      const shortCount = Math.ceil(count * 0.3);
      const longCount = count - mcqCount - shortCount;
      const totalMarks = mcqCount * 1 + shortCount * 3 + longCount * 5;
      const duration = Math.ceil(count * 2.5);

      let paper = `# 📝 Test Paper: ${subject}\n\n`;
      paper += `**Topic:** ${topic}\n**Difficulty:** ${diff.charAt(0).toUpperCase() + diff.slice(1)}\n`;
      paper += `**Total Marks:** ${totalMarks} | **Duration:** ${duration} minutes\n\n`;
      paper += `---\n\n## Instructions\n\n`;
      paper += `- Answer all questions.\n- MCQs carry 1 mark each. Short answers carry 3 marks. Long answers carry 5 marks.\n`;
      paper += `- Write neatly and clearly.\n\n---\n\n`;

      paper += `## Section A: Multiple Choice Questions (${mcqCount} × 1 = ${mcqCount} marks)\n\n`;
      for (let i = 1; i <= mcqCount; i++) {
        paper += `**Q${i}.** [${topic} — ${diff} level MCQ question ${i}]\n\n`;
        paper += `  A) Option A  \n  B) Option B  \n  C) Option C  \n  D) Option D\n\n`;
      }

      paper += `## Section B: Short Answer Questions (${shortCount} × 3 = ${shortCount * 3} marks)\n\n`;
      for (let i = 1; i <= shortCount; i++) {
        paper += `**Q${mcqCount + i}.** [${topic} — ${diff} level short answer question ${i}] *(3 marks)*\n\n`;
      }

      paper += `## Section C: Long Answer Questions (${longCount} × 5 = ${longCount * 5} marks)\n\n`;
      for (let i = 1; i <= longCount; i++) {
        paper += `**Q${mcqCount + shortCount + i}.** [${topic} — ${diff} level detailed question ${i}] *(5 marks)*\n\n`;
      }

      paper += `---\n\n## Answer Key\n\n`;
      for (let i = 1; i <= mcqCount; i++) {
        paper += `Q${i}: [Answer]\n`;
      }
      paper += `\n*Note: This is a test paper template. For AI-generated questions with actual content, please configure the Gemini API key with an active billing account.*`;

      testPaper = paper;
    }

    res.json({ subject, topic, difficulty: diff, questionCount: count, testPaper });
  } catch (err) {
    console.error('Test generation error:', err);
    res.status(500).json({ error: 'Failed to generate test.' });
  }
}

// ─── 3. AI Doubt Solver ────────────────────────────────────────
export async function solveDoubt(req: Request, res: Response) {
  try {
    const { question, subject, studentLevel } = req.body;

    if (!question) {
      return res.status(400).json({ error: 'question is required.' });
    }

    const subjectCtx = subject ? `Subject: ${subject}` : '';
    const levelCtx = studentLevel ? `Student Level: ${studentLevel}` : '';

    const prompt = `You are a patient and expert tutor for an educational institution.

${subjectCtx}
${levelCtx}

Student's Doubt/Question:
"${question}"

Please provide:
1. **Clear Explanation** – Explain the concept step-by-step in simple language.
2. **Example** – Give a practical or real-world example that makes the concept easy to understand.
3. **Worked Solution** – If it's a problem, show the complete step-by-step solution.
4. **Common Mistakes** – Highlight what students often get wrong with this concept.
5. **Practice Questions** – Give 2–3 related practice questions (with answers) for self-assessment.
6. **Further Reading** – Suggest related topics the student might want to explore.

Be encouraging, use analogies where helpful, and format with markdown for readability.`;

    const solution = await askGemini(prompt);

    if (solution) {
      res.json({ question, subject: subject || 'General', solution });
    } else {
      // Local fallback
      const subjectName = subject || 'this topic';
      const fallback = `## 💡 Doubt: "${question}"\n\n` +
        `### Understanding the Concept\n\n` +
        `This is a great question about **${subjectName}**! Here's a general approach:\n\n` +
        `1. **Break it down** — Identify the key concepts involved in the question\n` +
        `2. **Recall fundamentals** — Review the basic definitions and formulas related to this topic\n` +
        `3. **Apply step-by-step** — Work through the problem systematically\n\n` +
        `### Recommended Resources\n\n` +
        `• Check your **Study Materials** section for notes on ${subjectName}\n` +
        `• Review your class notes and textbook chapters related to this topic\n` +
        `• Practice similar problems from previous exams in **Exams & Results**\n\n` +
        `### Practice Questions\n\n` +
        `1. Try explaining this concept in your own words to test your understanding\n` +
        `2. Create a mind map connecting related concepts\n` +
        `3. Solve 3 similar problems from your workbook\n\n` +
        `### Tips\n\n` +
        `• Don't hesitate to ask your teacher for a detailed explanation\n` +
        `• Study groups can help — discuss with classmates\n` +
        `• Use the **AI Test Generator** to practice more questions on this topic\n\n` +
        `*For detailed AI-powered explanations, configure the Gemini API key with an active billing account.*`;

      res.json({ question, subject: subject || 'General', solution: fallback });
    }
  } catch (err) {
    console.error('Doubt solver error:', err);
    res.status(500).json({ error: 'Failed to solve doubt.' });
  }
}

// ─── 4. AI Personalized Study Plan ─────────────────────────────
export async function generateStudyPlan(req: Request, res: Response) {
  try {
    const { studentId, subjects, examDate, hoursPerDay } = req.body;

    let studentContext = '';
    if (studentId) {
      const student = await StudentModel.findById(studentId);
      const performances = await PerformanceRecordModel.find({ studentId });

      if (student) {
        const weakAreas = performances
          .filter(p => ((p.score || 0) / (p.maxScore || 1)) < 0.6)
          .map(p => p.examName);
        const strongAreas = performances
          .filter(p => ((p.score || 0) / (p.maxScore || 1)) >= 0.8)
          .map(p => p.examName);

        studentContext = `
Student: ${student.name}
Weak Areas (scored < 60%): ${weakAreas.join(', ') || 'None identified'}
Strong Areas (scored >= 80%): ${strongAreas.join(', ') || 'None identified'}
Past Exams: ${performances.length} total`;
      }
    }

    const subjectList = subjects?.length ? subjects.join(', ') : 'General curriculum';
    const hours = hoursPerDay || 4;
    const examInfo = examDate ? `Exam Date: ${examDate}` : 'No specific exam date';

    const prompt = `You are an expert academic planner and learning strategist.

${studentContext}

Study Plan Request:
- **Subjects**: ${subjectList}
- **Available Study Hours/Day**: ${hours}
- **${examInfo}**

Create a comprehensive personalized study plan:

1. **Study Schedule** – A detailed weekly timetable with specific time slots for each subject. Allocate more time to weak areas.
2. **Priority Topics** – List topics ranked by priority (high/medium/low) based on importance and student weakness.
3. **Daily Routine** – Suggested daily study routine including:
   - Study blocks with breaks (Pomodoro-like)
   - Best times for difficult vs easy subjects
   - Revision slots
4. **Study Techniques** – Recommend specific study methods for each subject (e.g., flashcards, practice problems, mind maps).
5. **Milestones & Checkpoints** – Weekly goals and self-assessment checkpoints.
6. **Motivation Tips** – Strategies to stay focused and avoid burnout.
7. **Resources** – Types of resources to use (textbooks, videos, practice sets).

Format with clear markdown sections, tables for the timetable, and bullet points for lists.`;

    let studyPlan = await askGemini(prompt);

    if (!studyPlan) {
      // Local data-driven fallback
      const subjectArr = subjects?.length ? subjects : ['General Study'];
      const daysUntilExam = examDate ? Math.max(1, Math.ceil((new Date(examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : 30;

      let plan = `## 📚 Personalized Study Plan\n\n`;
      plan += `**Subjects:** ${subjectList}\n**Study Hours/Day:** ${hours}\n`;
      plan += `**${examDate ? `Exam Date: ${examDate} (${daysUntilExam} days away)` : 'No specific exam date — ongoing preparation'}**\n\n`;
      plan += `${studentContext ? `---\n\n### Student Profile\n${studentContext}\n\n` : ''}`;
      plan += `---\n\n### 📅 Weekly Study Schedule\n\n`;
      plan += `| Time Slot | Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday |\n`;
      plan += `|-----------|--------|---------|-----------|----------|--------|----------|--------|\n`;

      const slotsPerDay = Math.max(1, Math.floor(hours / 1.5));
      const times = ['6:00–7:30 AM', '8:00–9:30 AM', '10:00–11:30 AM', '2:00–3:30 PM', '4:00–5:30 PM', '7:00–8:30 PM'];
      for (let s = 0; s < Math.min(slotsPerDay, times.length); s++) {
        const row = subjectArr.map((_, d) => subjectArr[(s + d) % subjectArr.length]);
        plan += `| ${times[s]} | ${row[0]} | ${row[1 % row.length]} | ${row[2 % row.length]} | ${row[0]} | ${row[1 % row.length]} | Revision | Rest |\n`;
      }

      plan += `\n### 🎯 Priority Topics\n\n`;
      plan += `| Priority | Focus Area | Suggested Time |\n`;
      plan += `|----------|------------|----------------|\n`;
      subjectArr.forEach((sub: string, i: number) => {
        const priority = i === 0 ? 'High 🔴' : i === 1 ? 'Medium 🟡' : 'Normal 🟢';
        plan += `| ${priority} | ${sub} | ${Math.ceil(hours / subjectArr.length)} hrs/day |\n`;
      });

      plan += `\n### 🕐 Daily Routine\n\n`;
      plan += `1. **Morning (6:00–7:30):** Study the most difficult subject when focus is highest\n`;
      plan += `2. **Mid-Morning (8:00–9:30):** Practice problems and exercises\n`;
      plan += `3. **Afternoon (2:00–3:30):** Light reading and note-making\n`;
      plan += `4. **Evening (4:00–5:30):** Revision of morning topics\n`;
      plan += `5. **Night (7:00–8:30):** Quick review and self-assessment\n`;
      plan += `6. Take **15-min breaks** between study blocks (Pomodoro technique)\n\n`;

      plan += `### 📖 Study Techniques\n\n`;
      plan += `• **Active Recall** — Test yourself instead of re-reading\n`;
      plan += `• **Spaced Repetition** — Review topics at increasing intervals\n`;
      plan += `• **Mind Maps** — Create visual summaries of each chapter\n`;
      plan += `• **Practice Tests** — Use the **AI Test Generator** for mock exams\n`;
      plan += `• **Teach Back** — Explain concepts to a friend or family member\n\n`;

      plan += `### ✅ Weekly Milestones\n\n`;
      const weeks = Math.ceil(daysUntilExam / 7);
      for (let w = 1; w <= Math.min(weeks, 4); w++) {
        plan += `- **Week ${w}:** Complete ${Math.ceil(subjectArr.length / weeks)} subject(s) revision + practice test\n`;
      }

      plan += `\n### 💪 Motivation Tips\n\n`;
      plan += `• Set small daily goals and reward yourself on completion\n`;
      plan += `• Track progress visually (checklist or calendar)\n`;
      plan += `• Study in a quiet, well-lit environment\n`;
      plan += `• Get 7–8 hours of sleep — rest is essential for memory\n`;
      plan += `• Stay hydrated and take short walks between study sessions`;

      studyPlan = plan;
    }

    res.json({ subjects: subjectList, hoursPerDay: hours, examDate: examDate || null, studyPlan });
  } catch (err) {
    console.error('Study plan error:', err);
    res.status(500).json({ error: 'Failed to generate study plan.' });
  }
}

// ─── 5. AI Timetable Generator ─────────────────────────────────
export async function generateTimetable(req: Request, res: Response) {
  try {
    const { classes, teachers, constraints } = req.body;

    const prompt = `You are a Institute administrator and master scheduler.
    
Generate a master timetable for these classes: ${classes || 'All classes'} 
And these teachers: ${teachers || 'All teachers'}
Constraints/Notes: ${constraints || 'None'}

Requirements:
1. Provide a tabular timetable (Day vs Time).
2. Ensure no teacher overlaps (conflicts).
3. Include lunch breaks and transition periods.
4. Distribute core subjects evenly across the week.
5. Format the result in clean markdown.`;

    let timetable = await askGemini(prompt);

    if (!timetable) {
      timetable = `## 📅 Master Timetable (Fallback Template)\n\n` +
        `| Time | Mon | Tue | Wed | Thu | Fri |\n` +
        `|---|---|---|---|---|---|\n` +
        `| 09:00 | Math | Science | English | History | Math |\n` +
        `| 10:00 | Science | Math | History | English | Science |\n` +
        `| 11:00 | **Lunch** | **Lunch** | **Lunch** | **Lunch** | **Lunch** |\n` +
        `| 12:00 | English | History | Math | Science | English |\n` +
        `| 01:00 | PE / Art | Lab | Library | Sports | Club |\n\n` +
        `*Note: This is a static fallback. For dynamic AI scheduling, please provide more data and a valid Gemini API key.*`;
    }

    res.json({ timetable });
  } catch (err) {
    console.error('Timetable generation error:', err);
    res.status(500).json({ error: 'Failed to generate timetable.' });
  }
}
