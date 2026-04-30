import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { 
  Users, GraduationCap, CalendarDays, IndianRupee, 
  Database, BookOpen, ClipboardCheck, UserPlus, 
  Plus, CreditCard, TrendingUp, Clock, 
  ArrowUpRight, Star, AlertCircle, CheckCircle, 
  X, FileText, Building2, Download
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

function getUser(): any {
  try {
    const stored = localStorage.getItem('user');
    if (stored) return JSON.parse(stored);
  } catch {}
  return { role: 'student', id: '1' };
}

import { leadApi, userManagementApi } from '../services/api';
import { Lead, Student } from '../types';

const PIE_COLORS = ['var(--color-navy)', 'var(--color-steel)', 'var(--color-gold)', '#e67e22', '#16a34a'];
const ABUSE_WORDS = ['stupid', 'idiot', 'dumb', 'hate', 'terrible', 'awful', 'trash']; // Mock blocklist

export function Dashboard() {
  const { students, teachers, batches, fees, loading, seedDatabase, submitTeacherReview, leads, approveLead } = useCMS();
  const user = getUser();
  const role = user.role;
  const userId = user.id;

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedTeacherForReview, setSelectedTeacherForReview] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const navigate = useNavigate();

  React.useEffect(() => {
    if (role === 'receptionist') {
      navigate('/reception');
    } else if (role === 'superadmin') {
      navigate('/superadmin');
    }
  }, [role, navigate]);

  const handleApproveAdmission = async (lead: Lead) => {
    if (!window.confirm(`Approve admission for ${lead.name}? This will auto-create their student account.`)) return;
    try {
      await approveLead(lead.id);
      alert(`Admission approved! ${lead.name} is now a student.`);
    } catch (err: any) {
      alert(err.message || 'Failed to convert lead to admission');
    }
  };

  const handleRejectAdmission = async (leadId: string) => {
    if (!window.confirm("Reject this admission request?")) return;
    try {
      await leadApi.updateStatus(leadId, 'Rejected');
      // No global updateStatus in context yet, so we'll just wait for the next fetch or call fetchData
      // For now, let's assume we refresh.
      alert("Lead rejected.");
    } catch (err: any) {
      alert(err.message || 'Failed to reject lead');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--color-gold)' }}></div>
      </div>
    );
  }

  const totalRevenue = fees.filter(f => f.status === 'paid').reduce((acc, f) => acc + f.amount, 0);
  const pendingFees = fees.filter(f => f.status === 'pending' || f.status === 'overdue').reduce((acc, f) => acc + f.amount, 0);
  const todayRevenue = fees.filter(f => {
    if (f.status !== 'paid' || !f.paymentDate) return false;
    const d = new Date(f.paymentDate);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).reduce((acc, f) => acc + f.amount, 0);

  const canSeeRevenue = role === 'admin';
  const canSeeTeachers = role === 'admin';
  const canSeeStudents = ['admin', 'teacher'].includes(role);
  const canSeeBatches = ['admin', 'teacher'].includes(role);
  const canSeedDB = role === 'admin';
  const isAdmin = role === 'admin';

  // Stat cards — redesigned with gradient accent tops
  const statCards: { name: string; value: string | number; icon: any; accent: string; change?: string }[] = [];
  if (canSeeStudents) statCards.push({ name: 'Total Students', value: students.length, icon: Users, accent: 'stat-card-blue', change: '+12%' });
  if (canSeeTeachers) statCards.push({ name: 'Total Teachers', value: teachers.length, icon: GraduationCap, accent: 'stat-card-purple' });
  if (canSeeBatches) statCards.push({ name: 'Active Batches', value: batches.length, icon: CalendarDays, accent: 'stat-card-gold' });
  if (canSeeRevenue) {
    statCards.push({ name: "Today's Revenue", value: `₹${todayRevenue.toLocaleString()}`, icon: TrendingUp, accent: 'stat-card-green', change: '' });
    statCards.push({ name: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: IndianRupee, accent: 'stat-card-green' });
  }

  if (role === 'student' || role === 'parent') {
    const myPaid = fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0);
    const myPending = fees.filter(f => f.status !== 'paid').reduce((s, f) => s + f.amount, 0);
    statCards.push({ name: 'Fees Paid', value: `₹${myPaid.toLocaleString()}`, icon: IndianRupee, accent: 'stat-card-green' });
    statCards.push({ name: 'Fees Pending', value: `₹${myPending.toLocaleString()}`, icon: IndianRupee, accent: 'stat-card-gold' });
  }

  // Revenue chart data
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueData = monthNames.map((name, i) => ({
    name,
    revenue: fees
      .filter(f => f.status === 'paid' && f.paymentDate && new Date(f.paymentDate).getMonth() === i)
      .reduce((sum, f) => sum + f.amount, 0),
  }));

  // Enrollment by batch (Pie chart)
  const batchEnrollment = batches.map(b => ({
    name: b.name,
    value: students.filter(s => s.batchId === b.id).length || 1,
  })).filter(b => b.value > 0);

  // Monthly enrollment trend (Area chart)
  const enrollmentTrend = monthNames.map((name, i) => ({
    name,
    students: students.filter(s => {
      if (!s.enrollmentDate) return i === 0;
      return new Date(s.enrollmentDate).getMonth() === i;
    }).length,
  }));

  const roleLabel: Record<string, string> = {
    admin: 'Institute Admin',
    teacher: 'Teacher Dashboard',
    student: 'My Dashboard',
    parent: 'Parent Dashboard',
    receptionist: 'Reception',
  };

  // Pre-calculate assigned teachers for students
  let studentTeachers: any[] = [];
  if (role === 'student') {
    const currentStudent = students.find(s => s.id === userId);
    if (currentStudent) {
      const studentBatches = batches.filter(b => currentStudent.batchIds?.includes(b.id));
      studentTeachers = teachers.filter(t => studentBatches.some(b => b.teacherId === t.id));
    }
  }

  const handleSubmitReview = async () => {
    if (!selectedTeacherForReview) return;
    
    setReviewSubmitting(true);
    try {
      await submitTeacherReview({
        teacherId: selectedTeacherForReview.id,
        rating: reviewRating,
        feedback: reviewFeedback
      });
      alert("Review submitted successfully. Thank you for your feedback!");
      setReviewModalOpen(false);
      setReviewFeedback('');
      setReviewRating(5);
    } catch (err: any) {
      alert(err.message || "Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text">{roleLabel[role] || 'Dashboard Overview'}</h1>
          <div className="text-xs font-medium mt-1" style={{ color: 'var(--text-muted)' }}>
            <Clock className="w-3 h-3 inline mr-1" />
            Last updated: {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
        {canSeedDB && (
          <button 
            onClick={seedDatabase}
            className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-xl btn-outline"
          >
            <Database className="w-4 h-4 mr-2" style={{ color: 'var(--color-steel)' }} />
            Seed Database
          </button>
        )}
      </div>

      {/* Stat Cards */}
      {statCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {statCards.map((stat, i) => (
            <div key={stat.name} className={`stat-card ${stat.accent} animate-fade-in`} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center icon-gradient-${
                  stat.accent.includes('blue') ? 'blue' :
                  stat.accent.includes('purple') ? 'purple' :
                  stat.accent.includes('green') ? 'green' : 'gold'
                }`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                {stat.change && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: '#10b981',
                  }}>
                    <ArrowUpRight className="w-3 h-3 inline" /> {stat.change}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{stat.name}</p>
              <p className="text-xl font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions — Admin only */}
      {isAdmin && (
        <div className="card p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>Quick Actions</h3>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Account Creation', icon: UserPlus, href: '/account-creation', gradient: 'icon-gradient-purple' },
              { label: 'Add Batch', icon: Plus, href: '/batches', gradient: 'icon-gradient-gold' },
              { label: 'Record Payment', icon: CreditCard, href: '/fees', gradient: 'icon-gradient-green' },
              { label: 'Bulk Credentials PDF', icon: FileText, href: '#', gradient: 'icon-gradient-navy' },
            ].map(action => (
              <button 
                key={action.label} 
                onClick={(e) => { 
                   if(action.label.includes('PDF')) { 
                      alert('Generating Credentials PDF for all staff and students...'); 
                   } else {
                      navigate(action.href);
                   }
                }}
                className={`inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-semibold text-white hover-lift ${action.gradient}`}
                style={{ boxShadow: 'var(--shadow-md)' }}>
                <action.icon className="w-4 h-4 mr-2" />
                {action.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Bar Chart */}
        {canSeeRevenue && (
          <div className="lg:col-span-2 card p-5">
            <h2 className="text-sm font-bold mb-4 pb-2" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>Revenue Overview</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                   <Bar dataKey="revenue" fill="var(--color-navy)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Enrollment Pie Chart */}
        {canSeeBatches && batchEnrollment.length > 0 && (
          <div className="card p-5">
            <h2 className="text-sm font-bold mb-4 pb-2" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>Students by Batch</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={batchEnrollment}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {batchEnrollment.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '12px', borderRadius: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div className="flex flex-wrap gap-2 mt-2 justify-center">
              {batchEnrollment.slice(0, 5).map((b, i) => (
                <span key={b.name} className="flex items-center gap-1 text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  <span className="w-2 h-2 rounded-full inline-block" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}></span>
                  {b.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Second Row: Enrollment Trend + Recent Enrollments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Student Strength Trend */}
        {canSeeStudents && (
          <div className="lg:col-span-2 card p-5">
            <h2 className="text-sm font-bold mb-4 pb-2" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>Student Enrollment Trend</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={enrollmentTrend}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6B8EAE" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#6B8EAE" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} stroke="var(--text-muted)" fontSize={11} />
                  <YAxis axisLine={false} tickLine={false} stroke="var(--text-muted)" fontSize={11} />
                  <Tooltip
                    contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '12px', borderRadius: '12px' }}
                  />
                  <Area type="monotone" dataKey="students" stroke="#6B8EAE" strokeWidth={2.5} fill="url(#areaGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Recent Enrollments */}
        {canSeeStudents && (
          <div className="card p-5">
            <h2 className="text-sm font-bold mb-4 pb-2" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>Recent Enrollments</h2>
            <div className="space-y-3">
              {students.slice(-5).reverse().map((student, i) => (
                <div key={student.id} className="flex items-center justify-between py-1.5 animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="flex items-center">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-xs" style={{
                      background: `linear-gradient(135deg, ${PIE_COLORS[i % PIE_COLORS.length]}, ${PIE_COLORS[(i + 1) % PIE_COLORS.length]})`,
                    }}>
                      {student.name.charAt(0)}
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{student.name}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{student.email}</p>
                    </div>
                  </div>
                  <span className="badge-pill" style={student.status === 'active' ? {
                    background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)',
                  } : {
                    background: 'var(--bg-surface-hover)', color: 'var(--text-muted)', border: '1px solid var(--border-color)',
                  }}>
                    {student.status}
                  </span>
                </div>
              ))}
              {students.length === 0 && (
                <div className="text-center text-sm py-4" style={{ color: 'var(--text-muted)' }}>No students yet</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Student / Parent Quick Access */}
      {(role === 'student' || role === 'parent') && (
        <div className="card p-6">
          <h2 className="text-sm font-bold mb-4 pb-2" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>Quick Access</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {role === 'student' && (
              <>
                {[
                  { label: 'My Fees', icon: IndianRupee, href: '/fees', grad: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' },
                  { label: 'Exams', icon: ClipboardCheck, href: '/exams', grad: 'linear-gradient(135deg, var(--color-steel), var(--color-gold))' },
                  { label: 'Study Materials', icon: BookOpen, href: '/study-materials', grad: 'linear-gradient(135deg, var(--color-gold), #e67e22)' },
                  { label: 'Courses', icon: GraduationCap, href: '/courses', grad: 'linear-gradient(135deg, #16a34a, #22c55e)' },
                ].map(item => (
                  <a key={item.label} href={item.href} className="flex flex-col items-center p-5 rounded-2xl hover-lift card-interactive" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)' }}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2" style={{ background: item.grad }}>
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{item.label}</span>
                  </a>
                ))}
              </>
            )}
            {role === 'parent' && (
              <>
                {[
                  { label: 'Fees', icon: IndianRupee, href: '/fees', grad: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' },
                  { label: 'Chatbot', icon: BookOpen, href: '/chatbot', grad: 'linear-gradient(135deg, var(--color-steel), var(--color-gold))' },
                ].map(item => (
                  <a key={item.label} href={item.href} className="flex flex-col items-center p-5 rounded-2xl hover-lift card-interactive" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)' }}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2" style={{ background: item.grad }}>
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{item.label}</span>
                  </a>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {/* Pending Fees Alert — Admin */}
      {canSeeRevenue && pendingFees > 0 && (
        <div className="card p-4 flex items-center justify-between" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mr-3 icon-gradient" style={{
              background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
            }}>
              <IndianRupee className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Pending Fees</p>
              <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                ₹{pendingFees.toLocaleString()} in outstanding payments
              </p>
            </div>
          </div>
          <a href="/fees" className="text-xs font-bold px-3 py-1.5 rounded-lg transition-colors" style={{
            background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)'
          }}>
            View Details →
          </a>
        </div>
      )}

      {/* Admission Requests — Admin Only */}
      {isAdmin && leads.filter(l => l.status === 'Admission Requested').length > 0 && (
        <div className="card p-6">
           <div className="flex justify-between items-center mb-4 pb-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <AlertCircle className="w-4 h-4 text-blue-500" /> 
                Pending Admission Requests
              </h2>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {leads.filter(l => l.status === 'Admission Requested').map(lead => (
                <div key={lead.id} className="p-4 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                  <div className="mb-3">
                    <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{lead.name}</h3>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{lead.phone} • {lead.courseOfInterest}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleApproveAdmission(lead)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-bold text-white transition-opacity hover:opacity-90"
                      style={{ background: '#10b981' }}
                    >
                      Approve
                    </button>
                    <button 
                      onClick={() => handleRejectAdmission(lead.id)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
             ))}
           </div>
        </div>
      )}

      {/* Teacher Review Section (Student Only) */}
      {role === 'student' && studentTeachers.length > 0 && (
        <div className="card p-6">
          <h2 className="text-sm font-bold mb-4 pb-2" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>Review My Teachers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {studentTeachers.map(teacher => (
              <div key={teacher.id} className="p-4 rounded-2xl flex flex-col justify-between" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                <div>
                  <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{teacher.name}</h3>
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{teacher.subject}</p>
                </div>
                <button 
                  onClick={() => {
                    setSelectedTeacherForReview(teacher);
                    setReviewFeedback('');
                    setReviewRating(5);
                    setReviewModalOpen(true);
                  }}
                  className="mt-4 w-full py-2 rounded-xl text-xs font-bold inline-flex justify-center items-center transition-opacity hover:opacity-90 text-white"
                  style={{ background: 'var(--color-navy)' }}
                >
                  <Star className="w-3.5 h-3.5 mr-1.5 fill-current" /> Rate Teacher
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalOpen && selectedTeacherForReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md overflow-hidden flex flex-col" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)' }}>
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center">
                <Star className="w-4 h-4 mr-2" />
                Submit Review
              </h2>
              <button 
                onClick={() => setReviewModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5 space-y-5">
              <div className="text-center">
                <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{selectedTeacherForReview.name}</p>
                <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-secondary)' }}>{selectedTeacherForReview.subject}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2 text-center" style={{ color: 'var(--text-secondary)' }}>Rating</label>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-2 rounded-full hover:bg-[var(--bg-surface-hover)] transition-colors border-none bg-transparent"
                    >
                      <Star className={`w-8 h-8 ${star <= reviewRating ? 'fill-[var(--color-gold)] text-[var(--color-gold)]' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Feedback (Optional)</label>
                <textarea 
                  value={reviewFeedback}
                  onChange={(e) => setReviewFeedback(e.target.value)}
                  placeholder="Share your experience..."
                  rows={4}
                  className="w-full px-3 py-2 rounded-xl text-sm resize-none"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                ></textarea>
                <p className="text-[10px] mt-1.5 text-right font-semibold" style={{ color: 'var(--text-muted)' }}>
                  Reviews are moderated. Please maintain a respectful tone.
                </p>
              </div>

              <div className="pt-4 flex justify-end gap-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button 
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl"
                  style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSubmitReview}
                  disabled={reviewSubmitting || !reviewFeedback.trim()}
                  className="btn-gradient px-6 py-2 text-sm font-bold rounded-xl flex items-center justify-center disabled:opacity-50"
                  style={{ minWidth: '130px' }}
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
