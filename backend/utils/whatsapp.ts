import axios from 'axios';

export async function sendWhatsApp(phone: string, message: string): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_ID;

  if (!token || !phoneNumberId) {
    console.warn('WhatsApp API not configured. Set WHATSAPP_TOKEN and WHATSAPP_PHONE_ID.');
    return false;
  }

  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'text',
        text: { body: message }
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return true;
  } catch (err) {
    console.error('WhatsApp send error:', err);
    return false;
  }
}

export function formatFeeReminder(studentName: string, courseName: string, amount: number, dueDate: string): string {
  return `Hello ${studentName},\nYour pending fee for ${courseName} is ₹${amount}.\nPlease pay before ${dueDate}.\n\n- EduManage`;
}

export function formatAttendanceAlert(studentName: string, batchName: string, date: string, status: string): string {
  return `Hello ${studentName},\nAttendance update for ${batchName} on ${date}: ${status}.\n\n- EduManage`;
}

export function formatExamAnnouncement(examTitle: string, batchName: string, date: string): string {
  return `Exam Alert!\n${examTitle} for ${batchName} is scheduled on ${date}.\nPlease prepare accordingly.\n\n- EduManage`;
}
