import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Teacher, SalaryRecord, TeacherPerformance } from '../types';
import { ArrowLeft, BookOpen, Calendar, DollarSign, Star, Plus, Trash2 } from 'lucide-react';

export function TeacherDetails({ teacher, onBack }: { teacher: Teacher, onBack: () => void }) {
  const { batches, salaries, teacherPerformances, addSalary, deleteSalary, addTeacherPerformance, deleteTeacherPerformance } = useCMS();
  const [activeTab, setActiveTab] = useState<'overview' | 'salary' | 'performance'>('overview');

  const teacherBatches = batches.filter(b => b.teacherId === teacher.id);
  const teacherSalaries = salaries.filter(s => s.teacherId === teacher.id);
  const teacherReviews = teacherPerformances.filter(p => p.teacherId === teacher.id);

  const [newSalary, setNewSalary] = useState({ amount: '', month: '', status: 'paid' as const });
  const [newPerformance, setNewPerformance] = useState({ reviewDate: '', rating: '', feedback: '' });

  const handleAddSalary = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSalary.amount && newSalary.month) {
      addSalary({
        id: '',
        teacherId: teacher.id,
        amount: Number(newSalary.amount),
        month: newSalary.month,
        status: newSalary.status,
        paymentDate: newSalary.status === 'paid' ? new Date().toISOString().split('T')[0] : undefined
      });
      setNewSalary({ amount: '', month: '', status: 'paid' });
    }
  };

  const handleAddPerformance = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPerformance.reviewDate && newPerformance.rating && newPerformance.feedback) {
      addTeacherPerformance({
        id: '',
        teacherId: teacher.id,
        reviewDate: newPerformance.reviewDate,
        rating: Number(newPerformance.rating),
        feedback: newPerformance.feedback
      });
      setNewPerformance({ reviewDate: '', rating: '', feedback: '' });
    }
  };

  const tabs = [
    { key: 'overview' as const, label: 'Overview & Schedule' },
    { key: 'salary' as const, label: 'Salary Tracking' },
    { key: 'performance' as const, label: 'Performance Reports' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-[var(--color-cream)] rounded-xl bg-transparent border-none" style={{ color: 'var(--color-steel)' }}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--color-navy)' }}>{teacher.name}</h1>
          <p className="text-sm" style={{ color: 'var(--color-steel)' }}>{teacher.subject} • {teacher.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 rounded-2xl" style={{ background: 'var(--color-cream)', display: 'inline-flex' }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className="px-5 py-2 text-xs font-semibold rounded-xl transition-all duration-200"
            style={activeTab === tab.key ? {
              background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))', color: 'white', boxShadow: '0 2px 8px rgb(27 42 74 / 0.2)',
            } : { background: 'transparent', color: 'var(--color-steel)', border: 'none' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="text-sm font-bold mb-4 flex items-center" style={{ color: 'var(--color-navy)' }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              Subject Allocation
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 rounded-xl" style={{ background: 'var(--color-cream-light)', border: '1px solid var(--color-cream)' }}>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-steel)' }}>Primary Subject</span>
                <span className="font-semibold" style={{ color: 'var(--color-navy)' }}>{teacher.subject}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl" style={{ background: 'var(--color-cream-light)', border: '1px solid var(--color-cream)' }}>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-steel)' }}>Assigned Batches</span>
                <span className="font-semibold" style={{ color: 'var(--color-navy)' }}>{teacherBatches.length}</span>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-bold mb-4 flex items-center" style={{ color: 'var(--color-navy)' }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2" style={{ background: 'linear-gradient(135deg, var(--color-steel), var(--color-gold))' }}>
                <Calendar className="w-4 h-4 text-white" />
              </div>
              Lecture Schedule
            </h3>
            {teacherBatches.length > 0 ? (
              <div className="space-y-2">
                {teacherBatches.map(batch => (
                  <div key={batch.id} className="p-3 rounded-xl" style={{ background: 'var(--color-cream-light)', border: '1px solid var(--color-cream)' }}>
                    <div className="font-semibold" style={{ color: 'var(--color-navy)' }}>{batch.name} {batch.course ? `- ${batch.course}` : ''}</div>
                    <div className="text-xs mt-1" style={{ color: 'var(--color-steel)' }}>{batch.schedule}</div>
                    <div className="text-xs font-semibold mt-1" style={{ color: 'var(--color-gold)' }}>{batch.enrolled} / {batch.capacity} Students</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm" style={{ color: 'var(--color-steel)' }}>No batches assigned yet.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'salary' && (
        <div className="card p-5">
          <h3 className="text-sm font-bold mb-4 flex items-center" style={{ color: 'var(--color-navy)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2" style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)' }}>
              <DollarSign className="w-4 h-4 text-white" />
            </div>
            Salary Records
          </h3>

          <form onSubmit={handleAddSalary} className="mb-4 grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-xl" style={{ background: 'var(--color-cream-light)', border: '1px solid var(--color-cream)' }}>
            <input type="number" placeholder="Amount (₹)" value={newSalary.amount} onChange={e => setNewSalary({...newSalary, amount: e.target.value})} className="text-sm" required />
            <input type="month" value={newSalary.month} onChange={e => setNewSalary({...newSalary, month: e.target.value})} className="text-sm" required />
            <select value={newSalary.status} onChange={e => setNewSalary({...newSalary, status: e.target.value as 'paid' | 'pending'})} className="text-sm">
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
            </select>
            <button type="submit" className="btn-gradient px-3 py-2 text-sm font-semibold flex items-center justify-center rounded-xl">
              <Plus className="w-4 h-4 mr-1" /> Add Record
            </button>
          </form>

          <div className="card overflow-hidden">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Payment Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teacherSalaries.map(salary => (
                  <tr key={salary.id} className="hover:bg-[var(--color-cream-light)] transition-colors">
                    <td style={{ color: 'var(--color-navy)' }}>{salary.month}</td>
                    <td style={{ color: 'var(--color-navy)' }}>₹{salary.amount}</td>
                    <td>
                      <span className="badge-pill" style={
                        salary.status === 'paid'
                          ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' }
                          : { background: 'rgba(234, 179, 8, 0.1)', color: '#ca8a04', border: '1px solid rgba(234, 179, 8, 0.2)' }
                      }>{salary.status}</span>
                    </td>
                    <td style={{ color: 'var(--color-navy)' }}>{salary.paymentDate || '-'}</td>
                    <td className="text-right">
                      <button onClick={() => deleteSalary(salary.id)} className="p-1.5 rounded-lg hover:bg-red-50 bg-transparent border-none" style={{ color: '#dc2626' }}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {teacherSalaries.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center" style={{ color: 'var(--color-steel)' }}>No salary records found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="card p-5">
          <h3 className="text-sm font-bold mb-4 flex items-center" style={{ color: 'var(--color-navy)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2" style={{ background: 'linear-gradient(135deg, var(--color-gold), #e67e22)' }}>
              <Star className="w-4 h-4 text-white" />
            </div>
            Performance Reviews
          </h3>

          <form onSubmit={handleAddPerformance} className="mb-4 grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-xl" style={{ background: 'var(--color-cream-light)', border: '1px solid var(--color-cream)' }}>
            <input type="date" value={newPerformance.reviewDate} onChange={e => setNewPerformance({...newPerformance, reviewDate: e.target.value})} className="text-sm" required />
            <input type="number" min="1" max="5" placeholder="Rating (1-5)" value={newPerformance.rating} onChange={e => setNewPerformance({...newPerformance, rating: e.target.value})} className="text-sm" required />
            <input type="text" placeholder="Feedback / Remarks" value={newPerformance.feedback} onChange={e => setNewPerformance({...newPerformance, feedback: e.target.value})} className="text-sm sm:col-span-2" required />
            <button type="submit" className="btn-gradient px-3 py-2 text-sm font-semibold flex items-center justify-center sm:col-span-4 rounded-xl">
              <Plus className="w-4 h-4 mr-1" /> Add Review
            </button>
          </form>

          <div className="space-y-3">
            {teacherReviews.map(review => (
              <div key={review.id} className="p-4 rounded-xl" style={{ background: 'var(--color-cream-light)', border: '1px solid var(--color-cream)' }}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center">
                    <div className="flex mr-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : ''}`}
                          style={{ color: i < review.rating ? 'var(--color-gold)' : 'var(--color-cream)' }} />
                      ))}
                    </div>
                    <span className="text-sm font-bold" style={{ color: 'var(--color-navy)' }}>{review.rating} / 5</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold" style={{ color: 'var(--color-steel)' }}>{review.reviewDate}</span>
                    <button onClick={() => deleteTeacherPerformance(review.id)} className="p-1.5 rounded-lg hover:bg-red-50 bg-transparent border-none" style={{ color: '#dc2626' }}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm" style={{ color: 'var(--color-navy)' }}>{review.feedback}</p>
              </div>
            ))}
            {teacherReviews.length === 0 && (
              <p className="text-center py-8 text-sm" style={{ color: 'var(--color-steel)' }}>No performance reviews found.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
