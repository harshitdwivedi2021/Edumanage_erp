const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: { ...headers, ...options?.headers },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

// Auth
export const authApi = {
  verifyInstitute: (instituteCode: string) =>
    request<{ instituteId?: string; instituteName: string; instituteCode?: string; logo?: string }>('/auth/verify-institute', {
      method: 'POST',
      body: JSON.stringify({ instituteCode }),
    }),
  login: (email: string, password: string, instituteCode?: string) =>
    request<{ token: string; user: { id: string; name: string; email: string; role: string; instituteId?: string; instituteName?: string, mustChangePassword?: boolean } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, instituteCode }),
    }),
  register: (data: { name: string; email: string; password: string; role?: string; phone?: string; instituteCode?: string; superSecret?: string }) =>
    request<{ token: string; user: { id: string; name: string; email: string; role: string; instituteId?: string } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getProfile: () =>
    request<{ id: string; name: string; email: string; role: string; phone: string; instituteId?: string; instituteName?: string, mustChangePassword?: boolean }>('/auth/profile'),
  resetPassword: (newPassword: string) => request<any>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ newPassword }) }),
};

// Super Admin
export const superAdminApi = {
  getAnalytics: () => request<any>('/super-admin/analytics'),
  getInstitutes: () => request<any[]>('/super-admin/institutes'),
  createInstitute: (data: any) => request<any>('/super-admin/institutes', { method: 'POST', body: JSON.stringify(data) }),
  updateInstitute: (id: string, data: any) => request<any>(`/super-admin/institutes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteInstitute: (id: string) => request<any>(`/super-admin/institutes/${id}`, { method: 'DELETE' }),
  getSubscriptions: () => request<any[]>('/super-admin/subscriptions'),
  updateSubscription: (id: string, data: any) => request<any>(`/super-admin/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getUsers: () => request<any[]>('/super-admin/users'),
};

// Visitors
export const visitorApi = {
  getAll: (date?: string) => request<any[]>(`/visitors${date ? `?date=${date}` : ''}`),
  create: (data: any) => request<any>('/visitors', { method: 'POST', body: JSON.stringify(data) }),
  checkout: (id: string) => request<any>(`/visitors/${id}/checkout`, { method: 'PUT' }),
  updateGatePassStatus: (id: string, status: string) => request<any>(`/visitors/${id}/gate-pass`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  delete: (id: string) => request<any>(`/visitors/${id}`, { method: 'DELETE' }),
};

// Chatbot
export const chatbotApi = {
  sendMessage: (message: string, context?: string) =>
    request<{ reply: string }>('/chatbot/chat', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    }),
};

// Manual Payment Recording (no Razorpay)
export const paymentApi = {
  recordPayment: (data: { feeRecordId: string; studentId: string; amount: number; mode: string; referenceNo?: string }) =>
    request<{ success: boolean; message: string }>('/payments/record', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// User Management (Admin creates accounts)
export const userManagementApi = {
  createAdmin: (data: { name: string; email: string; phone?: string; instituteCode: string; password?: string }) =>
    request<{ user: any; generatedPassword: string }>('/user-management/create-admin', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  createUser: (data: { name: string; email: string; phone?: string; role: string; subject?: string; batchIds?: string[]; parentOf?: string[]; password?: string }) =>
    request<{ user: any; generatedPassword: string }>('/user-management/create-user', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listUsers: (role?: string) =>
    request<any[]>(`/user-management/users${role ? `?role=${role}` : ''}`),
  resetPassword: (userId: string) =>
    request<{ generatedPassword: string }>(`/user-management/reset-password/${userId}`, { method: 'POST' }),
};

// WhatsApp notifications
export const notifyApi = {
  sendWhatsApp: (phone: string, message: string) =>
    request<{ success: boolean; message: string }>('/notify/whatsapp', {
      method: 'POST',
      body: JSON.stringify({ phone, message }),
    }),
  sendFeeReminder: (studentId: string) =>
    request<{ success: boolean; message: string }>('/notify/fee-reminder', {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    }),
};

// Courses
export const courseApi = {
  getAll: () => request<any[]>('/courses'),
  create: (data: any) => request('/courses', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request(`/courses/${id}`, { method: 'DELETE' }),
};

// AI Features
export const aiApi = {
  predictPerformance: (studentId: string) =>
    request<{ student: string; attendancePct: number; examsCount: number; analysis: string }>('/ai/predict-performance', {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    }),
  generateTest: (data: { subject: string; topic: string; difficulty?: string; questionCount?: number; questionTypes?: string[] }) =>
    request<{ subject: string; topic: string; difficulty: string; questionCount: number; testPaper: string }>('/ai/generate-test', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  solveDoubt: (data: { question: string; subject?: string; studentLevel?: string }) =>
    request<{ question: string; subject: string; solution: string }>('/ai/solve-doubt', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  generateStudyPlan: (data: { studentId?: string; subjects?: string[]; examDate?: string; hoursPerDay?: number }) =>
    request<{ subjects: string; hoursPerDay: number; examDate: string | null; studyPlan: string }>('/ai/generate-study-plan', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  generateTimetable: (data: { classes?: string; teachers?: string; constraints?: string }) =>
    request<{ timetable: string }>('/ai/generate-timetable', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Automation
export const automationApi = {
  triggerFeeReminders: () =>
    request<{ message: string; reminders: Array<{ studentId: string; studentName: string; totalDue: number; feeCount: number; whatsappSent: boolean }> }>('/automation/fee-reminders', {
      method: 'POST',
    }),
  getAttendanceAnalytics: () =>
    request<{
      overallAvg: number;
      totalStudents: number;
      critical: number;
      warning: number;
      good: number;
      alertsSent: number;
      batchStats: Array<{ batchId: string; batchName: string; totalSessions: number; avgAttendance: number }>;
      studentStats: Array<{ studentId: string; name: string; totalClasses: number; attended: number; percentage: number; status: string }>;
      aiInsights: string | null;
    }>('/automation/attendance-analytics'),
};

// Leads
export const leadApi = {
  getAll: () => request<any[]>('/leads'),
  create: (data: any) => request<any>('/leads', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id: string, status: string) => request<any>(`/leads/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  approve: (id: string) => request<any>(`/leads/${id}/approve`, { method: 'POST' }),
  delete: (id: string) => request<any>(`/leads/${id}`, { method: 'DELETE' }),
};

// Teacher Reviews
export const teacherReviewApi = {
  getReviews: (teacherId?: string) => request<any[]>(`/teacher-reviews${teacherId ? `/${teacherId}` : ''}`),
  submitReview: (data: { teacherId: string; rating: number; feedback: string }) =>
    request<any>('/teacher-reviews/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteReview: (id: string) => request<any>(`/teacher-reviews/${id}`, { method: 'DELETE' }),
};

// Salaries
export const salaryApi = {
  getAll: () => request<any[]>('/salary'),
  bulkPay: (data: { month: string; year: string; teacherIds: string[] }) => 
    request<{ success: boolean; count: number }>('/salary/bulk-pay', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getStats: () => request<any>('/salary/stats'),
};

// Institutes / Institute Settings
export const instituteApi = {
  getSettings: () => request<any>('/institutes/my'),
  updateSettings: (data: any) => request<any>('/institutes/my', { method: 'PUT', body: JSON.stringify(data) }),
};

