import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Calendar as CalendarIcon, Check, X, QrCode, FileText, Users, GraduationCap, Loader2, Download } from 'lucide-react';
import { motion } from 'motion/react';

export function Attendance() {
  const { batches, students, teachers, attendance, teacherAttendance, markAttendance, markTeacherAttendance } = useCMS();
  const [activeTab, setActiveTab] = useState<'students' | 'teachers' | 'report'>('students');
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  const selectedBatch = batches.find(b => b.id === selectedBatchId);
  const enrolledStudents = students.filter(s => s.batchIds.includes(selectedBatchId));
  const currentAttendanceRecord = attendance.find(a => a.batchId === selectedBatchId && a.date === selectedDate);
  const presentStudentIds = currentAttendanceRecord?.presentStudentIds || [];

  const handleToggleStudentAttendance = (studentId: string) => {
    let newPresentIds = [...presentStudentIds];
    if (newPresentIds.includes(studentId)) { newPresentIds = newPresentIds.filter(id => id !== studentId); }
    else { newPresentIds.push(studentId); }
    markAttendance({ id: currentAttendanceRecord?.id || `att-${Date.now()}`, batchId: selectedBatchId, date: selectedDate, presentStudentIds: newPresentIds });
  };

  const handleMarkAllStudents = (present: boolean) => {
    markAttendance({ id: currentAttendanceRecord?.id || `att-${Date.now()}`, batchId: selectedBatchId, date: selectedDate, presentStudentIds: present ? enrolledStudents.map(s => s.id) : [] });
  };

  const currentTeacherAttendance = teacherAttendance.find(a => a.date === selectedDate);
  const presentTeacherIds = currentTeacherAttendance?.presentTeacherIds || [];

  const handleToggleTeacherAttendance = (teacherId: string) => {
    let newPresentIds = [...presentTeacherIds];
    if (newPresentIds.includes(teacherId)) { newPresentIds = newPresentIds.filter(id => id !== teacherId); }
    else { newPresentIds.push(teacherId); }
    markTeacherAttendance({ id: currentTeacherAttendance?.id || `tatt-${Date.now()}`, date: selectedDate, presentTeacherIds: newPresentIds });
  };

  const handleMarkAllTeachers = (present: boolean) => {
    markTeacherAttendance({ id: currentTeacherAttendance?.id || `tatt-${Date.now()}`, date: selectedDate, presentTeacherIds: present ? teachers.map(t => t.id) : [] });
  };

  const simulateQRScan = () => {
    setIsScanning(true);
    setScanResult(null);
    setTimeout(() => {
      setIsScanning(false);
      if (activeTab === 'students' && enrolledStudents.length > 0) {
        const randomStudent = enrolledStudents[Math.floor(Math.random() * enrolledStudents.length)];
        if (!presentStudentIds.includes(randomStudent.id)) handleToggleStudentAttendance(randomStudent.id);
        setScanResult(`Successfully scanned: ${randomStudent.name}`);
      } else if (activeTab === 'teachers' && teachers.length > 0) {
        const randomTeacher = teachers[Math.floor(Math.random() * teachers.length)];
        if (!presentTeacherIds.includes(randomTeacher.id)) handleToggleTeacherAttendance(randomTeacher.id);
        setScanResult(`Successfully scanned: ${randomTeacher.name}`);
      } else {
        setScanResult('No active records to scan.');
      }
      setTimeout(() => setScanResult(null), 3000);
    }, 1500);
  };

  const getDailyReport = () => {
    const dailyStudentAttendance = attendance.filter(a => a.date === selectedDate);
    let totalExpectedStudents = 0, totalPresentStudents = 0;
    dailyStudentAttendance.forEach(record => {
      const batch = batches.find(b => b.id === record.batchId);
      if (batch) {
        totalExpectedStudents += students.filter(s => s.batchIds.includes(batch.id)).length;
        totalPresentStudents += record.presentStudentIds.length;
      }
    });
    const totalTeachers = teachers.length;
    const presentTeachers = presentTeacherIds.length;
    return {
      totalExpectedStudents, totalPresentStudents,
      studentPercentage: totalExpectedStudents > 0 ? Math.round((totalPresentStudents / totalExpectedStudents) * 100) : 0,
      totalTeachers, presentTeachers,
      teacherPercentage: totalTeachers > 0 ? Math.round((presentTeachers / totalTeachers) * 100) : 0
    };
  };

  const report = getDailyReport();

  const tabs = [
    { key: 'students' as const, label: 'Students', icon: Users },
    { key: 'teachers' as const, label: 'Teachers', icon: GraduationCap },
    { key: 'report' as const, label: 'Daily Report', icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-navy)' }}>Attendance Management</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => window.print()}
            className="btn-outline inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl border print:hidden"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
             <Download className="w-4 h-4 mr-2" /> Export PDF
          </button>
          {(activeTab === 'students' || activeTab === 'teachers') && (
            <button onClick={simulateQRScan} disabled={isScanning}
              className="btn-gradient inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl disabled:opacity-60 print:hidden">
              {isScanning ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <QrCode className="w-4 h-4 mr-2" />}
              {isScanning ? 'Scanning...' : 'Scan QR / Biometric'}
            </button>
          )}
        </div>
      </div>

      {scanResult && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="px-4 py-3 rounded-xl flex items-center text-sm font-medium"
          style={{ background: 'rgba(22, 163, 74, 0.1)', border: '1px solid rgba(22, 163, 74, 0.2)', color: '#16a34a' }}>
          <Check className="w-4 h-4 mr-2" />{scanResult}
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 p-1 rounded-2xl print:hidden" style={{ background: 'var(--color-cream)', display: 'inline-flex' }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className="flex items-center px-5 py-2 text-xs font-semibold rounded-xl transition-all duration-200"
            style={activeTab === tab.key ? {
              background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))', color: 'white', boxShadow: '0 2px 8px rgb(27 42 74 / 0.2)',
            } : { background: 'transparent', color: 'var(--color-steel)', border: 'none' }}>
            <tab.icon className="w-4 h-4 mr-2" />{tab.label}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {/* Controls */}
        <div className="p-4 flex flex-col sm:flex-row gap-4 print:hidden" style={{ borderBottom: '1px solid var(--color-cream)', background: 'var(--color-cream-light)' }}>
          <div className="flex-1">
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-steel)' }}>Select Date</label>
            <div className="relative sm:max-w-xs">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--color-steel)' }} />
              <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full py-2.5 text-sm" style={{ paddingLeft: '2.5rem' }} />
            </div>
          </div>
          {activeTab === 'students' && (
            <div className="flex-1">
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-steel)' }}>Select Batch</label>
              <select value={selectedBatchId} onChange={(e) => setSelectedBatchId(e.target.value)} className="w-full sm:max-w-xs">
                {batches.map(b => <option key={b.id} value={b.id}>{b.name} {b.course ? `- ${b.course}` : ''}</option>)}
              </select>
            </div>
          )}
        </div>

        {/* Student Attendance */}
        {activeTab === 'students' && (
          selectedBatch ? (
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-base font-bold" style={{ color: 'var(--color-navy)' }}>Students in {selectedBatch.name}</h2>
                <div className="space-x-2 print:hidden">
                  <button onClick={() => handleMarkAllStudents(true)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg"
                    style={{ background: 'rgba(22, 163, 74, 0.1)', border: '1.5px solid rgba(22, 163, 74, 0.2)', color: '#16a34a' }}>
                    Mark All Present
                  </button>
                  <button onClick={() => handleMarkAllStudents(false)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg"
                    style={{ background: 'rgba(220, 38, 38, 0.1)', border: '1.5px solid rgba(220, 38, 38, 0.2)', color: '#dc2626' }}>
                    Mark All Absent
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {enrolledStudents.map(student => {
                  const isPresent = presentStudentIds.includes(student.id);
                  return (
                    <div key={student.id} onClick={() => handleToggleStudentAttendance(student.id)}
                      className="cursor-pointer p-4 flex items-center justify-between rounded-xl transition-all duration-200"
                      style={isPresent ? {
                        background: 'rgba(22, 163, 74, 0.06)', border: '1.5px solid rgba(22, 163, 74, 0.2)',
                      } : {
                        background: 'white', border: '1.5px solid var(--color-cream)',
                      }}>
                      <div>
                        <p className="font-semibold text-sm" style={{ color: 'var(--color-navy)' }}>{student.name}</p>
                        <p className="text-xs font-mono" style={{ color: 'var(--color-steel)' }}>{student.id}</p>
                      </div>
                      <div className="w-7 h-7 flex items-center justify-center rounded-lg" style={isPresent ? {
                        background: 'rgba(22, 163, 74, 0.15)', color: '#16a34a',
                      } : {
                        background: 'var(--color-cream)', color: 'var(--color-steel)',
                      }}>
                        {isPresent ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </div>
                    </div>
                  );
                })}
                {enrolledStudents.length === 0 && (
                  <div className="col-span-full text-center py-8 text-sm" style={{ color: 'var(--color-steel)' }}>No students enrolled in this batch.</div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-sm" style={{ color: 'var(--color-steel)' }}>Please select a batch.</div>
          )
        )}

        {/* Teacher Attendance */}
        {activeTab === 'teachers' && (
          <div className="p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-bold" style={{ color: 'var(--color-navy)' }}>All Teachers</h2>
              <div className="space-x-2 print:hidden">
                <button onClick={() => handleMarkAllTeachers(true)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg"
                  style={{ background: 'rgba(22, 163, 74, 0.1)', border: '1.5px solid rgba(22, 163, 74, 0.2)', color: '#16a34a' }}>
                  Mark All Present
                </button>
                <button onClick={() => handleMarkAllTeachers(false)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg"
                  style={{ background: 'rgba(220, 38, 38, 0.1)', border: '1.5px solid rgba(220, 38, 38, 0.2)', color: '#dc2626' }}>
                  Mark All Absent
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {teachers.map(teacher => {
                const isPresent = presentTeacherIds.includes(teacher.id);
                return (
                  <div key={teacher.id} onClick={() => handleToggleTeacherAttendance(teacher.id)}
                    className="cursor-pointer p-4 flex items-center justify-between rounded-xl transition-all duration-200"
                    style={isPresent ? {
                      background: 'rgba(22, 163, 74, 0.06)', border: '1.5px solid rgba(22, 163, 74, 0.2)',
                    } : {
                      background: 'white', border: '1.5px solid var(--color-cream)',
                    }}>
                    <div>
                      <p className="font-semibold text-sm" style={{ color: 'var(--color-navy)' }}>{teacher.name}</p>
                      <p className="text-xs" style={{ color: 'var(--color-steel)' }}>{teacher.subject}</p>
                    </div>
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg" style={isPresent ? {
                      background: 'rgba(22, 163, 74, 0.15)', color: '#16a34a',
                    } : {
                      background: 'var(--color-cream)', color: 'var(--color-steel)',
                    }}>
                      {isPresent ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                    </div>
                  </div>
                );
              })}
              {teachers.length === 0 && (
                <div className="col-span-full text-center py-8 text-sm" style={{ color: 'var(--color-steel)' }}>No teachers found.</div>
              )}
            </div>
          </div>
        )}

        {/* Daily Report */}
        {activeTab === 'report' && (
          <div className="p-4">
            <h2 className="text-base font-bold mb-4" style={{ color: 'var(--color-navy)' }}>
              Attendance Summary for {new Date(selectedDate).toLocaleDateString()}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card p-5">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold text-sm" style={{ color: 'var(--color-navy)' }}>Student Attendance</h3>
                </div>
                <div className="flex justify-between items-end mb-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-steel)' }}>Present / Expected</p>
                    <p className="text-xl font-bold" style={{ color: 'var(--color-navy)' }}>
                      {report.totalPresentStudents} <span className="text-sm font-normal" style={{ color: 'var(--color-steel)' }}>/ {report.totalExpectedStudents}</span>
                    </p>
                  </div>
                  <p className="text-lg font-bold" style={{ color: report.studentPercentage >= 75 ? '#16a34a' : report.studentPercentage >= 50 ? '#ca8a04' : '#dc2626' }}>
                    {report.studentPercentage}%
                  </p>
                </div>
                <div className="w-full h-2 rounded-full" style={{ background: 'var(--color-cream)' }}>
                  <div className="h-2 rounded-full progress-gradient" style={{ width: `${report.studentPercentage}%` }}></div>
                </div>
              </div>

              <div className="card p-5">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3" style={{ background: 'linear-gradient(135deg, var(--color-steel), var(--color-gold))' }}>
                    <GraduationCap className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold text-sm" style={{ color: 'var(--color-navy)' }}>Teacher Attendance</h3>
                </div>
                <div className="flex justify-between items-end mb-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-steel)' }}>Present / Total</p>
                    <p className="text-xl font-bold" style={{ color: 'var(--color-navy)' }}>
                      {report.presentTeachers} <span className="text-sm font-normal" style={{ color: 'var(--color-steel)' }}>/ {report.totalTeachers}</span>
                    </p>
                  </div>
                  <p className="text-lg font-bold" style={{ color: report.teacherPercentage >= 75 ? '#16a34a' : report.teacherPercentage >= 50 ? '#ca8a04' : '#dc2626' }}>
                    {report.teacherPercentage}%
                  </p>
                </div>
                <div className="w-full h-2 rounded-full" style={{ background: 'var(--color-cream)' }}>
                  <div className="h-2 rounded-full progress-gradient" style={{ width: `${report.teacherPercentage}%` }}></div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--color-navy)' }}>Batch Breakdown</h3>
              <div className="card overflow-hidden">
                <table>
                  <thead>
                    <tr>
                      <th>Batch Name</th>
                      <th>Course</th>
                      <th>Teacher</th>
                      <th className="text-right">Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batches.map(batch => {
                      const enrolled = students.filter(s => s.batchIds.includes(batch.id)).length;
                      const batchRecord = attendance.find(a => a.batchId === batch.id && a.date === selectedDate);
                      const present = batchRecord?.presentStudentIds.length || 0;
                      const percentage = enrolled > 0 ? Math.round((present / enrolled) * 100) : 0;
                      const teacher = teachers.find(t => t.id === batch.teacherId);
                      if (enrolled === 0) return null;
                      return (
                        <tr key={batch.id} className="hover:bg-[var(--color-cream-light)] transition-colors">
                          <td className="font-semibold" style={{ color: 'var(--color-navy)' }}>{batch.name}</td>
                          <td style={{ color: 'var(--color-navy)' }}>{batch.course || '-'}</td>
                          <td style={{ color: 'var(--color-navy)' }}>{teacher?.name || '-'}</td>
                          <td className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <span className="font-mono text-xs" style={{ color: 'var(--color-steel)' }}>{present}/{enrolled}</span>
                              <span className="badge-pill" style={
                                percentage >= 75 ? { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' } :
                                percentage >= 50 ? { background: 'rgba(234, 179, 8, 0.1)', color: '#ca8a04', border: '1px solid rgba(234, 179, 8, 0.2)' } :
                                { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' }
                              }>{percentage}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
