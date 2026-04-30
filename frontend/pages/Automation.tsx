import React, { useState } from 'react';
import { automationApi } from '../services/api';
import {
  Zap,
  IndianRupee,
  ClipboardCheck,
  Loader2,
  Send,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
} from 'lucide-react';

type Tab = 'fee-reminders' | 'attendance-analytics';

export function Automation() {
  const [activeTab, setActiveTab] = useState<Tab>('fee-reminders');

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'fee-reminders', label: 'Auto Fee Reminders', icon: IndianRupee },
    { id: 'attendance-analytics', label: 'Attendance Analytics', icon: ClipboardCheck },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Zap className="w-6 h-6 text-amber-500" />
          Automation
        </h1>
        <p className="text-xs uppercase tracking-wider mt-1" style={{ color: 'var(--text-muted)' }}>
          Automated fee reminders and AI-powered attendance analytics
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 rounded-2xl border" style={{ background: 'var(--bg-surface-hover)', borderColor: 'var(--border-color)', display: 'inline-flex' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all"
            style={activeTab === tab.id ? { background: 'var(--color-navy)', color: 'white' } : { background: 'transparent', color: 'var(--text-secondary)' }}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card p-6">
        {activeTab === 'fee-reminders' && <FeeRemindersTab />}
        {activeTab === 'attendance-analytics' && <AttendanceAnalyticsTab />}
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━ Auto Fee Reminders ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function FeeRemindersTab() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    message: string;
    reminders: Array<{ studentId: string; studentName: string; totalDue: number; feeCount: number; whatsappSent: boolean }>;
  } | null>(null);
  const [error, setError] = useState('');

  const handleTrigger = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await automationApi.triggerFeeReminders();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to send fee reminders.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Automatic Fee Reminders</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Sends fee reminders to all students with pending or overdue fees. If WhatsApp is configured, reminders are sent via WhatsApp.
        </p>
      </div>

      <button
        onClick={handleTrigger}
        disabled={loading}
        className="btn-gradient px-5 py-2.5 text-sm font-bold uppercase tracking-wider disabled:opacity-50 inline-flex items-center gap-2 rounded-xl mt-2"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Send Fee Reminders
      </button>

      {error && <div className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{error}</div>}

      {result && (
        <div className="space-y-4 mt-6">
          <div className="border p-3 text-sm flex items-center gap-2 rounded-xl" style={{ background: 'rgba(34, 197, 94, 0.1)', borderColor: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' }}>
            <CheckCircle className="w-4 h-4" />
            <span className="font-semibold">{result.message}</span>
          </div>

          {result.reminders.length > 0 && (
            <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left" style={{ background: 'var(--bg-surface-hover)', borderColor: 'var(--border-color)' }}>
                    <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>Student</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>Pending Fees</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>Total Due</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>WhatsApp</th>
                  </tr>
                </thead>
                <tbody>
                  {result.reminders.map((r, i) => (
                    <tr key={i} className="border-b last:border-0" style={{ borderColor: 'var(--border-color)' }}>
                      <td className="px-4 py-3 font-semibold" style={{ color: 'var(--text-primary)' }}>{r.studentName}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>{r.feeCount}</td>
                      <td className="px-4 py-3 font-bold text-red-500">₹{r.totalDue.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        {r.whatsappSent ? (
                          <span className="text-green-500 text-xs font-bold inline-flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Sent</span>
                        ) : (
                          <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Not configured</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ━━━━━━━━━━━━ Attendance Analytics ━━━━━━━━━━━━━━━━━━━━━━━━━━
function AttendanceAnalyticsTab() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{
    overallAvg: number;
    totalStudents: number;
    critical: number;
    warning: number;
    good: number;
    alertsSent: number;
    batchStats: Array<{ batchId: string; batchName: string; totalSessions: number; avgAttendance: number }>;
    studentStats: Array<{ studentId: string; name: string; totalClasses: number; attended: number; percentage: number; status: string }>;
    aiInsights: string | null;
  } | null>(null);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    setLoading(true);
    setError('');
    setData(null);
    try {
      const result = await automationApi.getAttendanceAnalytics();
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Failed to generate analytics.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Attendance Analytics & Auto Alerts</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Analyzes attendance data, identifies at-risk students, sends automatic alerts, and provides AI-powered insights.
        </p>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="btn-gradient px-5 py-2.5 text-sm font-bold uppercase tracking-wider disabled:opacity-50 inline-flex items-center gap-2 mt-2 rounded-xl"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardCheck className="w-4 h-4" />}
        Run Analytics
      </button>

      {error && <div className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{error}</div>}

      {data && (
        <div className="space-y-6 mt-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard label="Avg Attendance" value={`${data.overallAvg}%`} color="blue" />
            <StatCard label="Total Students" value={data.totalStudents} color="slate" />
            <StatCard label="Good (75%+)" value={data.good} color="green" />
            <StatCard label="Warning (50-74%)" value={data.warning} color="amber" />
            <StatCard label="Critical (<50%)" value={data.critical} color="red" />
            <StatCard label="Alerts Sent" value={data.alertsSent} color="purple" />
          </div>

          {/* Batch Stats */}
          {data.batchStats.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>Batch-wise Attendance</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.batchStats.map(b => (
                  <div key={b.batchId} className="border p-4 rounded-xl flex flex-col justify-between" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface-hover)' }}>
                    <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{b.batchName}</p>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{b.totalSessions} sessions</span>
                      <span className={`text-xl font-black ${
                        b.avgAttendance >= 75 ? 'text-green-500' : b.avgAttendance >= 50 ? 'text-amber-500' : 'text-red-500'
                      }`}>
                        {b.avgAttendance}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full mt-3 overflow-hidden" style={{ background: 'var(--bg-body)' }}>
                      <div
                        className={`h-full rounded-full ${
                          b.avgAttendance >= 75 ? 'bg-green-500' : b.avgAttendance >= 50 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${b.avgAttendance}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* At-Risk Students */}
          {data.studentStats.filter(s => s.status !== 'Good').length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                At-Risk Students
              </h3>
              <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left" style={{ background: 'var(--bg-surface-hover)', borderColor: 'var(--border-color)' }}>
                      <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>Student</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>Attended</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>Total</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>%</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.studentStats
                      .filter(s => s.status !== 'Good')
                      .map((s, i) => (
                        <tr key={i} className="border-b last:border-0" style={{ borderColor: 'var(--border-color)' }}>
                          <td className="px-4 py-3 font-semibold" style={{ color: 'var(--text-primary)' }}>{s.name}</td>
                          <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{s.attended}</td>
                          <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{s.totalClasses}</td>
                          <td className="px-4 py-3 font-black" style={{ color: 'var(--text-primary)' }}>{s.percentage}%</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                              s.status === 'Critical' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
                            }`}>
                              {s.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AI Insights */}
          {data.aiInsights && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                <TrendingDown className="w-4 h-4 text-purple-500" />
                AI-Powered Insights
              </h3>
              <div className="prose prose-sm max-w-none border rounded-xl p-5" style={{ background: 'rgba(139, 92, 246, 0.05)', borderColor: 'rgba(139, 92, 246, 0.2)' }}>
                <SimpleMarkdown content={data.aiInsights} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'rgba(59, 130, 246, 0.05)',
    slate: 'var(--bg-surface-hover)',
    green: 'rgba(34, 197, 94, 0.05)',
    amber: 'rgba(245, 158, 11, 0.05)',
    red: 'rgba(239, 68, 68, 0.05)',
    purple: 'rgba(139, 92, 246, 0.05)',
  };
  const borderColorMap: Record<string, string> = {
    blue: 'rgba(59, 130, 246, 0.2)',
    slate: 'var(--border-color)',
    green: 'rgba(34, 197, 94, 0.2)',
    amber: 'rgba(245, 158, 11, 0.2)',
    red: 'rgba(239, 68, 68, 0.2)',
    purple: 'rgba(139, 92, 246, 0.2)',
  };
  const labelColor: Record<string, string> = {
    blue: 'text-blue-500',
    slate: 'text-slate-500',
    green: 'text-green-500',
    amber: 'text-amber-500',
    red: 'text-red-500',
    purple: 'text-purple-500',
  };

  return (
    <div className="border p-4 rounded-xl flex flex-col justify-center" style={{ background: colorMap[color] || colorMap.slate, borderColor: borderColorMap[color] || borderColorMap.slate }}>
      <p className={`text-[10px] font-bold uppercase tracking-wider ${labelColor[color] || 'text-slate-400'}`}>{label}</p>
      <p className="text-xl font-black mt-1" style={{ color: 'var(--text-primary)' }}>{value}</p>
    </div>
  );
}

function SimpleMarkdown({ content }: { content: string }) {
  const html = content
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-bold mt-4 mb-2" style="color: var(--text-primary)">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold mt-5 mb-3" style="color: var(--text-primary)">$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color: var(--text-primary)">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc text-sm" style="color: var(--text-secondary)">$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal text-sm" style="color: var(--text-secondary)">$1</li>')
    .replace(/\n\n/g, '</p><p class="text-sm my-2" style="color: var(--text-secondary)">')
    .replace(/\n/g, '<br />');

  return (
    <div
      className="text-sm"
      style={{ color: 'var(--text-secondary)' }}
      dangerouslySetInnerHTML={{ __html: `<p class="text-sm my-2" style="color: var(--text-secondary)">${html}</p>` }}
    />
  );
}
