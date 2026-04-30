import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CMSProvider } from './context/CMSContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Students } from './pages/Students';
import { Teachers } from './pages/Teachers';
import { Batches } from './pages/Batches';
import { Fees } from './pages/Fees';
import { Attendance } from './pages/Attendance';
import { Exams } from './pages/Exams';
import { Communication } from './pages/Communication';
import { StudyMaterials } from './pages/StudyMaterials';
import { Login } from './pages/Login';
import { SuperAdminLogin } from './pages/SuperAdminLogin';
import { Chatbot } from './pages/Chatbot';
import { Reports } from './pages/Reports';
import { Courses } from './pages/Courses';
import { Payments } from './pages/Payments';
import { AIFeatures } from './pages/AIFeatures';
import { Automation } from './pages/Automation';
import { SuperAdmin } from './pages/SuperAdmin';
import { Visitors } from './pages/Visitors';
import { ReceptionistDashboard } from './pages/ReceptionistDashboard';
import { Salaries } from './pages/Salaries';
import { Settings } from './pages/Settings';
import { ResetPassword } from './pages/ResetPassword';
import { AccountCreationCenter } from './pages/AccountCreationCenter';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  instituteId?: string;
  instituteName?: string;
  teacherId?: string;
  studentId?: string;
  mustChangePassword?: boolean;
}

const RoleGuard = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: string[] }) => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return <Navigate to="/login" />;
  const user = JSON.parse(userStr);
  if (!allowedRoles.includes(user.role)) return <Navigate to="/" />;
  if (user.mustChangePassword) return <Navigate to="/reset-password" />;
  return <>{children}</>;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) return null;

  return (
    <CMSProvider user={user}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
          <Route path="/superadmin/login" element={!user || user.role !== 'superadmin' ? <SuperAdminLogin onLogin={handleLogin} /> : <Navigate to="/superadmin" />} />
          <Route path="/reset-password" element={user?.mustChangePassword ? <ResetPassword /> : <Navigate to="/" />} />
          
          <Route path="/" element={user ? <Layout user={user} onLogout={handleLogout} /> : <Navigate to="/login" />}>
            <Route index element={<Dashboard />} />
            <Route path="students" element={<RoleGuard allowedRoles={['admin', 'teacher']}><Students /></RoleGuard>} />
            <Route path="teachers" element={<RoleGuard allowedRoles={['admin']}><Teachers /></RoleGuard>} />
            <Route path="batches" element={<RoleGuard allowedRoles={['admin', 'teacher']}><Batches /></RoleGuard>} />
            <Route path="fees" element={<RoleGuard allowedRoles={['admin', 'student', 'parent']}><Fees /></RoleGuard>} />
            <Route path="attendance" element={<RoleGuard allowedRoles={['admin', 'teacher']}><Attendance /></RoleGuard>} />
            <Route path="exams" element={<RoleGuard allowedRoles={['admin', 'teacher', 'student']}><Exams /></RoleGuard>} />
            <Route path="communication" element={<RoleGuard allowedRoles={['admin']}><Communication /></RoleGuard>} />
            <Route path="study-materials" element={<RoleGuard allowedRoles={['admin', 'teacher', 'student']}><StudyMaterials /></RoleGuard>} />
            <Route path="chatbot" element={<Chatbot />} />
            <Route path="reports" element={<RoleGuard allowedRoles={['admin']}><Reports /></RoleGuard>} />
            <Route path="courses" element={<RoleGuard allowedRoles={['admin', 'student']}><Courses /></RoleGuard>} />
            <Route path="payments" element={<RoleGuard allowedRoles={['admin']}><Payments /></RoleGuard>} />
            <Route path="ai-features" element={<AIFeatures />} />
            <Route path="automation" element={<RoleGuard allowedRoles={['admin']}><Automation /></RoleGuard>} />
            <Route path="superadmin" element={<RoleGuard allowedRoles={['superadmin']}><SuperAdmin /></RoleGuard>} />
            <Route path="platform-admin" element={<Navigate to="/superadmin" replace />} />
            <Route path="visitors" element={<RoleGuard allowedRoles={['admin', 'receptionist']}><Visitors /></RoleGuard>} />
            <Route path="reception/*" element={<RoleGuard allowedRoles={['admin', 'receptionist']}><ReceptionistDashboard /></RoleGuard>} />
            <Route path="salaries" element={<RoleGuard allowedRoles={['admin', 'teacher']}><Salaries /></RoleGuard>} />
            <Route path="settings" element={<RoleGuard allowedRoles={['admin', 'superadmin']}><Settings /></RoleGuard>} />
            <Route path="account-creation" element={<RoleGuard allowedRoles={['admin']}><AccountCreationCenter /></RoleGuard>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CMSProvider>
  );
}
