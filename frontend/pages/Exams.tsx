import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Plus, Search, Edit2, Trash2, FileText, Upload, Download, Award, BarChart3, X, CheckCircle2, ChevronRight, UploadCloud } from 'lucide-react';
import { Exam, PerformanceRecord } from '../types';
import { motion, AnimatePresence } from 'motion/react';

function getUser(): any {
  try {
    const stored = localStorage.getItem('user');
    if (stored) return JSON.parse(stored);
  } catch {}
  return { role: 'teacher', id: '1' };
}

export function Exams() {
  const user = getUser();
  const isStudent = user.role === 'student';
  
  const { exams, batches, students, performance, addExam, updateExam, deleteExam, submitExamSubmission, gradeExamSubmission, addPerformance, updatePerformance } = useCMS();
  const [activeTab, setActiveTab] = useState<string>(isStudent ? 'my_tests' : 'exams');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Exam Form State
  const [isExamFormOpen, setIsExamFormOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [examFormData, setExamFormData] = useState<Partial<Exam>>({
    title: '', batchId: '', date: '', maxScore: 100, questionPaperUrl: '', assignmentType: 'exam'
  });

  // Student Submission State
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [submittingExam, setSubmittingExam] = useState<Exam | null>(null);
  const [submissionFile, setSubmissionFile] = useState<string>('');
  
  // View Submissions State
  const [activeExamForSubmissions, setActiveExamForSubmissions] = useState<Exam | null>(null);

  // Results State
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [marksData, setMarksData] = useState<Record<string, { score: number, remarks: string }>>({});
  
  // Report Card State
  const [reportCardModalOpen, setReportCardModalOpen] = useState(false);
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<string | null>(null);

  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const getBatchName = (id: string) => batches.find(b => b.id === id)?.name || 'Unknown';
  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unknown';

  const filteredExams = exams.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getBatchName(e.batchId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenExamForm = (exam?: Exam) => {
    if (exam) {
      setEditingExam(exam);
      setExamFormData(exam);
    } else {
      setEditingExam(null);
      setExamFormData({ title: '', batchId: batches[0]?.id || '', date: '', maxScore: 100, questionPaperUrl: '', assignmentType: 'exam' });
    }
    setIsExamFormOpen(true);
  };

  const handleExamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingExam) {
      await updateExam({ ...editingExam, ...examFormData } as Exam);
      showNotification('Exam updated successfully');
    } else {
      await addExam({ ...examFormData, id: `exam-${Date.now()}` } as Exam);
      showNotification('Exam created successfully');
    }
    setIsExamFormOpen(false);
  };

  const simulateFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate format
      const allowedExtensions = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg'];
      const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
      
      if (!allowedExtensions.includes(fileExt)) {
        showNotification('Format Issue: Only PDF, DOCX, and Images are supported.');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showNotification('File too large: Max 5MB allowed.');
        return;
      }

      showNotification(`Uploading ${file.name}...`);
      setTimeout(() => {
        setExamFormData({ ...examFormData, questionPaperUrl: `/uploads/${file.name}` });
        showNotification('Question paper uploaded successfully');
      }, 1500);
    }
  };

  const simulateStudentSubmission = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate format
      const allowedExtensions = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg'];
      const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
      
      if (!allowedExtensions.includes(fileExt)) {
        showNotification('Format Issue: Only PDF, DOCX, and Images are supported.');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        showNotification('File too large: Max 10MB allowed.');
        return;
      }

      showNotification(`Uploading submission ${file.name}...`);
      setTimeout(() => {
        setSubmissionFile(`/uploads/submissions/${file.name}`);
        showNotification('File ready for submission!');
      }, 1500);
    }
  };

  const confirmSubmission = async () => {
    if (!submittingExam || !submissionFile) return;
    const currentSubmissions = submittingExam.submissions || [];
    
    // Check if already submitted
    const isAlreadySubmitted = currentSubmissions.some(sub => sub.studentId === user.id);
    if (isAlreadySubmitted) {
      showNotification('You have already submitted this assignment.');
      return;
    }

    await submitExamSubmission(submittingExam.id, submissionFile);
    showNotification('Assignment submitted successfully!');
    setSubmissionModalOpen(false);
    setSubmissionFile('');
  };

  // Results Management
  const selectedExam = exams.find(e => e.id === selectedExamId);
  const enrolledStudents = selectedExam ? students.filter(s => s.batchIds.includes(selectedExam.batchId)) : [];
  
  const handleLoadMarks = (examId: string) => {
    setSelectedExamId(examId);
    const exam = exams.find(e => e.id === examId);
    if (!exam) return;

    const initialMarks: Record<string, { score: number, remarks: string }> = {};
    const examPerformances = performance.filter(p => p.examId === examId);
    
    students.filter(s => s.batchIds.includes(exam.batchId)).forEach(student => {
      const existingRecord = examPerformances.find(p => p.studentId === student.id);
      if (existingRecord) {
        initialMarks[student.id] = { score: existingRecord.score, remarks: existingRecord.remarks || '' };
      } else {
        initialMarks[student.id] = { score: 0, remarks: '' };
      }
    });
    setMarksData(initialMarks);
  };

  const handleSaveMarks = async () => {
    if (!selectedExam) return;
    
    for (const studentId of Object.keys(marksData)) {
      const data = marksData[studentId];
      const existingRecord = performance.find(p => p.examId === selectedExam.id && p.studentId === studentId);
      
      if (existingRecord) {
        await updatePerformance({
          ...existingRecord,
          score: data.score,
          remarks: data.remarks
        });
      } else {
        await addPerformance({
          id: `perf-${Date.now()}-${studentId}`,
          studentId,
          batchId: selectedExam.batchId,
          examId: selectedExam.id,
          examName: selectedExam.title,
          score: data.score,
          maxScore: selectedExam.maxScore,
          date: selectedExam.date,
          remarks: data.remarks
        });
      }
    }
    showNotification('Marks saved successfully');
  };

  // Analytics Logic
  const getAnalytics = () => {
    if (!selectedExam) return null;
    const examPerformances = performance.filter(p => p.examId === selectedExam.id);
    if (examPerformances.length === 0) return null;

    const scores = examPerformances.map(p => p.score);
    const maxScore = selectedExam.maxScore;
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const passCount = scores.filter(s => (s / maxScore) >= 0.4).length; // 40% passing criteria
    const passPercentage = Math.round((passCount / scores.length) * 100);
    const highestScore = Math.max(...scores);
    
    const topPerformers = [...examPerformances]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(p => ({
        student: getStudentName(p.studentId),
        score: p.score,
        percentage: Math.round((p.score / maxScore) * 100)
      }));

    return { avgScore, passPercentage, highestScore, topPerformers, totalStudents: scores.length };
  };

  const analytics = getAnalytics();

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold gradient-text">{isStudent ? 'My Tests & Assignments' : 'Exam & Result Management'}</h1>
        {!isStudent && activeTab === 'exams' && (
          <button 
            onClick={() => handleOpenExamForm()}
            className="btn-gradient inline-flex items-center px-4 py-2 text-sm font-medium rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Exam/Assignment
          </button>
        )}
      </div>

      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-8 right-8 z-[100] bg-slate-900/90 backdrop-blur-md text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center border border-white/10"
          >
            <CheckCircle2 className="w-5 h-5 mr-3 text-green-400" />
            <span className="text-sm font-semibold">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="card overflow-hidden">
        <div className="flex gap-2 p-3" style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
          {!isStudent && (
            <>
              <button
                onClick={() => setActiveTab('exams')}
                className={`px-5 py-2 text-xs font-bold rounded-xl transition-all duration-200 ${activeTab === 'exams' ? 'btn-gradient glow-navy' : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]' }`}
              >
                <FileText className="w-4 h-4 mr-2 inline" /> Exams
              </button>
              <button
                onClick={() => setActiveTab('results')}
                className={`px-5 py-2 text-xs font-bold rounded-xl transition-all duration-200 ${activeTab === 'results' ? 'btn-gradient glow-navy' : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]' }`}
              >
                <Award className="w-4 h-4 mr-2 inline" /> Results & Marks
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-5 py-2 text-xs font-bold rounded-xl transition-all duration-200 ${activeTab === 'analytics' ? 'btn-gradient glow-navy' : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]' }`}
              >
                <BarChart3 className="w-4 h-4 mr-2 inline" /> Analytics
              </button>
            </>
          )}
          {isStudent && (
            <button
              onClick={() => setActiveTab('my_tests')}
              className={`px-5 py-2 text-xs font-bold rounded-xl transition-all duration-200 ${activeTab === 'my_tests' ? 'btn-gradient glow-navy' : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]' }`}
            >
              <FileText className="w-4 h-4 mr-2 inline" /> My Tests
            </button>
          )}
        </div>

        {/* Exams Tab */}
        {activeTab === 'exams' && (
          <>
            <div className="p-4 flex items-center gap-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <div className="relative flex-1 max-w-md">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-surface-hover)' }}>
                  <Search className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                </div>
                <input
                  type="text"
                  placeholder="Search exams..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full py-2.5 text-sm"
                  style={{ paddingLeft: '3rem', borderRadius: '999px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th>Title & Type</th>
                    <th>Batch</th>
                    <th>Date</th>
                    <th>Max Score</th>
                    <th>File</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExams.map((exam) => (
                    <tr key={exam.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                      <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{exam.maxScore}</td>
                      <td>
                        {exam.questionPaperUrl ? (
                          <span className="inline-flex items-center text-xs font-bold px-2 py-1 rounded-lg bg-blue-500/10 text-blue-500 cursor-pointer hover:bg-blue-500/20 transition-all">
                            <FileText className="w-3.5 h-3.5 mr-1" /> View Paper
                          </span>
                        ) : (
                          <span className="italic text-xs" style={{ color: 'var(--text-muted)' }}>Not uploaded</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap text-right font-medium">
                        {(exam.assignmentType === 'assignment' || exam.assignmentType === 'test') && (
                          <button 
                            onClick={() => {
                              setActiveTab('submissions');
                              setActiveExamForSubmissions(exam);
                            }}
                            className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] bg-transparent border-none mr-1"
                            style={{ color: '#10b981' }}
                            title="View Submissions"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            setActiveTab('results');
                            handleLoadMarks(exam.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] bg-transparent border-none mr-1"
                          style={{ color: 'var(--color-navy)' }}
                          title="Enter Marks"
                        >
                          <Award className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleOpenExamForm(exam)}
                          className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] bg-transparent border-none mr-1"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteExam(exam.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 bg-transparent border-none"
                          style={{ color: '#dc2626' }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredExams.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                        No exams found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Results Tab */}
        {activeTab === 'results' && (
          <div className="p-5">
            <div className="mb-5 max-w-md">
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Select Exam to Enter Marks</label>
              <select 
                value={selectedExamId} 
                onChange={(e) => handleLoadMarks(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl"
                style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
              >
                <option value="" disabled>Select an exam...</option>
                {exams.map(e => (
                  <option key={e.id} value={e.id}>{e.title} ({getBatchName(e.batchId)})</option>
                ))}
              </select>
            </div>

            {selectedExam && enrolledStudents.length > 0 ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                  <div>
                    <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{selectedExam.title}</h3>
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Max Score: {selectedExam.maxScore}</p>
                  </div>
                  <button 
                    onClick={handleSaveMarks}
                    className="btn-gradient px-4 py-2 text-sm font-semibold rounded-xl"
                  >
                    Save All Marks
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid var(--border-color)' }}>
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th className="w-32">Score</th>
                        <th>Remarks</th>
                        <th className="text-right">Report Card</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enrolledStudents.map(student => (
                        <tr key={student.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                          <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{student.name}</td>
                          <td>
                            <input 
                              type="number" 
                              min="0" 
                              max={selectedExam.maxScore}
                              value={marksData[student.id]?.score ?? 0}
                              onChange={(e) => setMarksData({
                                ...marksData, 
                                [student.id]: { ...marksData[student.id], score: Number(e.target.value) }
                              })}
                              className="w-full px-3 py-1.5 rounded-lg text-sm"
                              style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                            />
                          </td>
                          <td>
                            <input 
                              type="text" 
                              placeholder="Optional remarks"
                              value={marksData[student.id]?.remarks ?? ''}
                              onChange={(e) => setMarksData({
                                ...marksData, 
                                [student.id]: { ...marksData[student.id], remarks: e.target.value }
                              })}
                              className="w-full px-3 py-1.5 rounded-lg text-sm"
                              style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                            />
                          </td>
                          <td className="text-right">
                            <button 
                              onClick={() => {
                                setSelectedStudentForReport(student.id);
                                setReportCardModalOpen(true);
                              }}
                              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg"
                              style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                            >
                              <FileText className="w-3 h-3 mr-1" /> Generate
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : selectedExamId ? (
              <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
                No students enrolled in the selected batch.
              </div>
            ) : null}
          </div>
        )}

        {/* Teacher Submissions View Tab */}
        {activeTab === 'submissions' && activeExamForSubmissions && (
          <div className="p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold gradient-text">Student Submissions</h3>
                <p className="text-xs font-bold uppercase tracking-widest mt-1" style={{ color: 'var(--text-muted)' }}>{activeExamForSubmissions.title} • {getBatchName(activeExamForSubmissions.batchId)}</p>
              </div>
              <button 
                onClick={() => {
                  setActiveTab('exams');
                  setActiveExamForSubmissions(null);
                }}
                className="btn-outline px-4 py-2 text-xs font-bold rounded-xl"
              >
                Back to Exams
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-color)]">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr style={{ background: 'var(--table-header-bg)' }}>
                    <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-white/70">Student Name</th>
                    <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-white/70">Submitted At</th>
                    <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-white/70">Grading</th>
                    <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-white/70 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {(activeExamForSubmissions.submissions || []).map((sub, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                      <td className="px-4 py-4 font-bold flex items-center gap-3" style={{ color: 'var(--text-primary)' }}>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-xs icon-gradient-blue shadow-sm">
                          {getStudentName(sub.studentId).charAt(0).toUpperCase()}
                        </div>
                        {getStudentName(sub.studentId)}
                      </td>
                      <td className="px-4 py-4 font-mono text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                        {new Date(sub.submittedAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                           <input
                            type="number"
                            placeholder={"Score ("+activeExamForSubmissions.maxScore+")"}
                            className="w-20 px-3 py-1.5 text-xs rounded-xl focus:ring-2 focus:ring-blue-500/20"
                            style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                            defaultValue={sub.score || ''}
                            onBlur={(e) => { if(e.target.value !== '') sub.score = Number(e.target.value); }}
                          />
                          <input
                            type="text"
                            placeholder="Feedback"
                            className="flex-1 px-3 py-1.5 text-xs rounded-xl focus:ring-2 focus:ring-blue-500/20"
                            style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                            defaultValue={sub.feedback || ''}
                            onBlur={(e) => sub.feedback = e.target.value}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex flex-col gap-2">
                          <a href={sub.fileUrl} download className="btn-outline px-3 py-1.5 text-xs font-bold rounded-xl text-center">
                            <Download className="w-4 h-4 mr-2 inline" /> Download
                          </a>
                          <button
                            onClick={async () => {
                               await gradeExamSubmission(activeExamForSubmissions.id, sub.studentId, sub.score, sub.feedback);
                               showNotification('Submission graded successfully!');
                            }}
                            className="btn-gradient px-3 py-1.5 text-xs font-bold rounded-xl shadow-md"
                          >
                            Save Grade
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Student My Tests Tab */}
        {activeTab === 'my_tests' && (
          <div className="p-5">
            <h2 className="text-base font-bold mb-4" style={{ color: 'var(--text-primary)' }}>My Pending & Past Tests</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredExams.map(exam => {
                const mySubmission = (exam.submissions || []).find(s => s.studentId === user.id);
                const isSubmitted = !!mySubmission;
                return (
                  <div key={exam.id} className="card p-5 relative overflow-hidden flex flex-col justify-between" style={{ minHeight: '200px' }}>
                    {isSubmitted && (
                      <div className="absolute top-3 right-3 flex items-center text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider bg-green-500/10 text-green-500 border border-green-500/20">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Submitted
                      </div>
                    )}
                    <div>
                      <div className="text-[10px] uppercase font-bold tracking-wider mb-2 inline-block rounded-md px-2 py-0.5" style={{ 
                        background: exam.assignmentType === 'assignment' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(168, 85, 247, 0.1)',
                        color: exam.assignmentType === 'assignment' ? '#3b82f6' : '#a855f7'
                      }}>
                        {exam.assignmentType || 'exam'}
                      </div>
                      <h3 className="font-bold text-lg leading-tight mb-1" style={{ color: 'var(--text-primary)' }}>{exam.title}</h3>
                      <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{getBatchName(exam.batchId)} • {new Date(exam.date).toLocaleDateString()}</p>
                    </div>

                    {isSubmitted && mySubmission.score !== undefined && mySubmission.score > 0 && (
                      <div className="mt-4 p-3 rounded-xl text-xs" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>Score:</span>
                          <span className="font-bold font-mono text-sm" style={{ color: 'var(--color-navy)' }}>{mySubmission.score} <span style={{ color: 'var(--text-muted)' }}>/ {exam.maxScore}</span></span>
                        </div>
                        {mySubmission.feedback && (
                          <div className="mt-2">
                            <span className="font-semibold block mb-0.5" style={{ color: 'var(--text-secondary)' }}>Feedback:</span>
                            <span className="italic leading-relaxed text-[11px]" style={{ color: 'var(--text-primary)' }}>"{mySubmission.feedback}"</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-4 flex gap-2">
                       {exam.questionPaperUrl && (
                        <a href={exam.questionPaperUrl} download className="flex-1 inline-flex justify-center items-center px-3 py-2 text-xs font-semibold rounded-xl border transition-colors hover:bg-[var(--bg-surface-hover)]" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
                          <FileText className="w-3.5 h-3.5 mr-1" /> View Paper
                        </a>
                      )}
                      {!isSubmitted && (exam.assignmentType === 'assignment' || exam.assignmentType === 'test') && (
                        <button
                          onClick={() => {
                            setSubmittingExam(exam);
                            setSubmissionModalOpen(true);
                          }}
                          className="flex-1 btn-gradient px-3 py-2 text-xs font-semibold rounded-xl"
                        >
                          <UploadCloud className="w-3.5 h-3.5 mr-1 inline" /> Submit
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {filteredExams.length === 0 && (
                <div className="col-span-full text-center py-10" style={{ color: 'var(--text-muted)' }}>
                  No tests or assignments assigned to you.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Exam Form Modal */}
      {isExamFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md overflow-hidden flex flex-col" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)' }}>
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white">
                {editingExam ? 'Edit Exam' : 'Create Exam'}
              </h2>
              <button 
                onClick={() => setIsExamFormOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleExamSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Exam Title</label>
                <input 
                  type="text" required placeholder="e.g., Final Mathematics Exam"
                  value={examFormData.title} onChange={e => setExamFormData({...examFormData, title: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl text-sm"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Type</label>
                  <select 
                    required
                    value={examFormData.assignmentType || 'exam'} 
                    onChange={e => setExamFormData({...examFormData, assignmentType: e.target.value as any})}
                    className="w-full px-3 py-2 rounded-xl text-sm"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  >
                    <option value="exam">Exam</option>
                    <option value="assignment">Assignment</option>
                    <option value="test">Test</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Batch</label>
                  <select 
                    required
                    value={examFormData.batchId} 
                    onChange={e => setExamFormData({...examFormData, batchId: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl text-sm"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  >
                    <option value="" disabled>Select a batch</option>
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Date</label>
                  <input 
                    type="date" required
                    value={examFormData.date} onChange={e => setExamFormData({...examFormData, date: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl text-sm"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Max Score</label>
                  <input 
                    type="number" required min="1"
                    value={examFormData.maxScore || ''} onChange={e => setExamFormData({...examFormData, maxScore: Number(e.target.value)})}
                    className="w-full px-3 py-2 rounded-xl text-sm"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Question Paper (PDF, DOCX, PNG/JPG - Max 5MB)</label>
                <p className="text-[10px] mb-2" style={{ color: 'var(--text-muted)' }}>Supported formats: .pdf, .docx, .doc, .png, .jpg, .jpeg</p>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center px-4 py-2 text-xs font-semibold rounded-xl" style={{ border: '1px solid var(--border-color)', background: 'var(--bg-surface-hover)', color: 'var(--text-primary)' }}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload File
                    <input type="file" className="hidden" onChange={simulateFileUpload} accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" />
                  </label>
                  {examFormData.questionPaperUrl && (
                    <span className="text-xs font-semibold text-green-500 flex items-center">
                      <CheckCircle2 className="w-4 h-4 mr-1" /> Attached
                    </span>
                  )}
                </div>
              </div>
              
              <div className="pt-4 flex justify-end gap-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button 
                  type="button" 
                  onClick={() => setIsExamFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl"
                  style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-gradient px-5 py-2 text-sm font-semibold rounded-xl"
                >
                  {editingExam ? 'Update Exam' : 'Create Exam'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Card Modal */}
      {reportCardModalOpen && selectedStudentForReport && selectedExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-lg overflow-hidden flex flex-col" style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)' }}>
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center">
                <Award className="w-5 h-5 mr-2" />
                Student Report Card
              </h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => showNotification('Report Card downloaded successfully!')}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
                  title="Download PDF"
                >
                  <Download className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setReportCardModalOpen(false)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6 rounded-b-[var(--radius-2xl)]" style={{ background: 'var(--bg-surface)' }} id="report-card-content">
              <div className="text-center mb-6 pb-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
                <h1 className="text-xl font-bold gradient-text">EduManage Institute</h1>
                <p className="text-xs font-semibold mt-1" style={{ color: 'var(--text-secondary)' }}>Academic Performance Report</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Student Name:</p>
                  <p className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{getStudentName(selectedStudentForReport)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Batch:</p>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{getBatchName(selectedExam.batchId)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Exam:</p>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{selectedExam.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Date:</p>
                  <p className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>{new Date(selectedExam.date).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="p-5 mb-6 text-center rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Marks Obtained</p>
                <div className="flex justify-center items-baseline gap-2">
                  <span className="text-4xl font-bold font-mono" style={{ color: 'var(--color-navy)' }}>
                    {marksData[selectedStudentForReport]?.score ?? 0}
                  </span>
                  <span className="text-xl font-mono" style={{ color: 'var(--text-secondary)' }}>
                    / {selectedExam.maxScore}
                  </span>
                </div>
                <div className="mt-3 inline-block px-3 py-1.5 rounded-lg text-xs font-bold" style={{ border: '1px solid var(--border-color)', background: 'var(--bg-body)', color: 'var(--text-primary)' }}>
                  Percentage: {Math.round(((marksData[selectedStudentForReport]?.score ?? 0) / selectedExam.maxScore) * 100)}%
                </div>
              </div>

              {marksData[selectedStudentForReport]?.remarks && (
                <div className="mb-6">
                  <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Teacher's Remarks:</p>
                  <p className="italic p-4 rounded-xl text-sm" style={{ color: 'var(--text-primary)', background: 'var(--bg-body)', border: '1px solid var(--border-color)' }}>
                    "{marksData[selectedStudentForReport].remarks}"
                  </p>
                </div>
              )}

              <div className="flex justify-between items-end mt-8 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                <div className="text-center">
                  <div className="w-24 mb-2" style={{ borderBottom: '1px solid var(--border-color)' }}></div>
                  <p className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>Class Teacher</p>
                </div>
                <div className="text-center">
                  <div className="w-24 mb-2" style={{ borderBottom: '1px solid var(--border-color)' }}></div>
                  <p className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>Principal</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Submission Modal */}
      {submissionModalOpen && submittingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-sm overflow-hidden flex flex-col" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)' }}>
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center">
                Submit {submittingExam.assignmentType === 'assignment' ? 'Assignment' : 'Test'}
              </h2>
              <button 
                onClick={() => setSubmissionModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs font-semibold mb-1 text-center" style={{ color: 'var(--text-secondary)' }}>Uploading for:</p>
                <p className="text-sm font-bold text-center" style={{ color: 'var(--text-primary)' }}>{submittingExam.title}</p>
              </div>

              <div className="border-2 border-dashed rounded-xl p-8 text-center" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-body)' }}>
                <UploadCloud className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--color-navy)' }} />
                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Upload your file</p>
                <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>PDF, DOCX, or ZIP up to 10MB</p>
                
                <label className="cursor-pointer btn-gradient px-4 py-2 text-xs font-semibold rounded-xl inline-block">
                  Select File
                  <input type="file" className="hidden" onChange={simulateStudentSubmission} accept=".pdf,.doc,.docx,.zip" />
                </label>
                
                {submissionFile && (
                  <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <p className="text-xs font-bold text-green-500 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      File ready: {submissionFile.split('/').pop()}
                    </p>
                  </div>
                )}
              </div>

              <button 
                onClick={confirmSubmission}
                disabled={!submissionFile}
                className="w-full btn-gradient py-2.5 text-sm font-bold rounded-xl mt-2 disabled:opacity-50"
              >
                Confirm Submission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
