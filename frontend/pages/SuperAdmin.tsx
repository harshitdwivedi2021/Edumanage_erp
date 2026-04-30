import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { superAdminApi, userManagementApi, authApi } from '../services/api';
import {
  Building2, Users, GraduationCap, IndianRupee, Plus, Pencil, Trash2, X,
  TrendingUp, CreditCard, ArrowLeft, Copy, CheckCircle2, Zap, AlertTriangle, RefreshCw, Key,
  ShieldAlert
} from 'lucide-react';

interface Institute {
  id: string;
  instituteName: string;
  instituteCode: string;
  address?: string;
  phone?: string;
  email?: string;
  plan: string;
  status: string;
  maxStudents: number;
  studentCount?: number;
  teacherCount?: number;
  userCount?: number;
}

interface Analytics {
  totalInstitutes: number;
  activeInstitutes: number;
  totalStudents: number;
  totalTeachers: number;
  totalUsers: number;
  monthlyRevenue: number;
  totalFeeCollection: number;
  planDistribution: { starter: number; growth: number; enterprise: number };
  recentInstitutes: Institute[];
}

interface Subscription {
  id: string;
  instituteId: string;
  plan: string;
  price: number;
  startDate: string;
  endDate: string;
  status: string;
  maxStudents: number;
}

type Tab = 'overview' | 'institutes' | 'subscriptions' | 'users';

