import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Student, Teacher, Batch, FeeRecord, AttendanceRecord, TeacherAttendanceRecord, PerformanceRecord, SalaryRecord, TeacherPerformance, Exam, Announcement, StudyMaterial, TeacherReview, Lead, Notification } from '../types';
import { teacherReviewApi, leadApi } from '../services/api';


// Auth-aware fetch that includes JWT token in all requests
function authFetch(url: string, options?: RequestInit): Promise<Response> {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });
}

type CMSContextType = {
  students: Student[];
  teachers: Teacher[];
  batches: Batch[];
  fees: FeeRecord[];
  attendance: AttendanceRecord[];
  teacherAttendance: TeacherAttendanceRecord[];
  exams: Exam[];
  announcements: Announcement[];
  studyMaterials: StudyMaterial[];
  performance: PerformanceRecord[];
  salaries: SalaryRecord[];
  teacherPerformances: TeacherPerformance[];
  teacherReviews: TeacherReview[];
  notifications: Notification[];

  loading: boolean;
  
  addStudent: (s: Student) => Promise<{ success: boolean; data?: { email: string; generatedPassword: string }; error?: string }>;
  updateStudent: (s: Student) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;

  addTeacher: (t: Teacher) => Promise<{ success: boolean; data?: { email: string; generatedPassword: string }; error?: string }>;
  updateTeacher: (t: Teacher) => Promise<void>;
  deleteTeacher: (id: string) => Promise<void>;

  addBatch: (b: Batch) => Promise<void>;
  updateBatch: (b: Batch) => Promise<void>;
  deleteBatch: (id: string) => Promise<void>;

  addFee: (f: FeeRecord) => Promise<void>;
  updateFee: (f: FeeRecord) => Promise<void>;
  deleteFee: (id: string) => Promise<void>;

  markAttendance: (a: AttendanceRecord) => Promise<void>;
  markTeacherAttendance: (a: TeacherAttendanceRecord) => Promise<void>;
  
  addExam: (e: Exam) => Promise<void>;
  updateExam: (e: Exam) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;
  submitExamSubmission: (examId: string, fileUrl: string) => Promise<void>;
  gradeExamSubmission: (examId: string, studentId: string, score: number, feedback: string) => Promise<void>;

  addAnnouncement: (a: Announcement) => Promise<void>;
  updateAnnouncement: (a: Announcement) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;

  addStudyMaterial: (m: StudyMaterial) => Promise<void>;
  updateStudyMaterial: (m: StudyMaterial) => Promise<void>;
  deleteStudyMaterial: (id: string) => Promise<void>;

  addPerformance: (p: PerformanceRecord) => Promise<void>;
  updatePerformance: (p: PerformanceRecord) => Promise<void>;
  deletePerformance: (id: string) => Promise<void>;

  addSalary: (s: SalaryRecord) => Promise<void>;
  updateSalary: (s: SalaryRecord) => Promise<void>;
  deleteSalary: (id: string) => Promise<void>;

  addTeacherPerformance: (p: TeacherPerformance) => Promise<void>;
  updateTeacherPerformance: (p: TeacherPerformance) => Promise<void>;
  deleteTeacherPerformance: (id: string) => Promise<void>;

  markNotificationAsRead: (id: string) => Promise<void>;
  
  submitTeacherReview: (r: { teacherId: string; rating: number; feedback: string }) => Promise<void>;
  deleteTeacherReview: (id: string) => Promise<void>;

  leads: Lead[];
  approveLead: (id: string) => Promise<any>;

  seedDatabase: () => Promise<void>;
  user: any;
};

const CMSContext = createContext<CMSContextType | undefined>(undefined);

