import React, { useState, useEffect } from 'react';
import { useCMS } from '../context/CMSContext';
import { salaryApi } from '../services/api';
import { IndianRupee, Users, CreditCard, Filter, CheckCircle, Search, Calendar } from 'lucide-react';

export function Salaries() {
  const { teachers, salaries, fetchData, user } = useCMS();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const currentMonthSalaries = salaries.filter(s => 
    s.month === months[selectedMonth - 1] && s.year === selectedYear.toString()
  );

  const unpaidTeachers = teachers.filter(t => 
    !currentMonthSalaries.some(s => s.teacherId === t.id)
  );

  const filteredTeachers = unpaidTeachers.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBulkPay = async () => {
    if (unpaidTeachers.length === 0) return;
    if (!confirm(`Are you sure you want to pay salaries for ${unpaidTeachers.length} teachers for ${months[selectedMonth - 1]} ${selectedYear}?`)) return;

    setIsProcessing(true);
    try {
      const teacherIds = unpaidTeachers.map(t => t.id);
      await salaryApi.bulkPay({
        month: months[selectedMonth - 1],
        year: selectedYear.toString(),
        teacherIds
      });
      alert('Bulk salaries paid successfully.');
      fetchData(); // Refresh global state
    } catch (err: any) {
      alert(err.message || 'Failed to pay bulk salaries');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Teacher Salaries</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Manage and process staff payroll</p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 rounded-xl text-sm"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
          >
            {months.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 rounded-xl text-sm"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
          >
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          {user.role === 'admin' && (
            <button 
              onClick={handleBulkPay}
              disabled={isProcessing || unpaidTeachers.length === 0}
              className="btn-gradient px-4 py-2 text-sm font-semibold rounded-xl flex items-center justify-center disabled:opacity-50"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Bulk Pay ({unpaidTeachers.length})
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" style={{ background: 'linear-gradient(135deg, #3b82f6, #60a5fa)', boxShadow: '0 4px 12px rgb(59 130 246 / 0.2)' }}>
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Total Teachers</p>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{teachers.length}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)', boxShadow: '0 4px 12px rgb(22 163 74 / 0.2)' }}>
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Paid this Month</p>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{currentMonthSalaries.length}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', boxShadow: '0 4px 12px rgb(245 158 11 / 0.2)' }}>
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Pending Payment</p>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{unpaidTeachers.length}</p>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex gap-4 items-center">
         <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <input 
              type="text"
              placeholder="Search teachers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl text-sm"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
            />
         </div>
         <div className="flex items-center gap-2 px-4 py-2 rounded-2xl cursor-pointer" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
            <Filter className="w-4 h-4" />
            <span className="text-sm font-semibold">Filter</span>
         </div>
      </div>

      {user.role === 'admin' && (
        <div className="card overflow-hidden">
          <div className="p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Pending Payments — {months[selectedMonth - 1]} {selectedYear}</h2>
          </div>
          <table>
            <thead>
              <tr>
                <th>Teacher Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Salary (Monthly)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.map(teacher => (
                <tr key={teacher.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                  <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{teacher.name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{teacher.email}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{teacher.phone || '—'}</td>
                  <td className="font-bold" style={{ color: 'var(--color-navy)' }}>₹{teacher.salary?.toLocaleString() || '0'}</td>
                  <td>
                    <button 
                      onClick={() => {
                          if(confirm(`Pay ₹${teacher.salary} to ${teacher.name}?`)) {
                             // Individual pay logic if needed, but bulk handle is primary
                          }
                      }}
                      className="px-4 py-1.5 text-xs font-semibold rounded-lg"
                      style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      Pay Individual
                    </button>
                  </td>
                </tr>
              ))}
              {filteredTeachers.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No pending payments for this month</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Recent History */}
      <div className="card overflow-hidden">
        <div className="p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{user.role === 'admin' ? 'Recent History' : 'My Salary History'}</h2>
        </div>
        <table>
          <thead>
            <tr>
              {user.role === 'admin' && <th>Teacher</th>}
              <th>Month</th>
              <th>Year</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Download</th>
            </tr>
          </thead>
          <tbody>
            {(user.role === 'admin' ? salaries : salaries.filter(s => s.teacherId === user.teacherId)).map(salary => {
              const teacher = teachers.find(t => t.id === salary.teacherId);
              return (
                <tr key={salary.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                  {user.role === 'admin' && <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{teacher?.name || 'Unknown'}</td>}
                  <td style={{ color: 'var(--text-secondary)' }}>{salary.month}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{salary.year}</td>
                  <td className="font-bold" style={{ color: 'var(--text-primary)' }}>₹{salary.amount.toLocaleString()}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{new Date(salary.date || salary.paymentDate).toLocaleDateString()}</td>
                  <td>
                    <span className="badge-pill" style={{ background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' }}>paid</span>
                  </td>
                  <td>
                    <button className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 border-none hover:bg-blue-500/20">
                       <CreditCard className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
