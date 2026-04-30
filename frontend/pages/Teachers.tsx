import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Plus, Search, Edit2, Trash2, ChevronRight, X, FileText, Copy, CheckCircle2 } from 'lucide-react';
import { TeacherDetails } from '../components/TeacherDetails';
import { Teacher } from '../types';

export function Teachers() {
  const { teachers, addTeacher, updateTeacher, deleteTeacher, user } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [credentials, setCredentials] = useState<{email: string; password: string} | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState<Partial<Teacher>>({
    name: '', email: '', phone: '', subject: '', status: 'active'
  });

  if (selectedTeacher) {
    return <TeacherDetails teacher={selectedTeacher} onBack={() => setSelectedTeacher(null)} />;
  }

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenForm = (teacher?: Teacher) => {
    if (teacher) {
      setEditingTeacher(teacher);
      setFormData(teacher);
    } else {
      setEditingTeacher(null);
      setFormData({ name: '', email: '', phone: '', subject: '', status: 'active' });
    }
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTeacher) {
      await updateTeacher({ ...editingTeacher, ...formData } as Teacher);
      setIsFormOpen(false);
    } else {
      const res = await addTeacher({ 
        ...formData, 
        id: `tch-${Date.now()}`
      } as Teacher);
      
      setIsFormOpen(false);
      if (res.success && res.data) {
        setCredentials({ email: res.data.email, password: res.data.generatedPassword });
      } else if (!res.success) {
        alert(res.error);
      }
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold gradient-text">Teachers</h1>
      </div>

      <div className="card overflow-hidden">
        {/* Search bar */}
        <div className="p-4 flex items-center gap-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="relative flex-1 max-w-md">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={{
              background: 'var(--bg-surface-hover)',
            }}>
              <Search className="w-4 h-4" style={{ color: 'var(--text-primary)' }} />
            </div>
            <input
              type="text"
              placeholder="Search teachers by name or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-13 pr-4 py-2.5 text-sm"
              style={{
                paddingLeft: '3rem',
                borderRadius: '999px',
                border: '1.5px solid var(--border-color)',
                background: 'var(--bg-surface)',
              }}
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Subject</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.map((teacher) => (
                <tr key={teacher.id} className="cursor-pointer transition-colors" onClick={() => setSelectedTeacher(teacher)}>
                  <td>
                    <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{teacher.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{teacher.displayId || teacher.id}</div>
                  </td>
                  <td>
                    <div style={{ color: 'var(--text-primary)' }}>{teacher.email}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{teacher.phone}</div>
                  </td>
                  <td className="whitespace-nowrap">
                    <span className="badge-pill" style={{
                      background: 'rgba(59, 130, 246, 0.1)',
                      color: '#3b82f6',
                      border: '1px solid rgba(59, 130, 246, 0.2)',
                    }}>
                      {teacher.subject}
                    </span>
                  </td>
                  <td className="whitespace-nowrap">
                    <span className="badge-pill" style={teacher.status === 'active' ? {
                      background: 'rgba(22, 163, 74, 0.1)',
                      color: '#16a34a',
                      border: '1px solid rgba(22, 163, 74, 0.2)',
                    } : {
                      background: 'rgba(220, 38, 38, 0.1)',
                      color: '#dc2626',
                      border: '1px solid rgba(220, 38, 38, 0.2)',
                    }}>
                      {teacher.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleOpenForm(teacher); }}
                      className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] mr-1 bg-transparent border-none"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteTeacher(teacher.id); }}
                      className="p-1.5 rounded-lg hover:bg-red-50 mr-1 bg-transparent border-none"
                      style={{ color: '#dc2626' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setSelectedTeacher(teacher); }}
                      className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-transparent"
                      style={{
                        border: '1.5px solid var(--color-gold)',
                        color: 'var(--color-gold)',
                      }}
                    >
                      <FileText className="w-3 h-3 mr-1" />
                      Record
                    </button>
                  </td>
                </tr>
              ))}
              {filteredTeachers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                    No teachers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Teacher Modal */}
      {isFormOpen && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5" style={{
              background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))',
            }}>
              <h2 className="text-lg font-bold text-white">
                {editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}
              </h2>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Full Name</label>
                <input 
                  type="text" required
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl text-sm"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email Address</label>
                <input 
                  type="email" required
                  value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl text-sm"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Phone Number</label>
                <input 
                  type="tel" required
                  value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl text-sm"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Subject</label>
                <input 
                  type="text" required
                  value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl text-sm"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Status</label>
                <select 
                  value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as 'active' | 'inactive'})}
                  className="w-full px-3 py-2 rounded-xl text-sm"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              
              <div className="pt-4 flex justify-end space-x-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button 
                  type="button" onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl"
                  style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-gradient px-5 py-2 text-sm font-semibold rounded-xl"
                >
                  {editingTeacher ? 'Save Changes' : 'Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Credentials Modal */}
      {credentials && (
        <div className="modal-overlay z-50">
          <div className="modal-content w-full max-w-sm overflow-hidden flex flex-col p-6 items-center text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a' }}>
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Teacher Created!</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Please copy these credentials and share them with the teacher securely. They will need this to log in.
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
    </div>
  );
}
