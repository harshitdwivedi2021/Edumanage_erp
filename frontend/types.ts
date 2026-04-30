export type Student = {
  id: string;
  name: string;
  email: string;
  phone: string;
  enrollmentDate: string;
  status: 'active' | 'inactive';
  batchIds: string[];
};

export type Teacher = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  status: 'active' | 'inactive';
};

export type Batch = {
  id: string;
  name: string;
  course: string;
  teacherId: string;
  schedule: string; // e.g., "Mon, Wed, Fri 10:00 AM"
  capacity: number;
  enrolled: number;
};

export type FeeRecord = {
  id: string;
  studentId: string;
  title: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  paymentDate?: string;
};

export type AttendanceRecord = {
  id: string;
  batchId: string;
  date: string;
  presentStudentIds: string[];
};

export type TeacherAttendanceRecord = {
  id: string;
  date: string;
  presentTeacherIds: string[];
};

export type Exam = {
  id: string;
  title: string;
  batchId: string;
  date: string;
  maxScore: number;
  questionPaperUrl?: string;
  supportedFormats?: string;
  assignmentType?: 'exam' | 'assignment' | 'test';
  submissions?: {
    studentId: string;
    submittedAt: string;
    fileUrl: string;
    score: number;
    feedback: string;
  }[];
};

export type Announcement = {
  id: string;
  title: string;
  content: string;
  date: string;
  targetAudience: 'all' | 'students' | 'teachers' | 'batch';
  batchId?: string;
  channels: ('email' | 'sms' | 'whatsapp')[];
  type: 'general' | 'homework' | 'fee_reminder' | 'exam_schedule' | 'holiday';
};

export type StudyMaterial = {
  id: string;
  title: string;
  description: string;
  type: 'pdf' | 'video' | 'homework' | 'notes';
  url: string;
  batchId: string;
  teacherId?: string;
  dateAdded: string;
  dueDate?: string;
};

export type PerformanceRecord = {
  id: string;
  studentId: string;
  batchId: string;
  examId?: string;
  examName: string;
  score: number;
  maxScore: number;
  date: string;
  remarks?: string;
};

export type SalaryRecord = {
  id: string;
  teacherId: string;
  amount: number;
  month: string;
  year: string;
  status: 'paid' | 'pending';
  paymentDate?: string;
  transactionId?: string;
  date?: string; // and date from some models
};

export type TeacherPerformance = {
  id: string;
  teacherId: string;
  reviewDate: string;
  rating: number;
  feedback: string;
};

export type Visitor = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  purpose: string;
  visitingTeacher?: string;
  instituteId: string;
  entryTime: string;
  exitTime?: string;
  notes?: string;
  meetingWith?: { userId: string; role: string };
  reason?: string;
  gatePassId?: string;
  gatePassStatus?: 'Issued' | 'Pending' | 'Scanned';
  studentPickup?: { studentId: string; relationship: string; expectedExitTime: string };
};

export type Notification = {
  id: string;
  userId: string;
  type: 'visitor_alert' | 'gate_pass' | 'announcement' | 'fee_reminder';
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
};

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string;
  courseOfInterest: string;
  status: 'New' | 'Very Important' | 'Admission Requested' | 'Admitted';
  notes: string;
  instituteId: string;
  createdAt: string;
};

export type TeacherReview = {
  id: string;
  teacherId: string;
  studentId: string;
  studentName?: string;
  rating: number;
  feedback: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
};

