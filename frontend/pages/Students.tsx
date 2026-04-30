import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Plus, Search, Edit2, Trash2, Eye, X, BookOpen, IndianRupee, ClipboardCheck, TrendingUp, Download, Copy, CheckCircle2 } from 'lucide-react';
import { Student } from '../types';

export function Students() {
  const { students, batches, fees, attendance, performance, addStudent, updateStudent, deleteStudent, leads, approveLead, user } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'requests'>('active');

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const admissionRequests = leads ? leads.filter(l => l.status === 'Admission Requested') : [];
  const filteredRequests = admissionRequests.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.phone.includes(searchTerm)
  );

  const getStudentBatches = (student: Student) => {
    return student.batchIds.map(id => batches.find(b => b.id === id)).filter(Boolean);
  };

  const getStudentFees = (studentId: string) => {
    return fees.filter(f => f.studentId === studentId);
  };

  const getStudentAttendance = (studentId: string) => {
    const studentBatches = students.find(s => s.id === studentId)?.batchIds || [];
    const relevantAttendance = attendance.filter(a => studentBatches.includes(a.batchId));
    const totalClasses = relevantAttendance.length;
    const attendedClasses = relevantAttendance.filter(a => a.presentStudentIds.includes(studentId)).length;
    const percentage = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;
    return { totalClasses, attendedClasses, percentage };
  };

  const getStudentPerformance = (studentId: string) => {
    return performance.filter(p => p.studentId === studentId);
  };

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [credentials, setCredentials] = useState<{email: string; password: string} | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState<Partial<Student>>({
    name: '', email: '', phone: '', status: 'active', batchIds: []
  });

  const handleOpenForm = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData(student);
    } else {
      setEditingStudent(null);
      setFormData({ name: '', email: '', phone: '', status: 'active', batchIds: [] });
    }
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      await updateStudent({ ...editingStudent, ...formData } as Student);
      setIsFormOpen(false);
    } else {
      const res = await addStudent({ 
        ...formData, 
        id: `std-${Date.now()}`, 
        enrollmentDate: new Date().toISOString().split('T')[0] 
      } as Student);
      
      setIsFormOpen(false);
      if (res.success && res.data) {
        setCredentials({ email: res.data.email, password: res.data.generatedPassword });
      } else if (!res.success) {
        alert(res.error);
      }
    }
  };

  const handleBatchToggle = (batchId: string) => {
    const currentBatches = formData.batchIds || [];
    if (currentBatches.includes(batchId)) {
      setFormData({ ...formData, batchIds: currentBatches.filter(id => id !== batchId) });
    } else {
      setFormData({ ...formData, batchIds: [...currentBatches, batchId] });
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold gradient-text">Students</h1>
        <div className="flex flex-wrap gap-2">
          <button 
             onClick={() => {
               const win = window.open('', '_blank');
               if (win) {
                 win.document.write('<h1>Institute Credentials Sheet</h1>');
                 win.document.write('<table border="1" style="width:100%; border-collapse: collapse;">');
                 win.document.write('<tr><th>Name</th><th>Email</th><th>Role</th><th>Temp Password</th></tr>');
                 // Mocking data since we don't store plain passwords. 
                 // The v3 plan implies we can generate this for newly created accounts.
                 // In a real app, this would be a backend PDF.
                 win.document.write('</table>');
                 win.document.close();
                 win.print();
               }
             }}
             className="btn-outline inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl border print:hidden"
             style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
             <Copy className="w-4 h-4 mr-2" /> Bulk Credentials
          </button>
          <button 
            onClick={() => window.print()}
            className="btn-outline inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl border print:hidden"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
             <Download className="w-4 h-4 mr-2" /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex border-b border-[var(--border-color)] print:hidden overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('active')}
          className={`px-6 py-2.5 text-xs font-bold transition-all whitespace-nowrap ${activeTab === 'active' ? 'border-b-[3px] border-[var(--color-gold)] text-[var(--color-navy)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
        >
          Active Students ({students.length})
        </button>
        <button 
          onClick={() => setActiveTab('requests')}
          className={`px-6 py-2.5 text-xs font-bold transition-all whitespace-nowrap ${activeTab === 'requests' ? 'border-b-[3px] border-[var(--color-gold)] text-[var(--color-navy)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
        >
          Admission Requests ({admissionRequests.length})
        </button>
      </div>

      <div className="card overflow-hidden">
        {/* Search */}
        <div className="p-4 flex items-center gap-4 print:hidden" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="relative flex-1 max-w-md">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={{
              background: 'var(--bg-surface-hover)',
            }}>
              <Search className="w-4 h-4" style={{ color: 'var(--text-primary)' }} />
            </div>
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2.5 text-sm"
              style={{
                paddingLeft: '3rem',
                borderRadius: '999px',
                border: '1.5px solid var(--border-color)',
                background: 'var(--bg-surface)',
              }}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'active' ? (
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Enrollment Date</th>
                  <th>Status</th>
                  <th className="text-right print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="transition-colors" style={{ cursor: 'pointer' }}>
                    <td>
                      <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{student.name}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{student.displayId || student.id}</div>
                    </td>
                    <td>
                      <div style={{ color: 'var(--text-primary)' }}>{student.email}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{student.phone}</div>
                    </td>
                    <td className="whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
                      {new Date(student.enrollmentDate).toLocaleDateString()}
                    </td>
                    <td className="whitespace-nowrap">
                      <span className={`badge-pill ${
                        student.status === 'active' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
                      } border border-current/20`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap text-right text-sm font-medium print:hidden">
                      <button 
                        onClick={() => setSelectedStudent(student)}
                        className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] mr-1 bg-transparent border-none"
                        style={{ color: 'var(--color-navy)' }}
                        title="View Profile"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleOpenForm(student)}
                        className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] mr-1 bg-transparent border-none"
                        style={{ color: 'var(--text-secondary)' }}
                        title="Edit Student"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteStudent(student.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 bg-transparent border-none"
                        style={{ color: '#dc2626' }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Lead Name</th>
                  <th>Contact</th>
                  <th>Course of Interest</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{request.name}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Lead ID: {request.id}</div>
                    </td>
                    <td>
                      <div style={{ color: 'var(--text-primary)' }}>{request.email || 'No email'}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{request.phone}</div>
                    </td>
                    <td>
                      <div className="badge-pill" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                        {request.courseOfInterest}
                      </div>
                    </td>
                    <td className="text-right flex gap-2 justify-end">
                      <button 
                        onClick={() => approveLead(request.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white"
                        style={{ background: '#16a34a' }}
                      >
                        Approve Admission
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                      No pending admission requests.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add/Edit Student Modal */}
      {isFormOpen && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5" style={{
              background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))',
            }}>
              <h2 className="text-lg font-bold text-white">
                {editingStudent ? 'Edit Student' : 'Add New Student'}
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
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email Address</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Phone Number</label>
                <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Status</label>
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as 'active' | 'inactive'})} className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Course Enrollment (Batches)</label>
                <div className="space-y-2 max-h-40 overflow-y-auto p-3 rounded-xl" style={{ border: '1.5px solid var(--border-color)', background: 'var(--bg-surface-hover)' }}>
                  {batches.map(batch => (
                    <label key={batch.id} className="flex items-center space-x-3 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={formData.batchIds?.includes(batch.id) || false}
                        onChange={() => handleBatchToggle(batch.id)}
                      />
                      <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{batch.name} {batch.course ? `- ${batch.course}` : ''} <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>({batch.schedule})</span></span>
                    </label>
                  ))}
                  {batches.length === 0 && <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No batches available.</p>}
                </div>
              </div>
              
              <div className="pt-4 flex justify-end space-x-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button type="button" onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl"
                  style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-gradient px-5 py-2 text-sm font-semibold rounded-xl">
                  {editingStudent ? 'Save Changes' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Credentials Modal */}
      {credentials && (
        <div className="modal-overlay z-[100] backdrop-blur-md">
          <div className="modal-content w-full max-w-sm p-8 flex flex-col items-center text-center shadow-2xl scale-110">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6 bg-green-500/10 text-green-500 ring-8 ring-green-500/5">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black mb-3 gradient-text">Student Created!</h2>
            <p className="text-sm font-medium mb-8" style={{ color: 'var(--text-secondary)' }}>
              The student account has been successfully generated. Share these credentials securely.
            </p>
            
            <div className="w-full bg-[var(--bg-body)] rounded-2xl border border-[var(--border-color)] p-5 text-left space-y-4 relative mb-8 shadow-inner">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-black text-gray-400 mb-1">Login Email</p>
                <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{credentials.email}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest font-black text-gray-400 mb-1">Temporary Password</p>
                <p className="font-mono text-lg font-black" style={{ color: 'var(--color-gold)' }}>{credentials.password}</p>
              </div>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`EduManage Login\nEmail: ${credentials.email}\nPassword: ${credentials.password}`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className={`absolute top-5 right-5 p-2 rounded-xl transition-all ${copied ? 'bg-green-500/10 text-green-500' : 'bg-white/50 hover:bg-white text-[var(--text-secondary)] shadow-sm'}`}
              >
                {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            
            <button 
              onClick={() => setCredentials(null)}
              className="btn-gradient w-full py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg"
            >
              Close Account Details
            </button>
          </div>
        </div>
      )}

      {/* Student Profile Modal */}
      {selectedStudent && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 print:hidden" style={{
              background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))',
            }}>
              <div>
                <h2 className="text-lg font-bold text-white">{selectedStudent.name}</h2>
                <p className="text-xs text-white/70 font-mono">{selectedStudent.email} • {selectedStudent.phone}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => window.print()} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none" title="Download PDF Profile">
                  <Download className="w-5 h-5" />
                </button>
                <button onClick={() => setSelectedStudent(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-5 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Courses Enrolled */}
                <div className="card p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
                      <BookOpen className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--color-navy)' }}>Courses Enrolled</h3>
                  </div>
                  <div className="space-y-2">
                    {getStudentBatches(selectedStudent).map(batch => batch && (
                      <div key={batch.id} className="p-3 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                        <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{batch.name} {batch.course ? `- ${batch.course}` : ''}</div>
                        <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{batch.schedule}</div>
                      </div>
                    ))}
                    {selectedStudent.batchIds.length === 0 && (
                      <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>Not enrolled in any courses.</p>
                    )}
                  </div>
                </div>

                {/* Attendance Summary */}
                <div className="card p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2" style={{ background: 'linear-gradient(135deg, var(--color-steel), var(--color-gold))' }}>
                      <ClipboardCheck className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--color-navy)' }}>Attendance Summary</h3>
                  </div>
                  {(() => {
                    const att = getStudentAttendance(selectedStudent.id);
                    return (
                      <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Classes Attended</p>
                          <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{att.attendedClasses} <span className="text-xs font-normal" style={{ color: 'var(--text-secondary)' }}>/ {att.totalClasses}</span></p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Percentage</p>
                          <p className="text-xl font-bold" style={{ color: att.percentage >= 75 ? '#16a34a' : att.percentage >= 50 ? '#eab308' : '#dc2626' }}>
                            {att.percentage}%
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Fee Status */}
                <div className="card p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2" style={{ background: 'linear-gradient(135deg, var(--color-gold), #e67e22)' }}>
                      <IndianRupee className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--color-navy)' }}>Fee Status</h3>
                  </div>
                  <div className="space-y-2">
                    {getStudentFees(selectedStudent.id).map(fee => (
                      <div key={fee.id} className="flex justify-between items-center p-3 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                        <div>
                          <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>₹{fee.amount}</div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Due: {new Date(fee.dueDate).toLocaleDateString()}</div>
                        </div>
                        <span className="badge-pill" style={
                          fee.status === 'paid' ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } :
                          fee.status === 'pending' ? { background: 'rgba(234, 179, 8, 0.1)', color: '#ca8a04', border: '1px solid rgba(234, 179, 8, 0.2)' } :
                          { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                        }>
                          {fee.status}
                        </span>
                      </div>
                    ))}
                    {getStudentFees(selectedStudent.id).length === 0 && (
                      <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>No fee records found.</p>
                    )}
                  </div>
                </div>

                {/* Performance History */}
                <div className="card p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2" style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)' }}>
                      <TrendingUp className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--color-navy)' }}>Performance History</h3>
                  </div>
                  <div className="space-y-2">
                    {getStudentPerformance(selectedStudent.id).map(perf => (
                      <div key={perf.id} className="p-3 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                        <div className="flex justify-between items-start mb-1">
                          <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{perf.examName}</div>
                          <div className="text-sm font-bold" style={{ color: 'var(--color-gold)' }}>{perf.score}/{perf.maxScore}</div>
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>{new Date(perf.date).toLocaleDateString()}</div>
                          <div className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>{perf.remarks}</div>
                        </div>
                        <div className="w-full h-1.5 mt-2 rounded-full" style={{ border: '1px solid var(--border-color)' }}>
                          <div 
                            className="h-full rounded-full progress-gradient"
                            style={{ width: `${Math.min((perf.score / perf.maxScore) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                    {getStudentPerformance(selectedStudent.id).length === 0 && (
                      <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>No performance records found.</p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