export function CMSProvider({ children, user }: { children: ReactNode, user: any }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [teacherAttendance, setTeacherAttendance] = useState<TeacherAttendanceRecord[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [studyMaterials, setStudyMaterials] = useState<StudyMaterial[]>([]);
  const [performance, setPerformance] = useState<PerformanceRecord[]>([]);
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [teacherPerformances, setTeacherPerformances] = useState<TeacherPerformance[]>([]);
  const [teacherReviews, setTeacherReviews] = useState<TeacherReview[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await Promise.all([
        authFetch('/api/students'),
        authFetch('/api/teachers'),
        authFetch('/api/batches'),
        authFetch('/api/fees'),
        authFetch('/api/attendance'),
        authFetch('/api/teacher-attendance'),
        authFetch('/api/exams'),
        authFetch('/api/announcements'),
        authFetch('/api/study-materials'),
        authFetch('/api/performance'),
        authFetch('/api/salary'),
        authFetch('/api/teacher-performance'),
        authFetch('/api/notifications'),
        authFetch('/api/teacher-reviews'),
        authFetch('/api/leads')
      ]);

      const [studentsRes, teachersRes, batchesRes, feesRes, attendanceRes, teacherAttendanceRes, examsRes, announcementsRes, studyMaterialsRes, performanceRes, salariesRes, teacherPerformancesRes, notificationsRes, teacherReviewsRes, leadsRes] = res;



      // Client-side backup enforcement of data isolation for teachers
      let loadedBatches = batchesRes.ok && batchesRes.headers.get('content-type')?.includes('application/json') ? await batchesRes.json() : [];
      let loadedStudents = studentsRes.ok && studentsRes.headers.get('content-type')?.includes('application/json') ? await studentsRes.json() : [];
      let loadedAttendance = attendanceRes.ok && attendanceRes.headers.get('content-type')?.includes('application/json') ? await attendanceRes.json() : [];
      let loadedExams = examsRes.ok && examsRes.headers.get('content-type')?.includes('application/json') ? await examsRes.json() : [];

      if (user && user.role === 'teacher' && user.teacherId) {
        // Teacher sees only their own batches and students in those batches
        loadedBatches = loadedBatches.filter((b: any) => b.teacherId === user.teacherId);
        const myBatchIds = loadedBatches.map((b: any) => b.id);
        loadedStudents = loadedStudents.filter((s: any) => s.batchIds?.some((id: string) => myBatchIds.includes(id)));
        loadedAttendance = loadedAttendance.filter((a: any) => myBatchIds.includes(a.batchId));
      }

      setBatches(loadedBatches);
      setStudents(loadedStudents);
      setAttendance(loadedAttendance);
      setExams(loadedExams);

      if (teachersRes.ok && teachersRes.headers.get('content-type')?.includes('application/json')) setTeachers(await teachersRes.json());
      if (feesRes.ok && feesRes.headers.get('content-type')?.includes('application/json')) setFees(await feesRes.json());
      if (teacherAttendanceRes.ok && teacherAttendanceRes.headers.get('content-type')?.includes('application/json')) setTeacherAttendance(await teacherAttendanceRes.json());
      if (announcementsRes.ok && announcementsRes.headers.get('content-type')?.includes('application/json')) setAnnouncements(await announcementsRes.json());
      if (studyMaterialsRes.ok && studyMaterialsRes.headers.get('content-type')?.includes('application/json')) setStudyMaterials(await studyMaterialsRes.json());
      if (performanceRes.ok && performanceRes.headers.get('content-type')?.includes('application/json')) setPerformance(await performanceRes.json());
      if (salariesRes.ok && salariesRes.headers.get('content-type')?.includes('application/json')) setSalaries(await salariesRes.json());
      if (teacherPerformancesRes.ok && teacherPerformancesRes.headers.get('content-type')?.includes('application/json')) setTeacherPerformances(await teacherPerformancesRes.json());
      if (notificationsRes.ok && notificationsRes.headers.get('content-type')?.includes('application/json')) setNotifications(await notificationsRes.json());
      if (teacherReviewsRes.ok && teacherReviewsRes.headers.get('content-type')?.includes('application/json')) setTeacherReviews(await teacherReviewsRes.json());
      if (leadsRes.ok && leadsRes.headers.get('content-type')?.includes('application/json')) setLeads(await leadsRes.json());

    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addStudent = async (s: Student) => {
    const res = await authFetch('/api/user-management/create-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: s.name, email: s.email, phone: s.phone, role: 'student', batchIds: s.batchIds })
    });
    if (res.ok) {
      const data = await res.json();
      await fetchData(); // Refresh entire state to ensure id linkages stay intact
      return { success: true, data: { email: s.email, generatedPassword: data.generatedPassword } };
    } else {
      const err = await res.json();
      return { success: false, error: err.error || 'Failed to create student' };
    }
  };

  const updateStudent = async (s: Student) => {
    const res = await authFetch(`/api/students/${s.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(s)
    });
    if (res.ok) {
      const updatedStudent = await res.json();
      setStudents(students.map(st => st.id === s.id ? updatedStudent : st));
    }
  };

  const deleteStudent = async (id: string) => {
    const res = await authFetch(`/api/students/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setStudents(students.filter(st => st.id !== id));
    }
  };

  const addTeacher = async (t: Teacher) => {
    const res = await authFetch('/api/user-management/create-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: t.name, email: t.email, phone: t.phone, role: 'teacher', subject: t.subject })
    });
    if (res.ok) {
      const data = await res.json();
      await fetchData(); // Refresh entirely
      return { success: true, data: { email: t.email, generatedPassword: data.generatedPassword } };
    } else {
      const err = await res.json();
      return { success: false, error: err.error || 'Failed to create teacher' };
    }
  };

  const updateTeacher = async (t: Teacher) => {
    const res = await authFetch(`/api/teachers/${t.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(t)
    });
    if (res.ok) {
      const updatedTeacher = await res.json();
      setTeachers(teachers.map(tc => tc.id === t.id ? updatedTeacher : tc));
    }
  };

  const deleteTeacher = async (id: string) => {
    const res = await authFetch(`/api/teachers/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setTeachers(teachers.filter(tc => tc.id !== id));
    }
  };

  const addBatch = async (b: Batch) => {
    const res = await authFetch('/api/batches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(b)
    });
    if (res.ok) {
      const newBatch = await res.json();
      setBatches([...batches, newBatch]);
    }
  };

  const updateBatch = async (b: Batch) => {
    const res = await authFetch(`/api/batches/${b.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(b)
    });
    if (res.ok) {
      const updatedBatch = await res.json();
      setBatches(batches.map(bt => bt.id === b.id ? updatedBatch : bt));
    }
  };

  const deleteBatch = async (id: string) => {
    const res = await authFetch(`/api/batches/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setBatches(batches.filter(bt => bt.id !== id));
    }
  };

  const addFee = async (f: FeeRecord) => {
    const res = await authFetch('/api/fees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(f)
    });
    if (res.ok) {
      const newFee = await res.json();
      setFees([...fees, newFee]);
    }
  };

  const updateFee = async (f: FeeRecord) => {
    const res = await authFetch(`/api/fees/${f.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(f)
    });
    if (res.ok) {
      const updatedFee = await res.json();
      setFees(fees.map(fr => fr.id === f.id ? updatedFee : fr));
    }
  };

  const deleteFee = async (id: string) => {
    const res = await authFetch(`/api/fees/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setFees(fees.filter(fr => fr.id !== id));
    }
  };

  const markAttendance = async (a: AttendanceRecord) => {
    const res = await authFetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(a)
    });
    if (res.ok) {
      const updatedAttendance = await res.json();
      const existing = attendance.find(att => att.batchId === a.batchId && att.date === a.date);
      if (existing) {
        setAttendance(attendance.map(att => att.id === existing.id ? updatedAttendance : att));
      } else {
        setAttendance([...attendance, updatedAttendance]);
      }
    }
  };

  const markTeacherAttendance = async (a: TeacherAttendanceRecord) => {
    const res = await authFetch('/api/teacher-attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(a)
    });
    if (res.ok) {
      const updatedAttendance = await res.json();
      const existing = teacherAttendance.find(att => att.date === a.date);
      if (existing) {
        setTeacherAttendance(teacherAttendance.map(att => att.id === existing.id ? updatedAttendance : att));
      } else {
        setTeacherAttendance([...teacherAttendance, updatedAttendance]);
      }
    }
  };

  const addExam = async (e: Exam) => {
    const res = await authFetch('/api/exams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(e)
    });
    if (res.ok) {
      const newExam = await res.json();
      setExams([...exams, newExam]);
    }
  };

  const updateExam = async (e: Exam) => {
    const res = await authFetch(`/api/exams/${e.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(e)
    });
    if (res.ok) {
      const updatedExam = await res.json();
      setExams(exams.map(ex => ex.id === e.id ? updatedExam : ex));
    }
  };

  const deleteExam = async (id: string) => {
    const res = await authFetch(`/api/exams/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setExams(exams.filter(ex => ex.id !== id));
    }
  };

  const submitExamSubmission = async (examId: string, fileUrl: string) => {
    const res = await authFetch(`/api/exams/${examId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileUrl })
    });
    if (res.ok) {
      const updatedExam = await res.json();
      setExams(exams.map(ex => ex.id === examId ? updatedExam : ex));
    }
  };

  const gradeExamSubmission = async (examId: string, studentId: string, score: number, feedback: string) => {
    const res = await authFetch(`/api/exams/${examId}/grade`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, score, feedback })
    });
    if (res.ok) {
      const updatedExam = await res.json();
      setExams(exams.map(ex => ex.id === examId ? updatedExam : ex));
    }
  };

  const approveLead = async (id: string) => {
    try {
      const res = await leadApi.approve(id);
      if (res.error) throw new Error(res.error);
      fetchData(); // Refresh all data to see new student
      return res;
    } catch (error: any) {
      console.error('Failed to approve lead:', error);
      throw error;
    }
  };

  const addAnnouncement = async (a: Announcement) => {
    const res = await authFetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(a)
    });
    if (res.ok) {
      const newAnnouncement = await res.json();
      setAnnouncements([...announcements, newAnnouncement]);
    }
  };

  const updateAnnouncement = async (a: Announcement) => {
    const res = await authFetch(`/api/announcements/${a.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(a)
    });
    if (res.ok) {
      const updatedAnnouncement = await res.json();
      setAnnouncements(announcements.map(an => an.id === a.id ? updatedAnnouncement : an));
    }
  };

  const deleteAnnouncement = async (id: string) => {
    const res = await authFetch(`/api/announcements/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setAnnouncements(announcements.filter(an => an.id !== id));
    }
  };

  const addStudyMaterial = async (m: StudyMaterial) => {
    const res = await authFetch('/api/study-materials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(m)
    });
    if (res.ok) {
      const newMaterial = await res.json();
      setStudyMaterials([...studyMaterials, newMaterial]);
    }
  };

  const updateStudyMaterial = async (m: StudyMaterial) => {
    const res = await authFetch(`/api/study-materials/${m.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(m)
    });
    if (res.ok) {
      const updatedMaterial = await res.json();
      setStudyMaterials(studyMaterials.map(mat => mat.id === m.id ? updatedMaterial : mat));
    }
  };

  const deleteStudyMaterial = async (id: string) => {
    const res = await authFetch(`/api/study-materials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setStudyMaterials(studyMaterials.filter(mat => mat.id !== id));
    }
  };

  const addPerformance = async (p: PerformanceRecord) => {
    const res = await authFetch('/api/performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p)
    });
    if (res.ok) {
      const newRecord = await res.json();
      setPerformance([...performance, newRecord]);
    }
  };

  const updatePerformance = async (p: PerformanceRecord) => {
    const res = await authFetch(`/api/performance/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p)
    });
    if (res.ok) {
      const updatedRecord = await res.json();
      setPerformance(performance.map(pr => pr.id === p.id ? updatedRecord : pr));
    }
  };

  const deletePerformance = async (id: string) => {
    const res = await authFetch(`/api/performance/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPerformance(performance.filter(pr => pr.id !== id));
    }
  };

  const addSalary = async (s: SalaryRecord) => {
    const res = await authFetch('/api/salary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(s)
    });
    if (res.ok) {
      const newRecord = await res.json();
      setSalaries([...salaries, newRecord]);
    }
  };

  const updateSalary = async (s: SalaryRecord) => {
    const res = await authFetch(`/api/salary/${s.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(s)
    });
    if (res.ok) {
      const updatedRecord = await res.json();
      setSalaries(salaries.map(sr => sr.id === s.id ? updatedRecord : sr));
    }
  };

  const deleteSalary = async (id: string) => {
    const res = await authFetch(`/api/salary/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSalaries(salaries.filter(sr => sr.id !== id));
    }
  };

  const addTeacherPerformance = async (p: TeacherPerformance) => {
    const res = await authFetch('/api/teacher-performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p)
    });
    if (res.ok) {
      const newRecord = await res.json();
      setTeacherPerformances([...teacherPerformances, newRecord]);
    }
  };

  const updateTeacherPerformance = async (p: TeacherPerformance) => {
    const res = await authFetch(`/api/teacher-performance/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p)
    });
    if (res.ok) {
      const updatedRecord = await res.json();
      setTeacherPerformances(teacherPerformances.map(pr => pr.id === p.id ? updatedRecord : pr));
    }
  };

  const deleteTeacherPerformance = async (id: string) => {
    const res = await authFetch(`/api/teacher-performance/${id}`, { method: 'DELETE' });
    if (res.ok) setTeacherPerformances(teacherPerformances.filter(p => p.id !== id));
  };

  const markNotificationAsRead = async (id: string) => {
    const res = await authFetch(`/api/notifications/${id}/read`, { method: 'PUT' });
    if (res.ok) {
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    }
  };

  const submitTeacherReview = async (r: { teacherId: string; rating: number; feedback: string }) => {
    try {
      const newReview = await teacherReviewApi.submitReview(r);
      setTeacherReviews([newReview, ...teacherReviews]);
    } catch (err: any) {
      throw err;
    }
  };

  const deleteTeacherReview = async (id: string) => {
    const res = await teacherReviewApi.deleteReview(id);
    if (res.success) {
      setTeacherReviews(teacherReviews.filter(r => r.id !== id));
    }
  };


  const seedDatabase = async () => {
    try {
      const res = await authFetch('/api/seed', { method: 'POST' });
      if (res.ok) {
        await fetchData();
        alert('Database seeded successfully!');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to seed database');
      }
    } catch (error) {
      alert('Network error or server is unreachable.');
    }
  };
  return (
    <CMSContext.Provider value={{
      students, teachers, batches, fees, attendance, teacherAttendance, exams, announcements, studyMaterials, performance, salaries, teacherPerformances,
      teacherReviews,
      notifications,
      loading,
      addStudent, updateStudent, deleteStudent,
      addTeacher, updateTeacher, deleteTeacher,
      addBatch, updateBatch, deleteBatch,
      addFee, updateFee, deleteFee,
      markAttendance, markTeacherAttendance,
      addExam, updateExam, deleteExam, submitExamSubmission, gradeExamSubmission,
      addAnnouncement, updateAnnouncement, deleteAnnouncement,
      addStudyMaterial, updateStudyMaterial, deleteStudyMaterial,
      addPerformance, updatePerformance, deletePerformance,
      addSalary, updateSalary, deleteSalary,
      addTeacherPerformance, updateTeacherPerformance, deleteTeacherPerformance,
      markNotificationAsRead,
      submitTeacherReview, deleteTeacherReview,
      leads, approveLead,
      seedDatabase,
      user
    }}>

      {children}
    </CMSContext.Provider>
  );
}

export function useCMS() {
  const context = useContext(CMSContext);
  if (context === undefined) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
}
