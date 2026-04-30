import React, { useState } from 'react';
import { 
  Users, GraduationCap, UserCheck, Inbox, 
  Eye, Save, X, RefreshCw, CheckCircle2, Copy 
} from 'lucide-react';
import { userManagementApi } from '../services/api';
import { useCMS } from '../context/CMSContext';

type Role = 'teacher' | 'student' | 'parent' | 'receptionist';

export function AccountCreationCenter() {
  type Tab = 'create' | 'manage';
  const [activeRole, setActiveRole] = useState<Role>('teacher');
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState<{ email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<Tab>('create');
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '', // for teacher
    rollNumber: '', // for student
    studentEmail: '', // for parent
    roleSpecific: '',
    tempPassword: ''
  });

  const loadUsers = async () => {
    try {
      const data = await userManagementApi.listUsers();
      setUsers(data);
    } catch {}
  };

  React.useEffect(() => {
    if (tab === 'manage') loadUsers();
  }, [tab]);

  const generatePass = () => {
    const pass = Math.random().toString(36).slice(-8);
    setFormData(prev => ({ ...prev, tempPassword: pass }));
  };

  const roles = [
    { id: 'teacher' as Role, label: 'Teacher / Trainer', icon: GraduationCap },
    { id: 'student' as Role, label: 'Student', icon: Users },
    { id: 'parent' as Role, label: 'Parent', icon: UserCheck },
    { id: 'receptionist' as Role, label: 'Receptionist', icon: Inbox },
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await userManagementApi.createUser({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: activeRole,
        subject: activeRole === 'teacher' ? formData.subject : undefined,
        password: formData.tempPassword || undefined
      });
      setCredentials({ email: formData.email, password: res.generatedPassword });
      setFormData({ name: '', email: '', phone: '', subject: '', rollNumber: '', studentEmail: '', roleSpecific: '', tempPassword: '' });
      if (tab === 'manage') loadUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const handleResetUserPassword = async (user: any) => {
    if (!confirm(`Reset password for ${user.name}?`)) return;
    try {
      const res = await userManagementApi.resetPassword(user._id || user.id);
      setCredentials({ email: user.email, password: res.generatedPassword });
    } catch (err: any) {
      alert(`Failed: ${err.message}`);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Account Creation Center</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Generate new user credentials securely</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Admin Only</span>
        </div>
      </div>

      <div className="flex p-1 gap-1 bg-white/5 rounded-2xl w-fit border border-white/5">
        <button 
          onClick={() => setTab('create')} 
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${tab === 'create' ? 'bg-blue-600 text-white' : 'text-white/40 hover:text-white/70'}`}
        >
          Create Accounts
        </button>
        <button 
          onClick={() => setTab('manage')} 
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${tab === 'manage' ? 'bg-blue-600 text-white' : 'text-white/40 hover:text-white/70'}`}
        >
          Manage Existing Users
        </button>
      </div>

      {tab === 'create' ? (
        <div className="card-glass border border-white/10 overflow-hidden animate-scale-in" style={{ background: 'rgba(15, 23, 41, 0.7)', backdropFilter: 'blur(20px)' }}>
          {/* Role Tabs */}
          <div className="flex p-2 gap-2 bg-white/5 border-b border-white/5">
            {roles.map(role => (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id)}
                className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeRole === role.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                    : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                }`}
              >
                <role.icon className="w-4 h-4 mr-2" />
                {role.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleCreate} className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Full Name</label>
                <input 
                  required
                  placeholder="e.g. Priya Verma"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {activeRole === 'teacher' && (
                <div>
                  <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Subject / Department</label>
                  <input 
                    required
                    placeholder="e.g. Mathematics"
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              )}

              {activeRole === 'student' && (
                <div>
                  <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Roll Number</label>
                  <input 
                    placeholder="e.g. 2024001"
                    value={formData.rollNumber}
                    onChange={e => setFormData({ ...formData, rollNumber: e.target.value })}
                    className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              )}

              {activeRole === 'parent' && (
                <div>
                  <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Student Email</label>
                  <input 
                    required
                    placeholder="e.g. student@gmail.com"
                    value={formData.studentEmail}
                    onChange={e => setFormData({ ...formData, studentEmail: e.target.value })}
                    className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Email</label>
                <input 
                  required
                  type="email"
                  placeholder="e.g. user@institute.com"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Phone</label>
                <input 
                  required
                  placeholder="+91 9XXXXXXXXX"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
            </div>

            {(activeRole === 'teacher' || activeRole === 'student') && (
              <div>
                <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Assign Batch(es)</label>
                <select className="w-full bg-white/5 border-white/10 text-white/80 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50">
                  <option value="">Select batch...</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10">
              <div>
                <label className="block text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-2">Login ID (auto)</label>
                <div className="w-full bg-white/5 border border-white/5 text-white/30 px-4 py-3 rounded-xl font-mono text-sm capitalize">
                  {formData.name ? formData.email : 'Auto on submit'}
                </div>
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-2">Temp Password (auto)</label>
                  <div className="w-full bg-white/5 border border-white/5 text-white/30 px-4 py-3 rounded-xl font-mono text-sm">
                    {formData.tempPassword || 'Auto on submit'}
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={generatePass}
                  className="px-5 py-3 bg-white/5 hover:bg-white/10 text-white/60 text-xs font-bold rounded-xl border border-white/10 transition-all flex items-center"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Generate
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <button 
                type="button" 
                onClick={() => setFormData({ name: '', email: '', phone: '', subject: '', rollNumber: '', studentEmail: '', roleSpecific: '', tempPassword: '' })}
                className="px-8 py-3 bg-white/5 hover:bg-white/10 text-white/70 text-sm font-bold rounded-xl border border-white/10 transition-all"
              >
                Clear
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-black rounded-xl transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 flex items-center"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Creating...' : 'Create Account & Generate Credentials'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card-glass border border-white/10 overflow-hidden animate-scale-in" style={{ background: 'rgba(15, 23, 41, 0.7)', backdropFilter: 'blur(20px)' }}>
          <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row gap-4 justify-between items-center">
            <h3 className="text-white font-bold">Institute User Management</h3>
            <input 
              placeholder="Search by name, email or role..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-white/5 border-white/10 text-white px-4 py-2 rounded-xl text-sm w-full max-w-md"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 text-white/40">
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">User</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Role</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map(user => (
                  <tr key={user._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-white font-bold">{user.name}</p>
                      <p className="text-white/40 text-xs">{user.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="badge-pill bg-white/5 text-white/70 border-white/10 capitalize">{user.role}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleResetUserPassword(user)}
                        className="bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-amber-500/20"
                      >
                        Reset Password
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={3} className="text-center py-12 text-white/30">No users found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {credentials && (
        <div className="modal-overlay z-50">
          <div className="modal-content w-full max-w-sm overflow-hidden flex flex-col p-8 items-center text-center bg-[#0F1729] border-white/10">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6 bg-green-500/10 text-green-500">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold mb-2 text-white capitalize">{activeRole} Account Created!</h2>
            <p className="text-sm mb-6 text-white/40">
              Please copy these credentials and share them with the {activeRole} securely.
            </p>
            
            <div className="w-full bg-white/5 rounded-2xl border border-white/10 p-5 text-left space-y-4 relative mb-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] font-black text-white/20">Login ID / Email</p>
                <p className="font-mono text-sm mt-1 text-white">{credentials.email}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] font-black text-white/20">Temporary Password</p>
                <p className="font-mono text-sm mt-1 font-bold text-amber-400">{credentials.password}</p>
              </div>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`Email: ${credentials.email}\nPassword: ${credentials.password}`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="absolute top-5 right-5 p-2 rounded-xl hover:bg-white/10 transition-colors"
                style={{ color: copied ? '#10b981' : 'rgba(255,255,255,0.4)' }}
              >
                {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            
            <button 
              onClick={() => setCredentials(null)}
              className="w-full py-3 bg-white text-black rounded-xl font-black text-sm hover:bg-white/90 transition-all"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
