import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { paymentApi } from '../services/api';
import { IndianRupee, CreditCard, AlertCircle, CheckCircle, X } from 'lucide-react';

export function Payments() {
  const { students, fees, updateFee } = useCMS();

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<{ id: string, amount: number, studentId: string } | null>(null);
  const [paymentMode, setPaymentMode] = useState('cash');
  const [referenceNo, setReferenceNo] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const pendingFees = fees.filter(f => f.status === 'pending' || f.status === 'overdue');
  const paidFees = fees.filter(f => f.status === 'paid');

  const handlePayClick = (feeId: string, amount: number, studentId: string) => {
    setSelectedFee({ id: feeId, amount, studentId });
    setPaymentMode('cash');
    setReferenceNo('');
    setPaymentModalOpen(true);
  };

  const confirmPayment = async () => {
    if (!selectedFee) return;
    setIsProcessing(true);
    try {
      const result = await paymentApi.recordPayment({
        feeRecordId: selectedFee.id,
        studentId: selectedFee.studentId,
        amount: selectedFee.amount,
        mode: paymentMode,
        referenceNo: ['upi', 'card', 'netbanking'].includes(paymentMode) ? referenceNo : undefined
      });
      
      if (result.success) {
        const fee = fees.find(f => f.id === selectedFee.id);
        if (fee) {
          await updateFee({ ...fee, status: 'paid', paymentDate: new Date().toISOString().split('T')[0] });
        }
        setPaymentModalOpen(false);
      } else {
        alert(result.message || 'Payment failed');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to record payment.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unknown';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold gradient-text">Payments</h1>
        <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Manual Payment Collection</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)', boxShadow: '0 4px 12px rgb(22 163 74 / 0.2)' }}>
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Paid</p>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>₹{paidFees.reduce((s, f) => s + f.amount, 0).toLocaleString()}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" style={{ background: 'linear-gradient(135deg, var(--color-gold), #e67e22)', boxShadow: '0 4px 12px rgb(240 168 48 / 0.2)' }}>
            <IndianRupee className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Pending</p>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>₹{pendingFees.reduce((s, f) => s + f.amount, 0).toLocaleString()}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)', boxShadow: '0 4px 12px rgb(220 38 38 / 0.2)' }}>
            <AlertCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Overdue</p>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              ₹{fees.filter(f => f.status === 'overdue').reduce((s, f) => s + f.amount, 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Pending Payments */}
      <div className="card overflow-hidden">
        <div className="p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Pending Payments</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Title</th>
              <th>Amount</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {pendingFees.map(fee => (
              <tr key={fee.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{getStudentName(fee.studentId)}</td>
                <td style={{ color: 'var(--text-primary)' }}>{fee.title}</td>
                <td style={{ color: 'var(--text-primary)' }}>₹{fee.amount.toLocaleString()}</td>
                <td style={{ color: 'var(--text-primary)' }}>{fee.dueDate}</td>
                <td>
                  <span className="badge-pill" style={
                    fee.status === 'overdue'
                      ? { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                      : { background: 'rgba(234, 179, 8, 0.1)', color: '#ca8a04', border: '1px solid rgba(234, 179, 8, 0.2)' }
                  }>{fee.status}</span>
                </td>
                <td>
                  <button onClick={() => handlePayClick(fee.id, fee.amount, fee.studentId)}
                    className="btn-gradient px-4 py-1.5 text-xs font-semibold inline-flex items-center rounded-lg">
                    <CreditCard className="w-3 h-3 mr-1" /> Pay Now
                  </button>
                </td>
              </tr>
            ))}
            {pendingFees.length === 0 && (
              <tr><td colSpan={6} className="text-center py-4" style={{ color: 'var(--text-muted)' }}>No pending payments</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Payment History */}
      <div className="card overflow-hidden">
        <div className="p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Payment History</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Title</th>
              <th>Amount</th>
              <th>Payment Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {paidFees.map(fee => (
              <tr key={fee.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{getStudentName(fee.studentId)}</td>
                <td style={{ color: 'var(--text-primary)' }}>{fee.title}</td>
                <td style={{ color: 'var(--text-primary)' }}>₹{fee.amount.toLocaleString()}</td>
                <td style={{ color: 'var(--text-primary)' }}>{fee.paymentDate || '—'}</td>
                <td>
                  <span className="badge-pill" style={{ background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' }}>paid</span>
                </td>
              </tr>
            ))}
            {paidFees.length === 0 && (
              <tr><td colSpan={5} className="text-center py-4" style={{ color: 'var(--text-muted)' }}>No payment records</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Manual Payment Modal */}
      {paymentModalOpen && selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-sm overflow-hidden flex flex-col" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)' }}>
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center">
                <IndianRupee className="w-4 h-4 mr-2" />
                Record Payment
              </h2>
              <button 
                onClick={() => setPaymentModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5 space-y-4">
              <div className="text-center p-4 rounded-xl" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)' }}>
                <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Amount to Pay</p>
                <p className="text-2xl font-bold font-mono" style={{ color: 'var(--color-navy)' }}>₹{selectedFee.amount.toLocaleString()}</p>
                <p className="text-sm font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>{getStudentName(selectedFee.studentId)}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Payment Mode</label>
                <select 
                  value={paymentMode} 
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                >
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="netbanking">Net Banking</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>

              {['upi', 'card', 'netbanking', 'cheque'].includes(paymentMode) && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    {paymentMode === 'cheque' ? 'Cheque No.' : 'Transaction / Reference No.'}
                  </label>
                  <input 
                    type="text" 
                    placeholder={`Enter ${paymentMode === 'cheque' ? 'cheque' : 'reference'} number`}
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl text-sm"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button 
                  onClick={() => setPaymentModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl"
                  style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmPayment}
                  disabled={isProcessing || (['upi', 'card', 'netbanking', 'cheque'].includes(paymentMode) && !referenceNo.trim())}
                  className="btn-gradient px-5 py-2 text-sm font-semibold rounded-xl flex items-center justify-center disabled:opacity-50"
                  style={{ minWidth: '120px' }}
                >
                  {isProcessing ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
