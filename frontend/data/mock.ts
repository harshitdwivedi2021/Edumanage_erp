import { Student, Teacher, Batch, FeeRecord, AttendanceRecord } from '../types';

export const mockStudents: Student[] = [
  { id: 's1', name: 'Alice Johnson', email: 'alice@example.com', phone: '555-0101', enrollmentDate: '2025-01-15', status: 'active', batchIds: ['b1', 'b2'] },
  { id: 's2', name: 'Bob Smith', email: 'bob@example.com', phone: '555-0102', enrollmentDate: '2025-02-01', status: 'active', batchIds: ['b1'] },
  { id: 's3', name: 'Charlie Brown', email: 'charlie@example.com', phone: '555-0103', enrollmentDate: '2025-03-10', status: 'inactive', batchIds: [] },
  { id: 's4', name: 'Diana Prince', email: 'diana@example.com', phone: '555-0104', enrollmentDate: '2025-04-20', status: 'active', batchIds: ['b3'] },
  { id: 's5', name: 'Evan Wright', email: 'evan@example.com', phone: '555-0105', enrollmentDate: '2025-05-05', status: 'active', batchIds: ['b2', 'b3'] },
];

export const mockTeachers: Teacher[] = [
  { id: 't1', name: 'Dr. Alan Turing', email: 'alan@example.com', phone: '555-0201', subject: 'Mathematics', status: 'active' },
  { id: 't2', name: 'Marie Curie', email: 'marie@example.com', phone: '555-0202', subject: 'Physics', status: 'active' },
  { id: 't3', name: 'Isaac Newton', email: 'isaac@example.com', phone: '555-0203', subject: 'Calculus', status: 'inactive' },
];

export const mockBatches: Batch[] = [
  { id: 'b1', name: 'Batch A', course: 'Class 10 Maths', teacherId: 't1', schedule: 'Mon, Wed 10:00 AM', capacity: 20, enrolled: 15 },
  { id: 'b2', name: 'Batch B', course: 'Python Programming', teacherId: 't2', schedule: 'Tue, Thu 2:00 PM', capacity: 15, enrolled: 10 },
  { id: 'b3', name: 'Batch C', course: 'Calculus 101', teacherId: 't1', schedule: 'Fri 9:00 AM', capacity: 30, enrolled: 25 },
];

export const mockFees: FeeRecord[] = [
  { id: 'f1', studentId: 's1', title: 'Installment 1', amount: 5000, dueDate: '2026-03-01', status: 'paid', paymentDate: '2026-02-28' },
  { id: 'f2', studentId: 's2', title: 'Full Course Fee', amount: 15000, dueDate: '2026-03-01', status: 'pending' },
  { id: 'f3', studentId: 's4', title: 'Installment 1', amount: 6000, dueDate: '2026-02-15', status: 'overdue' },
  { id: 'f4', studentId: 's5', title: 'Registration Fee', amount: 5500, dueDate: '2026-04-01', status: 'pending' },
];

export const mockAttendance: AttendanceRecord[] = [
  { id: 'a1', batchId: 'b1', date: '2026-03-02', presentStudentIds: ['s1', 's2'] },
  { id: 'a2', batchId: 'b2', date: '2026-03-03', presentStudentIds: ['s1', 's5'] },
];
