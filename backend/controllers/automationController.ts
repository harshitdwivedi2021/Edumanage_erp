import { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { StudentModel } from '../models/Student';
import { FeeRecordModel } from '../models/Payment';
import { AttendanceRecordModel } from '../models/Attendance';
import { BatchModel } from '../models/Batch';
import { sendWhatsApp, formatFeeReminder, formatAttendanceAlert } from '../utils/whatsapp';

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

// ─── 1. Auto Fee Reminders ─────────────────────────────────────
export async function autoFeeReminders(_req: Request, res: Response) {
  try {
    const pendingFees = await FeeRecordModel.find({
      status: { $in: ['pending', 'overdue'] },
    });

    if (pendingFees.length === 0) {
      return res.json({ message: 'No pending fees found.', reminders: [] });
    }

    // Group by student
    const studentFees: Record<string, typeof pendingFees> = {};
    for (const fee of pendingFees) {
      const sid = fee.studentId || '';
      if (!studentFees[sid]) studentFees[sid] = [];
      studentFees[sid].push(fee);
    }

    const reminders: Array<{ studentId: string; studentName: string; totalDue: number; feeCount: number; whatsappSent: boolean }> = [];

    for (const [studentId, fees] of Object.entries(studentFees)) {
      const student = await StudentModel.findById(studentId);
      if (!student) continue;

      const totalDue = fees.reduce((s, f) => s + (f.amount || 0), 0);
      const feeNames = fees.map(f => f.title).join(', ');

      let whatsappSent = false;
      if (student.phone) {
        try {
          const message = formatFeeReminder(student.name || 'Student', feeNames, totalDue, fees[0].dueDate || 'N/A');
          await sendWhatsApp(student.phone, message);
          whatsappSent = true;
        } catch {
          // WhatsApp not configured or failed — continue silently
        }
      }

      reminders.push({
        studentId,
        studentName: student.name || 'Unknown',
        totalDue,
        feeCount: fees.length,
        whatsappSent,
      });
    }

    res.json({
      message: `Fee reminders processed for ${reminders.length} student(s).`,
      reminders,
    });
  } catch (err) {
    console.error('Auto fee reminder error:', err);
    res.status(500).json({ error: 'Failed to process fee reminders.' });
  }
}

// ─── 2. Auto Attendance Analytics ──────────────────────────────
export async function attendanceAnalytics(_req: Request, res: Response) {
  try {
    const students = await StudentModel.find({});
    const batches = await BatchModel.find({});
    const attendanceRecords = await AttendanceRecordModel.find({});

    if (attendanceRecords.length === 0) {
      return res.json({ message: 'No attendance data available.', analytics: null });
    }

    // Per-student attendance
    const studentStats: Array<{
      studentId: string;
      name: string;
      totalClasses: number;
      attended: number;
      percentage: number;
      status: string;
    }> = [];

    for (const student of students) {
      const sid = student._id.toString();
      let totalClasses = 0;
      let attended = 0;

      for (const rec of attendanceRecords) {
        const batchIds = student.batchIds || [];
        if (batchIds.includes(rec.batchId || '')) {
          totalClasses++;
          if (rec.presentStudentIds?.includes(sid)) attended++;
        }
      }

      const pct = totalClasses > 0 ? Math.round((attended / totalClasses) * 100) : 0;
      studentStats.push({
        studentId: sid,
        name: student.name || 'Unknown',
        totalClasses,
        attended,
        percentage: pct,
        status: pct >= 75 ? 'Good' : pct >= 50 ? 'Warning' : 'Critical',
      });
    }

    // Sort by attendance (worst first)
    studentStats.sort((a, b) => a.percentage - b.percentage);

    const criticalStudents = studentStats.filter(s => s.status === 'Critical');
    const warningStudents = studentStats.filter(s => s.status === 'Warning');
    const goodStudents = studentStats.filter(s => s.status === 'Good');

    const overallAvg = studentStats.length > 0
      ? Math.round(studentStats.reduce((s, st) => s + st.percentage, 0) / studentStats.length)
      : 0;

    // Per-batch analytics
    const batchStats = batches.map(batch => {
      const batchId = batch._id.toString();
      const batchRecords = attendanceRecords.filter(r => r.batchId === batchId);
      const totalSessions = batchRecords.length;
      const batchStudents = students.filter(s => s.batchIds?.includes(batchId));

      let totalPresent = 0;
      let totalPossible = 0;
      for (const rec of batchRecords) {
        totalPresent += (rec.presentStudentIds?.length || 0);
        totalPossible += batchStudents.length;
      }
      const avgAttendance = totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 0;

      return {
        batchId,
        batchName: batch.name || 'Unknown',
        totalSessions,
        avgAttendance,
      };
    });

    // Send alerts for critical students
    let alertsSent = 0;
    for (const cs of criticalStudents) {
      const student = await StudentModel.findById(cs.studentId);
      if (student?.phone) {
        try {
          const msg = formatAttendanceAlert(
            student.name || 'Student',
            'All Batches',
            new Date().toISOString().slice(0, 10),
            `${cs.percentage}% (${cs.attended}/${cs.totalClasses} classes)`
          );
          await sendWhatsApp(student.phone, msg);
          alertsSent++;
        } catch {
          // continue silently
        }
      }
    }

    // AI-generated insights
    let aiInsights: string | null = null;
    const client = getAIClient();
    if (client) {
      try {
        const summaryPrompt = `You are an attendance analytics expert. Analyze this attendance data and provide actionable insights.

Overall Average Attendance: ${overallAvg}%
Total Students: ${studentStats.length}
Critical (< 50%): ${criticalStudents.length} students
Warning (50-74%): ${warningStudents.length} students
Good (75%+): ${goodStudents.length} students

Batch-wise:
${batchStats.map(b => `- ${b.batchName}: ${b.avgAttendance}% avg across ${b.totalSessions} sessions`).join('\n')}

Worst 5 students:
${studentStats.slice(0, 5).map(s => `- ${s.name}: ${s.percentage}% (${s.attended}/${s.totalClasses})`).join('\n')}

Provide:
1. **Key Observations** – Patterns and trends (2-3 bullet points).
2. **Risk Students** – Why critical students need intervention.
3. **Batch Insights** – Which batches need attention and why.
4. **Recommendations** – 3-4 specific actions administrators should take.

Keep it concise and data-driven. Use markdown formatting.`;

        const resp = await client.models.generateContent({
          model: 'gemini-2.0-flash',
          contents: summaryPrompt,
        });
        aiInsights = resp.text || null;
      } catch {
        // AI insights are optional
      }
    }

    res.json({
      overallAvg,
      totalStudents: studentStats.length,
      critical: criticalStudents.length,
      warning: warningStudents.length,
      good: goodStudents.length,
      alertsSent,
      batchStats,
      studentStats,
      aiInsights,
    });
  } catch (err) {
    console.error('Attendance analytics error:', err);
    res.status(500).json({ error: 'Failed to generate attendance analytics.' });
  }
}