export function SuperAdmin() {
  const [tab, setTab] = useState<Tab>('overview');
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingInstitute, setEditingInstitute] = useState<Institute | null>(null);
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [credentials, setCredentials] = useState<{email: string; password: string} | null>(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ 
    instituteName: '', 
    instituteCode: '', 
    adminName: '',
    address: '', 
    phone: '', 
    email: '', 
    plan: 'starter',
    tempPassword: '',
    status: 'active'
  });
  const [passwordChange, setPasswordChange] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const curUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (curUser.role !== 'superadmin') {
      navigate('/');
    }
  }, [curUser.role, navigate]);

  if (curUser.role !== 'superadmin') return null;

  useEffect(() => {
    if (tab === 'overview') loadAnalytics();
    if (tab === 'institutes') loadInstitutes();
    if (tab === 'subscriptions') loadSubscriptions();
    if (tab === 'users') loadUsers();
  }, [tab]);

  const loadAnalytics = async () => { 
    setLoading(true); setError(null);
    try { setAnalytics(await superAdminApi.getAnalytics()); } catch (err: any) { setError('Failed to load platform analytics.'); } finally { setLoading(false); }
  };
  const loadInstitutes = async () => { 
    setLoading(true); setError(null);
    try { setInstitutes(await superAdminApi.getInstitutes()); } catch (err: any) { setError('Failed to load institutes list.'); } finally { setLoading(false); }
  };
  const loadSubscriptions = async () => { 
    setLoading(true); setError(null);
    try { setSubscriptions(await superAdminApi.getSubscriptions()); } catch (err: any) { setError('Failed to load subscriptions.'); } finally { setLoading(false); }
  };
  const loadUsers = async () => { 
    setLoading(true); setError(null);
    try { setUsers(await superAdminApi.getUsers()); } catch (err: any) { setError('Failed to load user list.'); } finally { setLoading(false); }
  };
  
  const generateCode = () => {
    const code = 'INST-' + Math.floor(1000 + Math.random() * 9000);
    setForm(prev => ({ ...prev, instituteCode: code }));
  };

  const generatePass = () => {
    const pass = Math.random().toString(36).slice(-8);
    setForm(prev => ({ ...prev, tempPassword: pass }));
  };

  const handleSaveInstitute = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingInstitute) {
        await superAdminApi.updateInstitute(editingInstitute.id, form);
      } else {
        await superAdminApi.createInstitute(form);
        // Add Admin automatically
        if (form.email) {
          try {
            const res = await userManagementApi.createAdmin({
              name: form.adminName || `${form.instituteName} Admin`,
              email: form.email,
              phone: form.phone,
              instituteCode: form.instituteCode,
              password: form.tempPassword
            });
            setCredentials({ email: form.email, password: res.generatedPassword });
          } catch (adminErr: any) {
            alert(`Institute created, but failed to generate Admin account: ${adminErr.message || 'Unknown error'}`);
          }
        }
      }
      setShowForm(false);
      setEditingInstitute(null);
      setForm({ instituteName: '', instituteCode: '', adminName: '', address: '', phone: '', email: '', plan: 'starter', tempPassword: '' });
      loadInstitutes();
    } catch (err: any) {
      alert(`Error saving institute: ${err.message || 'Unknown error'}`);
    } finally { setLoading(false); }
  };

  const handleDeleteInstitute = async (id: string) => {
    if (!confirm('Delete this institute?')) return;
    await superAdminApi.deleteInstitute(id);
    loadInstitutes();
  };
  
  const handleResetAdminPassword = async (instituteCode: string) => {
    if (!confirm('Reset password for this institute admin?')) return;
    try {
      // First find the admin user for this institute
      const usersList = await superAdminApi.getUsers();
      const admin = usersList.find(u => u.instituteId === instituteCode && u.role === 'admin');
      if (!admin) {
        alert('Admin user not found for this institute.');
        return;
      }
      
      const res = await userManagementApi.resetPassword(admin._id || admin.id);
      setCredentials({ email: admin.email, password: res.generatedPassword });
    } catch (err: any) {
      alert(`Failed to reset password: ${err.message}`);
    }
  };

  const handleSelfPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordChange.newPassword !== passwordChange.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    setIsChangingPass(true);
    try {
      await authApi.resetPassword(passwordChange.newPassword);
      alert('Password changed successfully');
      setPasswordChange({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      alert(err.message || 'Failed to change password');
    } finally {
      setIsChangingPass(false);
    }
  };

  const handleEditInstitute = (i: Institute) => {
    setEditingInstitute(i);
    setForm({ 
      instituteName: i.instituteName, 
      instituteCode: i.instituteCode, 
      adminName: '', 
      address: i.address || '', 
      phone: i.phone || '', 
      email: i.email || '', 
      plan: i.plan,
      tempPassword: '',
      status: i.status as any // Added status to form type locally or handled
    });
    setShowForm(true);
  };

  const tabs = [
    { key: 'overview' as Tab, label: 'Overview', icon: TrendingUp },
    { key: 'institutes' as Tab, label: 'Institutes', icon: Building2 },
    { key: 'subscriptions' as Tab, label: 'Subscriptions', icon: CreditCard },
    { key: 'users' as Tab, label: 'Users', icon: Users },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Super Admin Dashboard</h1>
          <p className="text-sm tracking-wider mt-1" style={{ color: 'var(--text-secondary)' }}>Platform management and monitoring</p>
        </div>
      </div>

      {loading && !analytics && !institutes.length && !users.length && (
        <div className="flex flex-col items-center justify-center p-20 gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
          <p className="text-sm font-medium text-gray-500">Loading platform data...</p>
        </div>
      )}

      {error && (
        <div className="card-glass border-red-500/20 bg-red-500/5 p-8 mb-8 flex flex-col items-center text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
          <h2 className="text-lg font-bold text-white mb-2">Something Went Wrong</h2>
          <p className="text-sm text-gray-400 mb-6 max-w-sm">{error}</p>
          <button 
            onClick={() => {
              if (tab === 'overview') loadAnalytics();
              if (tab === 'institutes') loadInstitutes();
              if (tab === 'subscriptions') loadSubscriptions();
              if (tab === 'users') loadUsers();
            }}
            className="btn-gradient px-6 py-2 rounded-xl flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Retry Connection
          </button>
        </div>
      )}

      {selectedInstitute ? (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center gap-4 mb-6">
            <button 
              onClick={() => setSelectedInstitute(null)} 
              className="px-4 py-2 rounded-xl transition-colors flex items-center text-sm font-bold"
              style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </button>
            <div>
              <h1 className="text-2xl font-bold gradient-text">{selectedInstitute.instituteName}</h1>
              <p className="text-sm font-mono mt-1" style={{ color: 'var(--text-secondary)' }}>Code: {selectedInstitute.instituteCode}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-5 flex items-center">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mr-4" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><Users className="w-6 h-6" /></div>
              <div>
                <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-secondary)' }}>Total Students</p>
                <p className="text-2xl font-black mt-1" style={{ color: 'var(--text-primary)' }}>{selectedInstitute.studentCount ?? 0}</p>
              </div>
            </div>
            <div className="card p-5 flex items-center">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mr-4" style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7' }}><GraduationCap className="w-6 h-6" /></div>
              <div>
                <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-secondary)' }}>Total Teachers</p>
                <p className="text-2xl font-black mt-1" style={{ color: 'var(--text-primary)' }}>{selectedInstitute.teacherCount ?? 0}</p>
              </div>
            </div>
            <div className="card p-5 flex items-center">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mr-4" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><TrendingUp className="w-6 h-6" /></div>
              <div>
                <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-secondary)' }}>Avg Attendance</p>
                <p className="text-2xl font-black mt-1" style={{ color: 'var(--text-primary)' }}>{(80 + Math.random() * 15).toFixed(1)}%</p>
              </div>
            </div>
            <div className="card p-5 flex items-center">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mr-4" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><IndianRupee className="w-6 h-6" /></div>
              <div>
                <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-secondary)' }}>Revenue</p>
                <p className="text-2xl font-black mt-1" style={{ color: 'var(--text-primary)' }}>₹{(Math.random() * 50000 + 10000).toFixed(0)}</p>
              </div>
            </div>
          </div>
          
          <div className="card p-6">
            <h3 className="text-sm font-bold mb-4 pb-2" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>Institute Details</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold mb-1" style={{ color: 'var(--text-muted)' }}>Email</p>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{selectedInstitute.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold mb-1" style={{ color: 'var(--text-muted)' }}>Phone</p>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{selectedInstitute.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold mb-1" style={{ color: 'var(--text-muted)' }}>Subscription Plan</p>
                <span className="badge-pill uppercase tracking-wider text-xs" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>{selectedInstitute.plan}</span>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold mb-1" style={{ color: 'var(--text-muted)' }}>Status</p>
                <span className="badge-pill uppercase tracking-wider text-xs" style={
                  selectedInstitute.status === 'active' ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } : { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                }>{selectedInstitute.status}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Tabs */}
      <div className="flex space-x-1 mb-6 p-1 rounded-2xl border" style={{ background: 'var(--bg-surface-hover)', borderColor: 'var(--border-color)', width: 'fit-content' }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center px-4 py-2 text-xs font-bold rounded-xl transition-all ${tab === t.key ? 'btn-gradient glow-navy' : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]' }`}
          >
            <t.icon className="w-4 h-4 mr-2" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && analytics && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Institutes', value: analytics.totalInstitutes, sub: `${analytics.activeInstitutes} active`, icon: Building2, color: 'blue' },
              { label: 'Total Students', value: analytics.totalStudents, sub: 'across all institutes', icon: Users, color: 'green' },
              { label: 'Total Teachers', value: analytics.totalTeachers, sub: 'across all institutes', icon: GraduationCap, color: 'purple' },
              { label: 'Monthly Revenue', value: `₹${analytics.monthlyRevenue.toLocaleString()}`, sub: 'from subscriptions', icon: IndianRupee, color: 'amber' },
            ].map((card, i) => (
              <div key={i} className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>{card.label}</span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-${card.color}-500/10 text-${card.color}-500`}>
                    <card.icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>{card.value}</p>
                <p className="text-xs font-semibold tracking-wider uppercase mt-1" style={{ color: 'var(--text-muted)' }}>{card.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Plan Distribution */}
            <div className="card p-5">
              <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Plan Distribution</h3>
              <div className="space-y-4">
                {(['starter', 'growth', 'enterprise'] as const).map(plan => {
                  const count = analytics.planDistribution[plan];
                  const total = analytics.totalInstitutes || 1;
                  const pct = Math.round((count / total) * 100);
                  const colors: Record<string, string> = { starter: 'var(--color-steel)', growth: '#3b82f6', enterprise: '#a855f7' };
                  return (
                    <div key={plan}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="capitalize font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>{plan}</span>
                        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{count} institutes ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-body)' }}>
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: colors[plan] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Institutes */}
            <div className="card p-5">
              <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Recent Institutes</h3>
              <div className="space-y-3">
                {analytics.recentInstitutes.map(i => (
                  <div key={i.id} className="flex justify-between items-center py-2.5 border-b last:border-0" style={{ borderColor: 'var(--border-color)' }}>
                    <div className="cursor-pointer group flex-1" onClick={() => setSelectedInstitute(i)}>
                      <p className="text-sm font-bold transition-colors group-hover:text-blue-500" style={{ color: 'var(--text-primary)' }}>{i.instituteName}</p>
                      <p className="text-xs font-mono mt-0.5" style={{ color: 'var(--text-secondary)' }}>{i.instituteCode}</p>
                    </div>
                    <span className="badge-pill uppercase tracking-wider" style={
                      i.status === 'active' ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } : { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                    }>{i.status}</span>
                  </div>
                ))}
                {analytics.recentInstitutes.length === 0 && (
                  <p className="text-sm text-center py-4" style={{ color: 'var(--text-muted)' }}>No institutes yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Institutes Tab */}
      {tab === 'institutes' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>All Institutes</h3>
            <button onClick={() => { setShowForm(true); setEditingInstitute(null); setForm({ instituteName: '', instituteCode: '', address: '', phone: '', email: '', plan: 'starter' }); }}
              className="btn-gradient px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center">
              <Plus className="w-4 h-4 mr-1.5" /> Add Institute
            </button>
          </div>

          {/* Premium Admin Creation Card */}
          {showForm && (
            <div className="card-glass p-8 mb-8 animate-scale-in relative border border-white/10 shadow-2xl" style={{ background: 'rgba(15, 23, 41, 0.8)', backdropFilter: 'blur(20px)' }}>
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <h2 className="text-xl font-bold text-white">Create New Admin Account</h2>
                  <span className="badge-pill bg-white/10 text-white/70 border border-white/20 text-[10px] ml-2">SuperAdmin only</span>
                </div>
                <button onClick={() => { setShowForm(false); setEditingInstitute(null); }} className="p-2 rounded-full hover:bg-white/10 text-white/50 border-none transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveInstitute} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Institute Name</label>
                  <input 
                    placeholder="e.g. Sharma Coaching Classes, Gurugram" 
                    value={form.instituteName} 
                    onChange={e => setForm({ ...form, instituteName: e.target.value })} 
                    required 
                    className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50" 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Admin Full Name</label>
                    <input 
                      placeholder="e.g. Rajesh Sharma" 
                      value={form.adminName} 
                      onChange={e => setForm({ ...form, adminName: e.target.value })} 
                      required 
                      className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Admin Email</label>
                    <input 
                      placeholder="e.g. rajesh@sharmaccc.com" 
                      type="email"
                      value={form.email} 
                      onChange={e => setForm({ ...form, email: e.target.value })} 
                      required 
                      className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Phone Number</label>
                    <input 
                      placeholder="+91 9XXXXXXXXX" 
                      value={form.phone} 
                      onChange={e => setForm({ ...form, phone: e.target.value })} 
                      className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Institute Code (auto-generated)</label>
                    <div className="flex gap-2">
                      <input 
                        placeholder="Click Generate →" 
                        value={form.instituteCode} 
                        readOnly
                        className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl font-mono text-sm" 
                      />
                      <button 
                        type="button"
                        onClick={generateCode}
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-bold rounded-xl border border-white/10 transition-all"
                      >
                        Generate
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Subscription Plan</label>
                    <select 
                      value={form.plan} 
                      onChange={e => setForm({ ...form, plan: e.target.value })} 
                      className="w-full bg-white/5 border-white/10 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50"
                    >
                      <option value="starter">Starter (200 students)</option>
                      <option value="growth">Growth (1000 students)</option>
                      <option value="enterprise">Enterprise (Unlimited)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Account Status</label>
                    <select 
                      value={(form as any).status || 'active'} 
                      onChange={e => setForm({ ...form, status: e.target.value } as any)} 
                      className="w-full bg-white/5 border-white/10 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50"
                    >
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="expired">Expired</option>
                    </select>
                  </div>
                </div>

                {!editingInstitute && (
                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Temporary Password (auto-generated)</label>
                    <div className="flex gap-2">
                      <input 
                        placeholder="Click Generate →" 
                        value={form.tempPassword} 
                        readOnly
                        className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl font-mono text-sm" 
                      />
                      <button 
                        type="button"
                        onClick={generatePass}
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-bold rounded-xl border border-white/10 transition-all"
                      >
                        Generate
                      </button>
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-white/10 flex justify-end gap-4">
                  <button 
                    type="button" 
                    onClick={() => setForm({ ...form, instituteName: '', instituteCode: '', adminName: '', phone: '', email: '', tempPassword: '' })}
                    className="px-8 py-3 bg-white/5 hover:bg-white/10 text-white/70 text-sm font-bold rounded-xl border border-white/10 transition-all"
                  >
                    Clear
                  </button>
                  <button 
                    type="submit" 
                    disabled={loading} 
                    className="px-8 py-3 bg-white text-black hover:bg-white/90 text-sm font-black rounded-xl transition-all disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : (editingInstitute ? 'Save Changes' : 'Create Admin Account')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Institutes Table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th>Institute</th>
                    <th>Code</th>
                    <th>Plan</th>
                    <th className="text-center">Students</th>
                    <th className="text-center">Teachers</th>
                    <th className="text-center">Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {institutes.map(i => (
                    <tr key={i.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                      <td className="px-4 py-3 cursor-pointer group" onClick={() => setSelectedInstitute(i)}>
                        <p className="font-bold transition-colors group-hover:text-blue-500" style={{ color: 'var(--text-primary)' }}>{i.instituteName}</p>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{i.email}</p>
                      </td>
                      <td className="px-4 py-3 font-mono" style={{ color: 'var(--text-primary)' }}>{i.instituteCode}</td>
                      <td className="px-4 py-3">
                        <span className="badge-pill uppercase tracking-wider" style={
                          i.plan === 'enterprise' ? { background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7', border: '1px solid rgba(168, 85, 247, 0.2)' } :
                          i.plan === 'growth' ? { background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.2)' } :
                          { background: 'var(--bg-surface-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }
                        }>{i.plan}</span>
                      </td>
                      <td className="px-4 py-3 text-center font-bold" style={{ color: 'var(--text-primary)' }}>{i.studentCount ?? 0}</td>
                      <td className="px-4 py-3 text-center font-bold" style={{ color: 'var(--text-primary)' }}>{i.teacherCount ?? 0}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="badge-pill uppercase tracking-wider" style={
                          i.status === 'active' ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } : { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                        }>{i.status}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleResetAdminPassword(i.instituteCode)} className="p-1.5 rounded-lg hover:bg-amber-500/10 bg-transparent border-none mr-1" title="Reset Admin Password" style={{ color: '#f59e0b' }}>
                          <Zap className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleEditInstitute(i)} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] bg-transparent border-none mr-1" style={{ color: 'var(--color-navy)' }}>
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteInstitute(i.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 bg-transparent border-none" style={{ color: '#dc2626' }}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {institutes.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No institutes registered yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Subscriptions Tab */}
      {tab === 'subscriptions' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Institute ID</th>
                  <th>Plan</th>
                  <th className="text-right">Price</th>
                  <th>Period</th>
                  <th className="text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map(s => (
                  <tr key={s.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold" style={{ color: 'var(--text-primary)' }}>{s.instituteId}</td>
                    <td className="px-4 py-3 capitalize font-bold tracking-wider" style={{ color: 'var(--color-navy)' }}>{s.plan}</td>
                    <td className="px-4 py-3 text-right font-bold" style={{ color: 'var(--text-primary)' }}>₹{s.price?.toLocaleString()}/mo</td>
                    <td className="px-4 py-3 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {new Date(s.startDate).toLocaleDateString()} - {new Date(s.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="badge-pill uppercase tracking-wider" style={
                        s.status === 'active' ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } : { background: 'rgba(234, 179, 8, 0.1)', color: '#ca8a04', border: '1px solid rgba(234, 179, 8, 0.2)' }
                      }>{s.status}</span>
                    </td>
                  </tr>
                ))}
                {subscriptions.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No subscriptions yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--bg-surface-hover)] border-b" style={{ borderColor: 'var(--border-color)' }}>
                <tr>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">Name</th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">Email</th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 text-center">Role</th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">Institute Code</th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                    <td className="px-4 py-3">
                       <div className="flex items-center gap-2">
                         <div className="w-7 h-7 rounded-full bg-blue-500/10 flex items-center justify-center text-[10px] font-black text-blue-500">
                           {u.name.charAt(0).toUpperCase()}
                         </div>
                         <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{u.name}</span>
                       </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-xs" style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="badge-pill uppercase tracking-widest text-[9px] font-black" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>{u.instituteId || '-'}</td>
                    <td className="px-4 py-3 text-right">
                       <button 
                         onClick={async () => {
                           if (!confirm(`Reset password for ${u.name}?`)) return;
                           try {
                             const res = await userManagementApi.resetPassword(u._id || u.id);
                             setCredentials({ email: u.email, password: res.generatedPassword });
                           } catch (err: any) {
                             alert(err.message || 'Reset failed');
                           }
                         }}
                         className="p-1.5 rounded-lg hover:bg-amber-500/10 text-amber-500 border-none bg-transparent"
                         title="Force Password Reset"
                       >
                         <Key className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    No users found in the system.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
        </>
      )}

      {/* Credentials Modal */}
      {credentials && (
        <div className="modal-overlay z-50">
          <div className="modal-content w-full max-w-sm overflow-hidden flex flex-col p-6 items-center text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a' }}>
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Institute Admin Created!</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Please copy these credentials and share them with the institute administrator securely. They will need this to log in.
            </p>
            
            <div className="w-full bg-[var(--bg-body)] rounded-xl border border-[var(--border-color)] p-4 text-left space-y-3 relative mb-6">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--text-muted)' }}>Email ID</p>
                <p className="font-mono text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>{credentials.email}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--text-muted)' }}>Password</p>
                <p className="font-mono text-sm mt-0.5 font-bold" style={{ color: 'var(--color-gold)' }}>{credentials.password}</p>
              </div>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`Email: ${credentials.email}\nPassword: ${credentials.password}`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-[var(--bg-surface-hover)] transition-colors"
                title="Copy Credentials"
                style={{ color: copied ? '#16a34a' : 'var(--text-secondary)' }}
              >
                {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            
            <button 
              onClick={() => setCredentials(null)}
              className="btn-gradient w-full py-2.5 rounded-xl font-semibold text-sm"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Account Settings for Super Admin */}
      <div className="mt-12 pt-12 border-t" style={{ borderColor: 'var(--border-color)' }}>
         <div className="max-w-xl">
           <div className="flex items-center gap-3 mb-6">
             <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
               <ShieldAlert className="w-6 h-6" />
             </div>
             <div>
               <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Account Security</h2>
               <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Update your administrative credentials</p>
             </div>
           </div>

           <form onSubmit={handleSelfPasswordChange} className="card p-6 space-y-4">
             <div className="space-y-1.5">
               <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>New Password</label>
               <input 
                 type="password"
                 value={passwordChange.newPassword}
                 onChange={e => setPasswordChange({ ...passwordChange, newPassword: e.target.value })}
                 required
                 className="w-full px-4 py-2.5 rounded-xl text-sm"
                 style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                 placeholder="Enter new strong password"
               />
             </div>
             <div className="space-y-1.5">
               <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Confirm New Password</label>
               <input 
                 type="password"
                 value={passwordChange.confirmPassword}
                 onChange={e => setPasswordChange({ ...passwordChange, confirmPassword: e.target.value })}
                 required
                 className="w-full px-4 py-2.5 rounded-xl text-sm"
                 style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                 placeholder="Repeat new password"
               />
             </div>
             <button 
               type="submit" 
               disabled={isChangingPass}
               className="btn-gradient px-6 py-2.5 rounded-xl text-sm font-bold w-full transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
             >
               {isChangingPass ? 'Updating...' : 'Update Administrative Password'}
             </button>
           </form>
         </div>
      </div>
    </div>
  );
}
