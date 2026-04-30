import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Plus, Search, Edit2, Trash2, CheckCircle2, CreditCard, Bell, FileText, X, Loader2, Download } from 'lucide-react';
import { FeeRecord } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export function Fees() {
  const { fees, students, addFee, updateFee, deleteFee } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'records'>('overview');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFee, setEditingFee] = useState<FeeRecord | null>(null);
  const [formData, setFormData] = useState<Partial<FeeRecord>>({
    studentId: '', title: '', amount: 0, dueDate: '', status: 'pending'
  });

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedFeeForPayment, setSelectedFeeForPayment] = useState<FeeRecord | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<FeeRecord | null>(null);

  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unknown';
  const getStudentEmail = (id: string) => students.find(s => s.id === id)?.email || '';

  const filteredFees = fees.filter(f => 
    getStudentName(f.studentId).toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const studentFeeSummaries = students.map(student => {
    const studentFees = fees.filter(f => f.studentId === student.id);
    const totalFee = studentFees.reduce((sum, f) => sum + f.amount, 0);
    const paidAmount = studentFees.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);
    const remaining = totalFee - paidAmount;
    const hasOverdue = studentFees.some(f => f.status === 'overdue');
    return { student, totalFee, paidAmount, remaining, hasOverdue, records: studentFees };
  }).filter(summary => summary.totalFee > 0 || summary.student.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleOpenForm = (fee?: FeeRecord) => {
    if (fee) { setEditingFee(fee); setFormData(fee); }
    else { setEditingFee(null); setFormData({ studentId: students[0]?.id || '', title: '', amount: 0, dueDate: '', status: 'pending' }); }
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingFee) { await updateFee({ ...editingFee, ...formData } as FeeRecord); }
    else { await addFee({ ...formData, id: `fee-${Date.now()}` } as FeeRecord); }
    setIsFormOpen(false);
  };

  const handleSendReminder = (studentId: string) => {
    showNotification(`Payment reminder sent to ${getStudentEmail(studentId)}`);
  };

  const processPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      if (selectedFeeForPayment) {
        updateFee({ ...selectedFeeForPayment, status: 'paid', paymentDate: new Date().toISOString().split('T')[0] });
      }
      setIsProcessingPayment(false);
      setPaymentModalOpen(false);
      showNotification('Payment processed successfully!');
    }, 2000);
  };

  const handleDownloadReceipt = () => {
    if (!selectedReceipt) return;
    const receiptEl = document.getElementById('receipt-content');
    if (receiptEl) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`<html><head><title>Receipt</title><style>body{font-family:'Poppins',sans-serif;padding:40px;color:#1B2A4A}table{width:100%;border-collapse:collapse}th,td{padding:8px;text-align:left;border-bottom:1px solid #EDE5D8}h1{font-size:20px}h2{font-size:16px}.amount{text-align:right}</style></head><body>${receiptEl.innerHTML}</body></html>`);
        printWindow.document.close();
        printWindow.print();
      }
    }
    showNotification('Receipt opened for printing/download');
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold gradient-text">Fee Management</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => window.print()}
            className="btn-outline inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl border print:hidden"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
             <Download className="w-4 h-4 mr-2" /> Export PDF
          </button>
          <button onClick={() => handleOpenForm()} className="btn-gradient inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl print:hidden">
            <Plus className="w-4 h-4 mr-2" /> Add Fee Record
          </button>
        </div>
      </div>

      <AnimatePresence>
        {notification && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl shadow-lg flex items-center"
            style={{ background: 'var(--color-navy)', color: 'white' }}>
            <CheckCircle2 className="w-4 h-4 mr-2 text-green-400" />
            <span className="text-sm font-medium">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="card overflow-hidden">
        {/* Tabs */}
        <div className="flex gap-2 p-3 print:hidden" style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
          <button onClick={() => setActiveTab('overview')}
            className="px-5 py-2 text-xs font-semibold rounded-xl transition-all duration-200"
            style={activeTab === 'overview' ? { background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))', color: 'white', boxShadow: '0 2px 8px rgb(27 42 74 / 0.2)' } : { background: 'transparent', color: 'var(--text-secondary)', border: 'none' }}>
            Student Overview
          </button>
          <button onClick={() => setActiveTab('records')}
            className="px-5 py-2 text-xs font-semibold rounded-xl transition-all duration-200"
            style={activeTab === 'records' ? { background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))', color: 'white', boxShadow: '0 2px 8px rgb(27 42 74 / 0.2)' } : { background: 'transparent', color: 'var(--text-secondary)', border: 'none' }}>
            All Installments
          </button>
        </div>

        {/* Search */}
        <div className="p-4 flex items-center gap-4 print:hidden" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="relative flex-1 max-w-md">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-surface-hover)' }}>
              <Search className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            </div>
            <input type="text" placeholder="Search by student name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2.5 text-sm" style={{ paddingLeft: '3rem', borderRadius: '999px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }} />
          </div>
        </div>

        {activeTab === 'overview' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {studentFeeSummaries.map((summary) => (
              <div key={summary.student.id} className="card p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{summary.student.name}</h3>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{summary.student.email}</p>
                  </div>
                  {summary.hasOverdue && (
                    <span className="badge-pill" style={{ background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }}>overdue</span>
                  )}
                </div>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm p-3 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Total Fee</span>
                    <span className="font-bold" style={{ color: 'var(--text-primary)' }}>₹{summary.totalFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm p-3 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Paid</span>
                    <span className="font-bold" style={{ color: '#16a34a' }}>₹{summary.paidAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm p-3 rounded-xl font-bold" style={{ background: 'rgba(240, 168, 48, 0.08)', border: '1px solid rgba(240, 168, 48, 0.15)' }}>
                    <span className="text-xs" style={{ color: 'var(--text-primary)' }}>Remaining</span>
                    <span style={{ color: 'var(--color-gold)' }}>₹{summary.remaining.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex gap-2 print:hidden">
                  <button onClick={() => handleSendReminder(summary.student.id)} disabled={summary.remaining === 0}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 text-xs font-semibold rounded-xl disabled:opacity-50"
                    style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                    <Bell className="w-3 h-3 mr-1.5" /> Remind
                  </button>
                  <button onClick={() => setActiveTab('records')}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 text-xs font-semibold rounded-xl"
                    style={{ background: 'var(--color-cream-light)', border: '1px solid var(--color-cream)', color: 'var(--text-primary)' }}>
                    View Details
                  </button>
                </div>
              </div>
            ))}
            {studentFeeSummaries.length === 0 && (
              <div className="col-span-full text-center py-12" style={{ color: 'var(--text-muted)' }}>No fee records found for students.</div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Title / Installment</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th className="text-right print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFees.map((fee) => (
                  <tr key={fee.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                    <td>
                      <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{getStudentName(fee.studentId)}</div>
                      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{fee.studentId}</div>
                    </td>
                    <td className="font-medium" style={{ color: 'var(--text-primary)' }}>{fee.title}</td>
                    <td className="font-medium" style={{ color: 'var(--text-primary)' }}>₹{fee.amount.toLocaleString()}</td>
                    <td className="whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>{new Date(fee.dueDate).toLocaleDateString()}</td>
                    <td className="whitespace-nowrap">
                      <span className="badge-pill" style={
                        fee.status === 'paid' ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } :
                        fee.status === 'pending' ? { background: 'rgba(234, 179, 8, 0.1)', color: '#ca8a04', border: '1px solid rgba(234, 179, 8, 0.2)' } :
                        { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                      }>{fee.status}</span>
                    </td>
                    <td className="whitespace-nowrap text-right text-sm font-medium print:hidden">
                      {fee.status !== 'paid' ? (
                        <button onClick={() => { setSelectedFeeForPayment(fee); setPaymentModalOpen(true); }}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg mr-2"
                          style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                          <CreditCard className="w-3 h-3 mr-1" /> Pay
                        </button>
                      ) : (
                        <button onClick={() => { setSelectedReceipt(fee); setReceiptModalOpen(true); }}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg mr-2"
                          style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                          <FileText className="w-3 h-3 mr-1" /> Receipt
                        </button>
                      )}
                      <button onClick={() => handleOpenForm(fee)} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] bg-transparent border-none mr-1" style={{ color: 'var(--text-secondary)' }}>
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteFee(fee.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 bg-transparent border-none" style={{ color: '#dc2626' }}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredFees.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center" style={{ color: 'var(--text-muted)' }}>No fee records found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Fee Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md overflow-hidden flex flex-col" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)' }}>
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white">{editingFee ? 'Edit Fee Record' : 'Add Fee Record'}</h2>
              <button onClick={() => setIsFormOpen(false)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Student</label>
                <select required value={formData.studentId} onChange={e => setFormData({...formData, studentId: e.target.value})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                  <option value="" disabled>Select a student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Title / Installment Name</label>
                <input type="text" required placeholder="e.g., Installment 1" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Amount (₹)</label>
                <input type="number" required min="0" value={formData.amount || ''} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Due Date</label>
                <input type="date" required value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Status</label>
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end space-x-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-sm font-medium rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>Cancel</button>
                <button type="submit" className="btn-gradient px-5 py-2 text-sm font-semibold rounded-xl">{editingFee ? 'Update Record' : 'Save Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {paymentModalOpen && selectedFeeForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md overflow-hidden flex flex-col" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)' }}>
            <div className="p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center"><CreditCard className="w-5 h-5 mr-2" /> Secure Payment</h2>
            </div>
            <div className="p-5 space-y-4">
              <div className="p-4 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Paying for</p>
                <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{getStudentName(selectedFeeForPayment.studentId)}</p>
                <div className="mt-2 flex justify-between items-end">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{selectedFeeForPayment.title}</p>
                  <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>₹{selectedFeeForPayment.amount.toLocaleString()}</p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="flex items-center p-3 rounded-xl cursor-pointer" style={{ border: '1.5px solid var(--color-gold)', background: 'rgba(240, 168, 48, 0.05)' }}>
                  <input type="radio" name="payment_method" defaultChecked className="mr-2" />
                  <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Credit / Debit Card</span>
                </label>
                <label className="flex items-center p-3 rounded-xl cursor-pointer" style={{ border: '1px solid var(--border-color)', background: 'var(--bg-surface-hover)' }}>
                  <input type="radio" name="payment_method" className="mr-2" />
                  <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>UPI / Net Banking</span>
                </label>
              </div>
              <button onClick={processPayment} disabled={isProcessingPayment}
                className="w-full btn-gradient py-3 text-sm font-semibold flex items-center justify-center disabled:opacity-70" style={{ borderRadius: '999px' }}>
                {isProcessingPayment ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>) : `Pay ₹${selectedFeeForPayment.amount.toLocaleString()}`}
              </button>
              <button onClick={() => setPaymentModalOpen(false)} disabled={isProcessingPayment}
                className="w-full py-2 text-sm bg-transparent border-none" style={{ color: 'var(--text-secondary)' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptModalOpen && selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-lg overflow-hidden flex flex-col" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)' }}>
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center"><FileText className="w-5 h-5 mr-2" /> Payment Receipt</h2>
              <div className="flex gap-2">
                <button onClick={handleDownloadReceipt} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none" title="Download PDF"><Download className="w-5 h-5" /></button>
                <button onClick={() => setReceiptModalOpen(false)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="p-6" id="receipt-content">
              <div className="text-center mb-6 pb-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
                <h1 className="text-xl font-bold gradient-text">EduManage Institute</h1>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>123 Education Lane, Knowledge City</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>contact@edumanage.com | +1 234 567 890</p>
              </div>
              <div className="flex justify-between mb-6">
                <div>
                  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Receipt To:</p>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{getStudentName(selectedReceipt.studentId)}</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{getStudentEmail(selectedReceipt.studentId)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Receipt Details:</p>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>No: REC-{selectedReceipt.id.split('-')[1]}</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Date: {new Date(selectedReceipt.paymentDate || Date.now()).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="p-4 rounded-xl mb-4" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{selectedReceipt.title}</p>
                  </div>
                  <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>₹{selectedReceipt.amount.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex justify-end p-3 rounded-xl" style={{ background: 'rgba(22, 163, 74, 0.05)', border: '1px solid rgba(22, 163, 74, 0.15)' }}>
                <div>
                  <span className="text-sm font-semibold mr-4" style={{ color: 'var(--text-primary)' }}>Total Paid:</span>
                  <span className="text-xl font-bold" style={{ color: '#16a34a' }}>₹{selectedReceipt.amount.toLocaleString()}</span>
                </div>
              </div>
              <div className="text-center text-xs mt-6 pt-4" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)' }}>
                <p>Thank you for your payment!</p>
                <p className="mt-1">This is a computer-generated receipt.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
