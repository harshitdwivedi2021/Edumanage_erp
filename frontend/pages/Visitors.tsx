import React, { useState, useEffect } from 'react';
import { visitorApi } from '../services/api';
import { 
  UserCheck, UserX, Plus, Trash2, X, Clock, Phone, 
  Mail, ShieldAlert, QrCode, Search, Filter, 
  Calendar as CalendarIcon, User, MoreVertical, Star, CheckCircle2
} from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { Visitor } from '../types';
import { GatePassQR } from '../components/GatePassQR';

export function Visitors() {
  const { teachers, students } = useCMS();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedVisitorForQR, setSelectedVisitorForQR] = useState<Visitor | null>(null);
  const [form, setForm] = useState({ 
    name: '', phone: '', email: '', purpose: '', meetingRole: 'teacher', meetingUserId: '', notes: '' 
  });
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadVisitors(); }, [dateFilter]);

  const loadVisitors = async () => {
    try { 
      const data = await visitorApi.getAll(dateFilter);
      setVisitors(data); 
    } catch (err) {
      console.error('Failed to load visitors:', err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.phone || form.phone.length < 10) {
      alert('A valid 10-digit phone number is required for security tracking.');
      return;
    }
    setLoading(true);
    try {
      const targetUser = form.meetingRole === 'teacher' 
        ? teachers.find(t => t.id === form.meetingUserId)?.name 
        : students.find(s => s.id === form.meetingUserId)?.name;
        
      const dataToSubmit = {
        ...form,
        visitingTeacher: targetUser || form.meetingUserId,
        meetingWith: { userId: form.meetingUserId, role: form.meetingRole },
        gatePassStatus: form.purpose.toLowerCase().includes('pickup') ? 'Pending' : undefined
      };
      
      await visitorApi.create(dataToSubmit);
      setForm({ name: '', phone: '', email: '', purpose: '', meetingRole: 'teacher', meetingUserId: '', notes: '' });
      setShowForm(false);
      loadVisitors();
      alert(`Visitor registered. Notification sent to ${targetUser || form.meetingUserId}.`);
    } catch (err: any) {
      alert(err.message || 'Failed to register visitor');
    } finally { setLoading(false); }
  };

  const handleCheckout = async (id: string) => {
    try {
      const vid = id;
      if (!vid) throw new Error('Invalid visitor ID');
      await visitorApi.checkout(vid);
      loadVisitors();
    } catch (err) {
      alert('Failed to checkout visitor');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('This record will be permanently deleted from security logs. Proceed?')) return;
    try {
      const vid = id;
      if (!vid) throw new Error('Invalid visitor ID');
      await visitorApi.delete(vid);
      loadVisitors();
    } catch (err) {
      alert('Failed to delete record');
    }
  };

  const handleIssueQR = async (v: Visitor) => {
    try {
      const vid = v.id || (v as any)._id;
      if (!vid) throw new Error('Invalid visitor ID');
      const res = await visitorApi.updateGatePassStatus(vid, 'Issued');
      setSelectedVisitorForQR(res);
      setShowQRModal(true);
      loadVisitors();
    } catch (err) {
      alert('Failed to issue gate pass');
    }
  };

  const getQRData = (v: Visitor) => {
    const student = students.find(s => s.id === v.meetingWith?.userId);
    const now = new Date();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    const vid = v.id || (v as any)._id || 'N/A';
    
    return {
      id: v.gatePassId || (vid !== 'N/A' ? vid.substring(0, 8) : 'GP-' + Math.floor(Math.random() * 1000)),
      studentName: student?.name || v.name || 'N/A',
      guardianName: v.name || 'N/A',
      class: student?.batch || 'N/A',
      rollNo: student?.displayId || (student?.id ? student.id.substring(0, 6) : 'N/A'),
      date: now.toLocaleDateString('en-IN'),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      day: dayNames[now.getDay()],
      reason: v.purpose || 'Official Visit'
    };
  };

  const activeVisitors = visitors.filter(v => !v.exitTime);
  const checkedOut = visitors.filter(v => !!v.exitTime);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-black text-[var(--text-primary)] flex items-center gap-3">
            <UserCheck className="w-7 h-7 text-[var(--color-navy)]" /> Visitor Logs
          </h2>
          <p className="text-sm text-[var(--text-muted)] font-medium mt-1">
            Tracking {activeVisitors.length} active guest{activeVisitors.length !== 1 ? 's' : ''} in the premises
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              type="date"
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--bg-surface-hover)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] transition-all outline-none cursor-pointer"
            />
          </div>
          <button 
            onClick={() => setShowForm(true)}
            className="btn-gradient px-6 py-2.5 rounded-2xl text-white text-sm font-bold shadow-lg hover-lift flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Register Guest
          </button>
        </div>
      </div>

      {/* Modern Registration Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[var(--modal-overlay)]">
          <div className="w-full max-w-2xl card p-0 overflow-hidden animate-scale-in">
            <div className="p-6 bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-steel)] border-b border-[var(--border-color)] flex justify-between items-center">
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[var(--color-gold)]" /> Security Check-in
              </h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-white/10 text-white transition-colors bg-transparent border-none">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Full Name *</label>
                  <input 
                    required 
                    placeholder="Visitor Name" 
                    value={form.name} 
                    onChange={e => setForm({ ...form, name: e.target.value })} 
                    className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Mobile Number *</label>
                  <input 
                    required 
                    type="tel"
                    placeholder="+91 00000 00000" 
                    value={form.phone} 
                    onChange={e => setForm({ ...form, phone: e.target.value })} 
                    className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Purpose of Visit *</label>
                  <input 
                    required 
                    placeholder="e.g. Student Pickup, Interview, Delivery" 
                    value={form.purpose} 
                    onChange={e => setForm({ ...form, purpose: e.target.value })} 
                    className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Email Address</label>
                  <input 
                    type="email"
                    placeholder="visitor@example.com" 
                    value={form.email} 
                    onChange={e => setForm({ ...form, email: e.target.value })} 
                    className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Meeting With</label>
                  <select 
                    value={form.meetingRole} 
                    onChange={e => setForm({ ...form, meetingRole: e.target.value, meetingUserId: '' })} 
                    className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all"
                  >
                    <option value="teacher">Teacher / Faculty</option>
                    <option value="student">Student Inquiry</option>
                    <option value="admin">Administration</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Target Person</label>
                  {form.meetingRole === 'teacher' ? (
                    <select 
                      value={form.meetingUserId} 
                      onChange={e => setForm({ ...form, meetingUserId: e.target.value })} 
                      className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all"
                    >
                      <option value="">Select Faculty...</option>
                      {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  ) : form.meetingRole === 'student' ? (
                    <select 
                      value={form.meetingUserId} 
                      onChange={e => setForm({ ...form, meetingUserId: e.target.value })} 
                      className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all"
                    >
                      <option value="">Select Student...</option>
                      {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id.substring(0,4)})</option>)}
                    </select>
                  ) : (
                    <input 
                      placeholder="Admin Name" 
                      value={form.meetingUserId} 
                      onChange={e => setForm({ ...form, meetingUserId: e.target.value })} 
                      className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Internal Notes</label>
                <textarea 
                  rows={2}
                  placeholder="Additional details for security records..." 
                  value={form.notes} 
                  onChange={e => setForm({ ...form, notes: e.target.value })} 
                  className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:border-[var(--color-navy)] outline-none transition-all resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-color)]">
                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors bg-transparent border-none">Discard</button>
                <button type="submit" disabled={loading} className="btn-gradient px-12 py-3 rounded-2xl text-white text-sm font-bold shadow-xl">
                  {loading ? 'Processing...' : 'Complete Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Visitors Grid */}
      <div className="space-y-6">
        <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Live In-Premise Feed
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeVisitors.map(v => (
            <div key={v.id} className="card p-6 group relative overflow-hidden transition-all hover-lift">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                 <User className="w-16 h-16 text-white" />
              </div>
              
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--bg-surface-hover)] flex items-center justify-center border border-[var(--border-color)]">
                    <UserCheck className="w-6 h-6 text-[var(--color-navy)]" />
                  </div>
                  <div>
                    <h4 className="font-black text-[var(--text-primary)] text-lg tracking-tight">{v.name}</h4>
                    <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">{v.purpose}</p>
                  </div>
                </div>
                 <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   {v.purpose.toLowerCase().includes('pickup') && (
                     <button 
                       onClick={() => handleIssueQR(v)}
                       className="p-2 rounded-xl bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition-colors border-none"
                     >
                       <QrCode className="w-4 h-4" /> Scan/Issue
                     </button>
                   )}
                   <button onClick={() => handleDelete(v.id)} className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors border-none">
                     <Trash2 className="w-4 h-4" />
                   </button>
                 </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <Clock className="w-3.5 h-3.5 text-[var(--color-navy)]" />
                  <span className="font-bold text-[var(--text-secondary)]">Entered: {new Date(v.entryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <Phone className="w-3.5 h-3.5 text-[var(--color-navy)]" />
                  <span className="font-bold text-[var(--text-secondary)]">{v.phone}</span>
                </div>
                {v.visitingTeacher && (
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <Star className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                    <span className="font-medium">Meeting: <span className="text-[var(--text-primary)]">{v.visitingTeacher}</span></span>
                  </div>
                )}
              </div>

              {v.gatePassStatus && (
                <div className={`mb-6 p-4 rounded-2xl border flex items-center justify-between ${
                  v.gatePassStatus === 'Issued' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'
                }`}>
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-tighter">
                    <QrCode className="w-4 h-4" /> Pass: {v.gatePassStatus}
                  </div>
                  {v.gatePassStatus === 'Pending' && (
                    <button 
                      onClick={() => handleIssueQR(v)}
                      className="text-[10px] font-black uppercase px-3 py-1.5 rounded-xl bg-amber-500 text-white shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all outline-none border-none"
                    >
                      Generate QR
                    </button>
                  )}
                  {v.gatePassStatus === 'Issued' && (
                    <button 
                      onClick={() => { setSelectedVisitorForQR(v); setShowQRModal(true); }}
                      className="text-[10px] font-black uppercase px-3 py-1.5 rounded-xl bg-green-500 text-white shadow-lg shadow-green-500/20 hover:scale-105 transition-all outline-none border-none"
                    >
                      View QR
                    </button>
                  )}
                </div>
              )}

              <button 
                onClick={() => handleCheckout(v.id)}
                className="w-full py-3 bg-[var(--color-navy)] hover:opacity-90 border border-white/10 text-white rounded-2xl text-xs font-black uppercase tracking-[0.1em] transition-all flex items-center justify-center gap-2"
              >
                <UserX className="w-4 h-4" /> Guest Checkout (Out)
              </button>
            </div>
          ))}
          
          {activeVisitors.length === 0 && (
            <div className="col-span-full card p-16 text-center border-dashed border-2 border-white/5 bg-transparent">
               <UserCheck className="w-16 h-16 text-slate-800 mx-auto mb-4" />
               <h4 className="text-lg font-bold text-slate-500 mb-2">No Active Visitors</h4>
               <p className="text-sm text-slate-600 max-w-xs mx-auto font-medium">Register a new guest using the \"Register Guest\" button above to start tracking.</p>
            </div>
          )}
        </div>
      </div>

      {/* Checkout History */}
      <div className="space-y-6">
        <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">Daily Exit Log</h3>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  <th className="text-left px-6 py-4 font-black uppercase tracking-widest text-[10px] text-slate-500">Visitor Profile</th>
                  <th className="text-left px-6 py-4 font-black uppercase tracking-widest text-[10px] text-slate-500">Visit Motive</th>
                  <th className="text-left px-6 py-4 font-black uppercase tracking-widest text-[10px] text-slate-500">Entry Time</th>
                  <th className="text-left px-6 py-4 font-black uppercase tracking-widest text-[10px] text-slate-500">Exit Time</th>
                  <th className="text-right px-6 py-4 font-black uppercase tracking-widest text-[10px] text-slate-500">Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {checkedOut.map(v => (
                  <tr key={v.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-white mb-0.5">{v.name}</div>
                      <div className="text-[10px] font-medium text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" /> {v.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-300 font-medium">{v.purpose}</div>
                      <div className="text-[10px] text-slate-500 italic">With: {v.visitingTeacher}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-400 font-bold">{new Date(v.entryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                    <td className="px-6 py-4 text-slate-400 font-bold">{v.exitTime ? new Date(v.exitTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-'}</td>
                    <td className="px-6 py-4 text-right">
                       <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />
                    </td>
                  </tr>
                ))}
                {checkedOut.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-12 text-slate-500 italic font-medium">No exits recorded for this date.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* QR Gate Pass Modal */}
      {showQRModal && selectedVisitorForQR && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
          <div className="w-full max-w-md animate-scale-in">
             <div className="flex justify-end mb-4 no-print">
               <button onClick={() => setShowQRModal(false)} className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 border-none transition-all">
                  <X className="w-6 h-6" />
               </button>
             </div>
             <GatePassQR data={getQRData(selectedVisitorForQR)} />
          </div>
        </div>
      )}
    </div>
  );
}
