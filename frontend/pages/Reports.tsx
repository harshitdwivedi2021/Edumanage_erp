import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { FileText, Download } from 'lucide-react';

type ReportTab = 'fees' | 'attendance' | 'exams';

const COLORS = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6'];

export function Reports() {
  const { students, teachers, batches, fees, attendance, performance, exams } = useCMS();
  const [activeTab, setActiveTab] = useState<ReportTab>('fees');

  // Fee Reports
  const paidFees = fees.filter(f => f.status === 'paid');
  const pendingFees = fees.filter(f => f.status === 'pending');
  const overdueFees = fees.filter(f => f.status === 'overdue');
  const totalRevenue = paidFees.reduce((sum, f) => sum + f.amount, 0);
  const totalPending = pendingFees.reduce((sum, f) => sum + f.amount, 0);
  const totalOverdue = overdueFees.reduce((sum, f) => sum + f.amount, 0);

  const feeStatusData = [
    { name: 'Paid', value: paidFees.length, amount: totalRevenue },
    { name: 'Pending', value: pendingFees.length, amount: totalPending },
    { name: 'Overdue', value: overdueFees.length, amount: totalOverdue },
  ];

  const monthlyRevenue = Array.from({ length: 12 }, (_, i) => {
    const monthFees = paidFees.filter(f => f.paymentDate && new Date(f.paymentDate).getMonth() === i);
    return {
      name: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
      revenue: monthFees.reduce((sum, f) => sum + f.amount, 0),
    };
  });

  // Attendance Reports
  const batchAttendanceData = batches.map(batch => {
    const batchRecords = attendance.filter(a => a.batchId === batch.id);
    const batchStudents = students.filter(s => s.batchIds.includes(batch.id));
    const totalPresent = batchRecords.reduce((sum, r) => sum + r.presentStudentIds.length, 0);
    const totalPossible = batchRecords.length * batchStudents.length;
    const rate = totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 0;
    return { name: batch.name, rate, sessions: batchRecords.length };
  });

  // Exam Reports
  const examResultsData = exams.map(exam => {
    const examPerf = performance.filter(p => p.examId === exam.id);
    const avgScore = examPerf.length > 0
      ? Math.round(examPerf.reduce((sum, p) => sum + (p.score / p.maxScore) * 100, 0) / examPerf.length)
      : 0;
    const passRate = examPerf.length > 0
      ? Math.round(examPerf.filter(p => (p.score / p.maxScore) >= 0.4).length / examPerf.length * 100)
      : 0;
    return { name: exam.title, batch: batches.find(b => b.id === exam.batchId)?.name || '', avgScore, passRate, students: examPerf.length };
  });

  const tabs = [
    { key: 'fees' as ReportTab, label: 'Fee Reports' },
    { key: 'attendance' as ReportTab, label: 'Attendance Reports' },
    { key: 'exams' as ReportTab, label: 'Exam Reports' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Reports</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Analytics & Insights</p>
        </div>
        <button 
          onClick={() => window.print()}
          className="btn-gradient px-4 py-2 text-sm font-semibold rounded-xl flex items-center print:hidden"
        >
           <Download className="w-4 h-4 mr-2" /> Download Document
        </button>
      </div>

      {/* Tabs — rounded pill style */}
      <div className="flex gap-2 p-1.5 rounded-2xl mb-2 overflow-x-auto hide-scrollbar print:hidden" style={{ background: 'var(--bg-surface-hover)', display: 'inline-flex', border: '1px solid var(--border-color)' }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="px-5 py-2 text-xs font-semibold rounded-xl transition-all duration-200"
            style={activeTab === tab.key ? {
              background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))',
              color: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            } : {
              background: 'transparent',
              color: 'var(--text-secondary)',
              border: 'none',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Fee Reports */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Total Revenue</p>
              <p className="text-3xl font-bold mt-2" style={{ color: '#10b981' }}>₹{totalRevenue.toLocaleString()}</p>
              <p className="text-sm mt-2 font-medium" style={{ color: 'var(--text-muted)' }}>{paidFees.length} payments received</p>
            </div>
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Pending Amount</p>
              <p className="text-3xl font-bold mt-2" style={{ color: '#f59e0b' }}>₹{totalPending.toLocaleString()}</p>
              <p className="text-sm mt-2 font-medium" style={{ color: 'var(--text-muted)' }}>{pendingFees.length} pending payments</p>
            </div>
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Overdue Amount</p>
              <p className="text-3xl font-bold mt-2" style={{ color: '#ef4444' }}>₹{totalOverdue.toLocaleString()}</p>
              <p className="text-sm mt-2 font-medium" style={{ color: 'var(--text-muted)' }}>{overdueFees.length} overdue payments</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card p-6">
              <h3 className="text-base font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Monthly Revenue</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRevenue}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.85} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                    <XAxis dataKey="name" fontSize={12} stroke="var(--text-muted)" axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={v => `₹${v}`} fontSize={12} stroke="var(--text-muted)" axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="revenue" fill="var(--color-navy)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-base font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Fee Status Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={feeStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={4} label>
                      {feeStatusData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Reports */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Total Students</p>
              <p className="text-3xl font-bold mt-2" style={{ color: 'var(--text-primary)' }}>{students.length}</p>
            </div>
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Total Sessions</p>
              <p className="text-3xl font-bold mt-2" style={{ color: 'var(--text-primary)' }}>{attendance.length}</p>
            </div>
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Active Batches</p>
              <p className="text-3xl font-bold mt-2" style={{ color: 'var(--text-primary)' }}>{batches.length}</p>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-base font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Attendance Rate by Batch</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={batchAttendanceData}>
                  <defs>
                    <linearGradient id="attendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="name" fontSize={12} stroke="var(--text-muted)" axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={v => `${v}%`} fontSize={12} stroke="var(--text-muted)" axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
                  <Bar dataKey="rate" fill="url(#attendGradient)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card overflow-hidden">
            <table>
              <thead>
                <tr>
                  <th>Batch</th>
                  <th>Sessions</th>
                  <th>Attendance Rate</th>
                </tr>
              </thead>
              <tbody>
                {batchAttendanceData.map(b => (
                  <tr key={b.name}>
                    <td className="font-medium" style={{ color: 'var(--text-primary)' }}>{b.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{b.sessions}</td>
                    <td>
                      <span className="badge-pill" style={
                        b.rate >= 75 ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } :
                        b.rate >= 50 ? { background: 'rgba(234, 179, 8, 0.1)', color: '#ca8a04', border: '1px solid rgba(234, 179, 8, 0.2)' } :
                        { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                      }>
                        {b.rate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Exam Reports */}
      {activeTab === 'exams' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Total Exams</p>
              <p className="text-3xl font-bold mt-2" style={{ color: 'var(--text-primary)' }}>{exams.length}</p>
            </div>
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Results Recorded</p>
              <p className="text-3xl font-bold mt-2" style={{ color: 'var(--text-primary)' }}>{performance.length}</p>
            </div>
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Avg Pass Rate</p>
              <p className="text-3xl font-bold mt-2" style={{ color: 'var(--text-primary)' }}>
                {examResultsData.length > 0 ? Math.round(examResultsData.reduce((s, e) => s + e.passRate, 0) / examResultsData.length) : 0}%
              </p>
            </div>
          </div>

          <div className="card overflow-hidden">
            <table>
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Batch</th>
                  <th>Students</th>
                  <th>Avg Score</th>
                  <th>Pass Rate</th>
                </tr>
              </thead>
              <tbody>
                {examResultsData.map((exam, i) => (
                  <tr key={i}>
                    <td className="font-medium" style={{ color: 'var(--text-primary)' }}>{exam.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{exam.batch}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{exam.students}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{exam.avgScore}%</td>
                    <td>
                      <span className="badge-pill" style={
                        exam.passRate >= 75 ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } :
                        exam.passRate >= 50 ? { background: 'rgba(234, 179, 8, 0.1)', color: '#ca8a04', border: '1px solid rgba(234, 179, 8, 0.2)' } :
                        { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                      }>
                        {exam.passRate}%
                      </span>
                    </td>
                  </tr>
                ))}
                {examResultsData.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-4" style={{ color: 'var(--text-muted)' }}>No exam results available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
