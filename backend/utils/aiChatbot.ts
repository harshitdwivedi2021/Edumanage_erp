import { GoogleGenAI } from '@google/genai';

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

const SYSTEM_PROMPT = `You are an AI assistant for EduManage, an educational institution management system. 
You help students, teachers, and admins with:
- Class schedules and batch information
- Fee details and payment status
- Course syllabi and study materials
- Exam schedules and results
- Attendance information
- General queries about the institution

Be helpful, concise, and friendly. If you don't have specific data, provide general guidance.
Always respond in a professional yet approachable tone.`;

// ─── Smart Local Fallback ──────────────────────────────────────
function localChatResponse(userMessage: string, context?: string): string {
  const msg = userMessage.toLowerCase().trim();
  const userName = context?.match(/User:\s*(.+?),/)?.[1] || 'there';
  const userRole = context?.match(/Role:\s*(\w+)/)?.[1] || '';

  // Greetings
  if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|greetings|howdy)/i.test(msg)) {
    return `Hello ${userName}! 👋 I'm your EduManage assistant. I can help you with:\n\n` +
      `• **Fees** — Check fee status and payment info\n` +
      `• **Attendance** — View attendance details\n` +
      `• **Exams** — Exam schedules and results\n` +
      `• **Batches** — Class and batch information\n` +
      `• **Study Materials** — Access learning resources\n` +
      `• **Courses** — Course details and syllabus\n\n` +
      `Just ask me about any of these topics!`;
  }

  // Fee related
  if (/fee|payment|dues|tuition|pay|amount|invoice|receipt/i.test(msg)) {
    if (userRole === 'student' || userRole === 'parent') {
      return `💰 **Fee Information**\n\nYou can view your complete fee details in the **Fees** section from the sidebar.\n\nThere you'll find:\n• Outstanding and paid fees\n• Payment due dates\n• Payment history and receipts\n• Online payment option\n\nIf you have a specific fee query, please contact the accounts department.`;
    }
    return `💰 **Fee Management**\n\nYou can manage all fee-related operations from the **Fees** section:\n• View all student fee records\n• Generate fee reports\n• Track pending payments\n• Send fee reminders via Communication\n\nFor detailed reports, check the **Reports** section.`;
  }

  // Attendance
  if (/attendance|absent|present|leave/i.test(msg)) {
    if (userRole === 'student') {
      return `📋 **Attendance Information**\n\nYour attendance records are available in the **Attendance** section. You can view:\n• Your overall attendance percentage\n• Date-wise attendance log\n• Batch-wise attendance breakdown\n\nMaintaining good attendance (above 75%) is important for academic success!`;
    }
    return `📋 **Attendance Management**\n\nYou can manage attendance from the **Attendance** section:\n• Mark daily attendance for batches\n• View student-wise attendance reports\n• Track attendance trends\n• Identify students with low attendance\n\nTeacher attendance is in a separate section.`;
  }

  // Exams
  if (/exam|test|result|score|marks|grade|assessment/i.test(msg)) {
    if (userRole === 'student') {
      return `📝 **Exam Information**\n\nCheck your exam details in the **Exams & Results** section:\n• Upcoming exam schedules\n• Past exam scores and grades\n• Performance comparison\n\nFor more practice, try the **AI Features → Test Generator** to create practice tests!`;
    }
    return `📝 **Exam Management**\n\nManage exams from the **Exams & Results** section:\n• Create and schedule exams\n• Enter and publish results\n• View class performance analytics\n• Generate exam reports\n\nYou can also use **AI Features → Test Generator** to create question papers automatically.`;
  }

  // Batches / Classes
  if (/batch|class|schedule|timetable|section/i.test(msg)) {
    return `📅 **Batch & Schedule Information**\n\nAll batch details are in the **Batches** section:\n• Batch names and schedules\n• Assigned teachers\n• Student enrollment\n• Class timings\n\nFor course-specific info, check the **Courses** section.`;
  }

  // Study materials
  if (/study|material|notes|resource|book|pdf|document|learn/i.test(msg)) {
    return `📚 **Study Materials**\n\nAccess learning resources in the **Study Materials** section:\n• Course notes and PDFs\n• Video lectures and links\n• Reference materials\n• Subject-wise organization\n\nFor personalized study plans, try **AI Features → Study Plan**!`;
  }

  // Courses
  if (/course|subject|syllabus|curriculum/i.test(msg)) {
    return `📖 **Course Information**\n\nView detailed course info in the **Courses** section:\n• Course list and descriptions\n• Syllabus details\n• Assigned batches and teachers\n• Duration and schedule`;
  }

  // Teachers
  if (/teacher|faculty|professor|instructor|staff/i.test(msg)) {
    return `👨‍🏫 **Teacher Information**\n\nTeacher details are available in the **Teachers** section:\n• Teacher profiles and specializations\n• Assigned batches and courses\n• Contact information\n\nFor teacher attendance, check the attendance management section.`;
  }

  // Students
  if (/student|enroll|admission|registration/i.test(msg)) {
    return `👨‍🎓 **Student Information**\n\nStudent records are in the **Students** section:\n• Student profiles and details\n• Batch assignments\n• Enrollment status\n• Contact information\n\nFor academic records, check **Exams & Results**.`;
  }

  // Communication
  if (/announce|message|notify|communication|sms|email|whatsapp/i.test(msg)) {
    return `📢 **Communication**\n\nManage announcements from the **Communication** section:\n• Send announcements via Email, SMS, or WhatsApp\n• Target specific audiences (all, students, teachers, batches)\n• View announcement history\n• Multiple message types (general, fee reminder, exam schedule, holiday)`;
  }

  // Help
  if (/help|what can you|what do you|how to|guide|assist/i.test(msg)) {
    return `🤖 **How I Can Help**\n\nI'm your EduManage assistant! Ask me about:\n\n` +
      `• **"fees"** — Fee and payment information\n` +
      `• **"attendance"** — Attendance records\n` +
      `• **"exams"** — Exam schedules and results\n` +
      `• **"batches"** — Class and batch details\n` +
      `• **"courses"** — Course and syllabus info\n` +
      `• **"study materials"** — Learning resources\n` +
      `• **"teachers"** — Faculty information\n` +
      `• **"students"** — Student records\n` +
      `• **"communication"** — Announcements\n\n` +
      `Just type your question naturally and I'll guide you!`;
  }

  // Thanks
  if (/thank|thanks|thx|appreciate/i.test(msg)) {
    return `You're welcome, ${userName}! 😊 Feel free to ask if you need anything else.`;
  }

  // Bye
  if (/^(bye|goodbye|see you|exit|quit)/i.test(msg)) {
    return `Goodbye ${userName}! 👋 Have a great day. I'm here whenever you need help!`;
  }

  // Default
  return `I understand you're asking about "${userMessage}". Here's how I can help:\n\n` +
    `• For **academic queries** — Check Exams, Courses, or Study Materials sections\n` +
    `• For **administrative queries** — Check Students, Teachers, or Batches sections\n` +
    `• For **financial queries** — Check Fees or Payments sections\n` +
    `• For **announcements** — Check the Communication section\n\n` +
    `You can also explore **AI Features** for performance predictions, test generation, doubt solving, and study plans.\n\n` +
    `Try asking me about a specific topic like "fees", "exams", or "attendance"!`;
}

export async function generateChatResponse(
  userMessage: string,
  context?: string
): Promise<string> {
  const client = getAIClient();

  if (!client) {
    return localChatResponse(userMessage, context);
  }

  try {
    const prompt = context
      ? `${SYSTEM_PROMPT}\n\nContext about the user:\n${context}\n\nUser: ${userMessage}`
      : `${SYSTEM_PROMPT}\n\nUser: ${userMessage}`;

    const response = await client.models.generateContent({
      model: 'gemini-3.1-flash-lite-preview',
      contents: prompt
    });

    return response.text || 'Sorry, I could not generate a response. Please try again.';
  } catch (err) {
    console.error('AI Chatbot error (falling back to local):', err);
    // Fallback to local responses when Gemini fails (quota, network, etc.)
    return localChatResponse(userMessage, context);
  }
}
