import express from 'express';
import { createServer as createViteServer } from 'vite';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Config
import { connectDB } from './config/db';

// Route imports - each frontend page has its backend route file
import authRoutes from './routes/authRoutes';
import superAdminRoutes from './routes/superAdminRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import studentRoutes from './routes/studentRoutes';
import teacherRoutes from './routes/teacherRoutes';
import batchRoutes from './routes/batchRoutes';
import courseRoutes from './routes/courseRoutes';
import feeRoutes from './routes/feeRoutes';
import paymentRoutes from './routes/paymentRoutes';
import attendanceRoutes from './routes/attendanceRoutes';
import teacherAttendanceRoutes from './routes/teacherAttendanceRoutes';
import examRoutes from './routes/examRoutes';
import announcementRoutes from './routes/announcementRoutes';
import studyMaterialRoutes from './routes/studyMaterialRoutes';
import performanceRoutes from './routes/performanceRoutes';
import salaryRoutes from './routes/salaryRoutes';
import teacherPerformanceRoutes from './routes/teacherPerformanceRoutes';
import visitorRoutes from './routes/visitorRoutes';
import chatbotRoutes from './routes/chatbotRoutes';
import aiRoutes from './routes/aiRoutes';
import automationRoutes from './routes/automationRoutes';
import whatsappRoutes from './routes/whatsappRoutes';
import seedRoutes from './routes/seedRoutes';
import userManagementRoutes from './routes/userManagementRoutes';
import leadRoutes from './routes/leadRoutes';
import notificationRoutes from './routes/notificationRoutes';
import teacherReviewRoutes from './routes/teacherReviewRoutes';
import instituteRoutes from './routes/instituteRoutes';


dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// DB connection check middleware
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database not connected. Please configure MONGODB_URI.' });
  }
  next();
});

// ─── API Routes ───────────────────────────────────────────────
// Auth (Login.tsx / SuperAdminLogin.tsx)
app.use('/api/auth', authRoutes);

// Super Admin (SuperAdmin.tsx)
app.use('/api/super-admin', superAdminRoutes);

// Dashboard (Dashboard.tsx)
app.use('/api/dashboard', dashboardRoutes);

// Students (Students.tsx)
app.use('/api/students', studentRoutes);

// Teachers (Teachers.tsx)
app.use('/api/teachers', teacherRoutes);

// Batches (Batches.tsx)
app.use('/api/batches', batchRoutes);

// Courses (Courses.tsx)
app.use('/api/courses', courseRoutes);

// Fees (Fees.tsx)
app.use('/api/fees', feeRoutes);

// Payments (Payments.tsx)
app.use('/api/payments', paymentRoutes);

// Attendance (Attendance.tsx)
app.use('/api/attendance', attendanceRoutes);
app.use('/api/teacher-attendance', teacherAttendanceRoutes);

// Exams (Exams.tsx)
app.use('/api/exams', examRoutes);

// Communication (Communication.tsx)
app.use('/api/announcements', announcementRoutes);

// Study Materials (StudyMaterials.tsx)
app.use('/api/study-materials', studyMaterialRoutes);

// Performance & Salary (internal)
app.use('/api/performance', performanceRoutes);
app.use('/api/salary', salaryRoutes);
app.use('/api/teacher-performance', teacherPerformanceRoutes);

// Visitors (Visitors.tsx)
app.use('/api/visitors', visitorRoutes);

// AI Chatbot (Chatbot.tsx)
app.use('/api/chatbot', chatbotRoutes);

// AI Features (AIFeatures.tsx)
app.use('/api/ai', aiRoutes);

// Automation (Automation.tsx)
app.use('/api/automation', automationRoutes);

// WhatsApp Notifications
app.use('/api/notify', whatsappRoutes);

// Seed Database (admin/principal only)
app.use('/api/seed', seedRoutes);

// User Management (Admin creates teacher/student/parent/receptionist)
app.use('/api/user-management', userManagementRoutes);

// Lead Management
app.use('/api/leads', leadRoutes);

// Notifications
app.use('/api/notifications', notificationRoutes);

// Teacher Reviews
app.use('/api/teacher-reviews', teacherReviewRoutes);
app.use('/api/institutes', instituteRoutes);


// ─── Vite Dev Server ──────────────────────────────────────────
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();