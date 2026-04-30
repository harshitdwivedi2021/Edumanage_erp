import React, { useState, useEffect } from 'react';
import { aiApi } from '../services/api';
import { useCMS } from '../context/CMSContext';
import {
  Brain,
  FileText,
  HelpCircle,
  BookOpen,
  Loader2,
  Sparkles,
  ChevronDown,
  Calendar,
  Download,
} from 'lucide-react';

type Tab = 'prediction' | 'test-generator' | 'doubt-solver' | 'study-plan' | 'timetable';

export function AIFeatures() {
  const [activeTab, setActiveTab] = useState<Tab>('prediction');
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = user.role || 'admin';

  const allTabs: { id: Tab; label: string; icon: React.ElementType; roles: string[] }[] = [
    { id: 'prediction', label: 'Performance Prediction', icon: Brain, roles: ['admin', 'teacher'] },
    { id: 'test-generator', label: 'Test Generator', icon: FileText, roles: ['admin', 'teacher'] },
    { id: 'timetable', label: 'Timetable Generator', icon: Calendar, roles: ['admin'] },
    { id: 'doubt-solver', label: 'Doubt Solver', icon: HelpCircle, roles: ['student'] },
    { id: 'study-plan', label: 'Study Plan', icon: BookOpen, roles: ['student'] },
  ];

  const tabs = allTabs.filter(t => t.roles.includes(role));

  useEffect(() => {
    if (tabs.length > 0 && !tabs.find(t => t.id === activeTab)) {
      setActiveTab(tabs[0].id as Tab);
    }
  }, [role]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Sparkles className="w-6 h-6 text-purple-600" />
          AI Features
        </h1>
        <p className="text-xs uppercase tracking-wider mt-1" style={{ color: 'var(--text-muted)' }}>
          AI-powered tools for smarter education management
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex flex-wrap gap-1 p-1 rounded-2xl border" style={{ background: 'var(--bg-surface-hover)', borderColor: 'var(--border-color)', display: 'inline-flex' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all"
            style={activeTab === tab.id ? { background: 'var(--color-navy)', color: 'white' } : { background: 'transparent', color: 'var(--text-secondary)' }}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="card p-6">
        {activeTab === 'prediction' && <PredictionTab />}
        {activeTab === 'test-generator' && <TestGeneratorTab />}
        {activeTab === 'timetable' && <TimetableTab />}
        {activeTab === 'doubt-solver' && <DoubtSolverTab />}
        {activeTab === 'study-plan' && <StudyPlanTab />}
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━ Performance Prediction ━━━━━━━━━━━━━━━━━━━━━━━━━
function PredictionTab() {
  const { students } = useCMS();
  const [batchYear, setBatchYear] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [section, setSection] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ student: string; attendancePct: number; examsCount: number; analysis: string } | null>(null);
  const [error, setError] = useState('');

  // Filter logic for cascade
  const { batches } = useCMS();
  
  // Filter logic for cascade
  const filteredStudents = students.filter(s => {
    // If no filters, show all
    if (!batchYear && !classLevel && !section) return true;

    // In this CMS, students have batchIds
    // We filter batches by year/class/section, then see if student belongs to ANY of those matched batches
    const matchedBatchedIds = batches.filter(b => {
      const yearMatch = !batchYear || b.name.includes(batchYear);
      const classMatch = !classLevel || b.course.includes(classLevel);
      const sectionMatch = !section || b.name.endsWith(` ${section}`) || b.name.includes(`-${section}`);
      return yearMatch && classMatch && sectionMatch;
    }).map(b => b.id);

    return s.batchIds?.some(id => matchedBatchedIds.includes(id));
  });

  const handlePredict = async () => {
    if (!selectedStudent) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await aiApi.predictPerformance(selectedStudent);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to generate prediction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 print-section">
      <div className="no-print">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Student Performance Prediction</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Select a student to get AI-powered performance analysis and future predictions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>
            Batch Year
          </label>
          <div className="relative">
            <select
              value={batchYear}
              onChange={e => setBatchYear(e.target.value)}
              className="w-full appearance-none px-3 py-2 text-sm pr-8 rounded-xl outline-none"
              style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
            >
              <option value="">-- All Years --</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
            <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>
            Class
          </label>
          <div className="relative">
            <select
              value={classLevel}
              onChange={e => setClassLevel(e.target.value)}
              className="w-full appearance-none px-3 py-2 text-sm pr-8 rounded-xl outline-none"
              style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
            >
              <option value="">-- All Classes --</option>
              {['10th', '11th', '12th'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>
            Section
          </label>
          <div className="relative">
            <select
              value={section}
              onChange={e => setSection(e.target.value)}
              className="w-full appearance-none px-3 py-2 text-sm pr-8 rounded-xl outline-none"
              style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
            >
              <option value="">-- All Sections --</option>
              {['A', 'B', 'C'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>
            Select Student
          </label>
          <div className="relative">
            <select
              value={selectedStudent}
              onChange={e => setSelectedStudent(e.target.value)}
              className="w-full appearance-none px-3 py-2 text-sm pr-8 rounded-xl outline-none"
              style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
            >
              <option value="">-- Choose a student --</option>
              {filteredStudents.map(s => (
                <option key={s.id} value={s.id}>{s.name} {s.id.substring(0,4) ? `(${s.id.substring(0,4)})` : ''}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>
      </div>
      <div className="flex justify-end no-print mt-2">
        <button
          onClick={handlePredict}
          disabled={!selectedStudent || loading}
          className="btn-gradient px-5 py-2 text-sm font-bold uppercase tracking-wider disabled:opacity-50 inline-flex items-center justify-center gap-2 rounded-xl"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
          Predict
        </button>
      </div>

      {error && <div className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{error}</div>}

      {result && (
        <div className="space-y-4 printable-content">
          <div className="flex gap-4 flex-wrap no-print mb-4 items-center justify-between">
            <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Prediction Report</h3>
            <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-colors" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
              <Download className="w-4 h-4" /> Save as PDF
            </button>
          </div>
          <div className="flex gap-4 flex-wrap">
            <div className="rounded-xl border p-4 flex-1 min-w-[150px]" style={{ background: 'rgba(139, 92, 246, 0.05)', borderColor: 'rgba(139, 92, 246, 0.2)' }}>
              <p className="text-xs font-bold uppercase tracking-wider text-purple-500">Student</p>
              <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{result.student}</p>
            </div>
            <div className="rounded-xl border p-4 flex-1 min-w-[150px]" style={{ background: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-500">Attendance</p>
              <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{result.attendancePct}%</p>
            </div>
            <div className="rounded-xl border p-4 flex-1 min-w-[150px]" style={{ background: 'rgba(245, 158, 11, 0.05)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-500">Exams Taken</p>
              <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{result.examsCount}</p>
            </div>
          </div>
          <div className="prose prose-sm max-w-none border p-5 rounded-xl" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface-hover)' }}>
            <MarkdownRenderer content={result.analysis} />
          </div>
        </div>
      )}
    </div>
  );
}

// ━━━━━━━━━━━━ Test Generator ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function TestGeneratorTab() {
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState(10);
  const [questionTypes, setQuestionTypes] = useState<string[]>(['MCQ', 'Short Answer', 'Long Answer']);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ testPaper: string } | null>(null);
  const [error, setError] = useState('');

  const toggleType = (type: string) => {
    setQuestionTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleGenerate = async () => {
    if (!subject || !topic) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await aiApi.generateTest({ subject, topic, difficulty, questionCount, questionTypes });
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to generate test.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 print-section">
      <div className="no-print">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>AI Test Generator</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Generate custom test papers with AI — choose subject, topic, difficulty, and question types.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl no-print">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Subject *</label>
          <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Mathematics" className="w-full px-3 py-2 text-sm rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Topic *</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Quadratic Equations" className="w-full px-3 py-2 text-sm rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Difficulty</label>
          <div className="relative">
            <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="w-full appearance-none px-3 py-2 text-sm pr-8 rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Questions</label>
          <input type="number" min={1} max={50} value={questionCount} onChange={e => setQuestionCount(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
        </div>
      </div>

      <div className="no-print">
        <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>Question Types</label>
        <div className="flex gap-2 flex-wrap">
          {['MCQ', 'Short Answer', 'Long Answer', 'True/False', 'Fill in the Blanks'].map(type => (
            <button
              key={type}
              onClick={() => toggleType(type)}
              className="px-4 py-1.5 text-xs font-semibold rounded-xl transition-all"
              style={
                questionTypes.includes(type)
                  ? { background: 'var(--color-navy)', color: 'white', border: '1px solid var(--color-navy)' }
                  : { background: 'var(--bg-surface-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }
              }
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="no-print">
        <button
          onClick={handleGenerate}
          disabled={!subject || !topic || loading}
          className="btn-gradient mt-2 px-6 py-2.5 text-sm font-bold uppercase tracking-wider disabled:opacity-50 inline-flex items-center gap-2 rounded-xl"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
          Generate Test
        </button>
      </div>

      {error && <div className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl no-print">{error}</div>}

      {result && (
        <div className="mt-8 printable-content">
          <div className="flex justify-between items-center mb-4 no-print">
            <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Generated Test Paper</h3>
            <div className="flex gap-2">
              <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-colors" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                <Download className="w-4 h-4" /> Save as PDF
              </button>
               <button onClick={() => {
                const blob = new Blob([result.testPaper], { type: 'application/msword' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Test_${subject}_${topic}.doc`;
                a.click();
              }} className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-colors" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                <Download className="w-4 h-4" /> Save as DOCX
              </button>
            </div>
          </div>
          <div className="prose prose-sm max-w-none border p-6 rounded-xl overflow-auto print:border-none print:p-0" style={{ borderColor: 'var(--border-color)', maxHeight: '600px', background: 'var(--bg-surface)' }}>
            <MarkdownRenderer content={result.testPaper} />
          </div>
        </div>
      )}
    </div>
  );
}

// ━━━━━━━━━━━━ Timetable Generator ━━━━━━━━━━━━━━━━━━━━━━━━━
function TimetableTab() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ timetable: string } | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await aiApi.generateTimetable({});
      setResult(data);
    } catch (err: any) {
      setError('Failed to generate timetable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 print-section">
      <div className="no-print">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>AI Timetable Generator</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Automatically generate optimized scheduling for classes and teachers using AI constraints.
        </p>
      </div>

      <div className="no-print">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="btn-gradient mt-2 px-6 py-2.5 text-sm font-bold uppercase tracking-wider disabled:opacity-50 inline-flex items-center gap-2 rounded-xl"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
          Generate Timetable
        </button>
      </div>

      {error && <div className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl no-print">{error}</div>}

      {result && (
        <div className="mt-8 printable-content">
          <div className="flex justify-between items-center mb-4 no-print">
            <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Master Timetable</h3>
            <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-colors" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
              <Download className="w-4 h-4" /> Save as PDF
            </button>
          </div>
          <div className="prose prose-sm max-w-none border p-6 rounded-xl overflow-auto print:border-none print:p-0" style={{ borderColor: 'var(--border-color)', maxHeight: '600px', background: 'var(--bg-surface)' }}>
            <MarkdownRenderer content={result.timetable} />
          </div>
        </div>
      )}
    </div>
  );
}

// ━━━━━━━━━━━━ Doubt Solver ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function DoubtSolverTab() {
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState('');
  const [studentLevel, setStudentLevel] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ solution: string } | null>(null);
  const [error, setError] = useState('');

  const handleSolve = async () => {
    if (!question) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await aiApi.solveDoubt({ question, subject, studentLevel });
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to solve doubt.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 print-section">
      <div className="no-print">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>AI Doubt Solver</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Ask any academic question and get a detailed, step-by-step explanation with examples.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl no-print">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Subject (optional)</label>
          <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Physics" className="w-full px-3 py-2 text-sm rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Student Level (optional)</label>
          <input value={studentLevel} onChange={e => setStudentLevel(e.target.value)} placeholder="e.g. Grade 10, Beginner" className="w-full px-3 py-2 text-sm rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
        </div>
      </div>

      <div className="no-print">
        <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Your Question *</label>
        <textarea
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="Type your doubt or question here... e.g. 'Explain Newton's Third Law with examples'"
          rows={4}
          className="w-full px-3 py-2 text-sm resize-none rounded-xl outline-none"
          style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
        />
      </div>

      <div className="no-print">
        <button
          onClick={handleSolve}
          disabled={!question.trim() || loading}
          className="btn-gradient mt-2 px-6 py-2.5 text-sm font-bold uppercase tracking-wider disabled:opacity-50 inline-flex items-center gap-2 rounded-xl"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <HelpCircle className="w-4 h-4" />}
          Solve Doubt
        </button>
      </div>

      {error && <div className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl no-print">{error}</div>}

      {result && (
        <div className="mt-8 printable-content">
          <div className="flex justify-between items-center mb-4 no-print">
            <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Solution</h3>
            <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-colors" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
              <Download className="w-4 h-4" /> Save as PDF
            </button>
          </div>
          <div className="prose prose-sm max-w-none border p-6 rounded-xl overflow-auto print:border-none print:p-0" style={{ borderColor: 'var(--border-color)', maxHeight: '600px', background: 'var(--bg-surface)' }}>
            <MarkdownRenderer content={result.solution} />
          </div>
        </div>
      )}
    </div>
  );
}

// ━━━━━━━━━━━━ Study Plan ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function StudyPlanTab() {
  const { students } = useCMS();
  const [selectedStudent, setSelectedStudent] = useState('');
  const [subjects, setSubjects] = useState('');
  const [examDate, setExamDate] = useState('');
  const [hoursPerDay, setHoursPerDay] = useState(4);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ studyPlan: string } | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await aiApi.generateStudyPlan({
        studentId: selectedStudent || undefined,
        subjects: subjects ? subjects.split(',').map(s => s.trim()).filter(Boolean) : undefined,
        examDate: examDate || undefined,
        hoursPerDay,
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to generate study plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 print-section">
      <div className="no-print">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>AI Personalized Study Plan</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Generate a customized study schedule based on the student's performance, subjects, and available time.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl no-print">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Student (optional)</label>
          <div className="relative">
            <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)} className="w-full appearance-none px-3 py-2 text-sm pr-8 rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
              <option value="">-- No specific student --</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Subjects (comma-separated)</label>
          <input value={subjects} onChange={e => setSubjects(e.target.value)} placeholder="e.g. Math, Physics, Chemistry" className="w-full px-3 py-2 text-sm rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Exam Date (optional)</label>
          <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Hours per Day</label>
          <input type="number" min={1} max={16} value={hoursPerDay} onChange={e => setHoursPerDay(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-xl outline-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
        </div>
      </div>

      <div className="no-print">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="btn-gradient mt-2 px-6 py-2.5 text-sm font-bold uppercase tracking-wider disabled:opacity-50 inline-flex items-center gap-2 rounded-xl"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
          Generate Plan
        </button>
      </div>

      {error && <div className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl no-print">{error}</div>}

      {result && (
        <div className="mt-8 printable-content">
          <div className="flex justify-between items-center mb-4 no-print">
            <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Personalized Plan</h3>
            <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-colors" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
              <Download className="w-4 h-4" /> Save as PDF
            </button>
          </div>
          <div className="prose prose-sm max-w-none border p-6 rounded-xl overflow-auto print:border-none print:p-0" style={{ borderColor: 'var(--border-color)', maxHeight: '600px', background: 'var(--bg-surface)' }}>
            <MarkdownRenderer content={result.studyPlan} />
          </div>
        </div>
      )}
    </div>
  );
}

// ━━━━━━━━━━━━ Simple Markdown Renderer ━━━━━━━━━━━━━━━━━━━━━━
function MarkdownRenderer({ content }: { content: string }) {
  const html = content
    // Headers
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-bold mt-4 mb-1" style="color: var(--text-primary)">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold mt-5 mb-2" style="color: var(--text-primary)">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold mt-6 mb-2" style="color: var(--text-primary)">$1</h1>')
    // Bold and italic
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Code blocks
    .replace(/```[\s\S]*?```/g, (match) => {
      const code = match.replace(/```\w*\n?/g, '').replace(/```/g, '');
      return `<pre class="p-4 text-xs overflow-x-auto my-3 rounded-lg border" style="background: var(--bg-body); border-color: var(--border-color); color: var(--text-primary)"><code>${code}</code></pre>`;
    })
    // Inline code
    .replace(/`(.+?)`/g, '<code class="px-1.5 py-0.5 text-xs rounded-md" style="background: var(--bg-body); color: var(--text-primary); border: 1px solid var(--border-color)">$1</code>')
    // Unordered list items
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc text-sm" style="color: var(--text-secondary)">$1</li>')
    // Ordered list items
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal text-sm" style="color: var(--text-secondary)">$1</li>')
    // Tables
    .replace(/^\|([^|\r\n]*\|)+/gm, match => `<table class="w-full text-sm my-4 border-collapse">\n${match}\n</table>`)
    .replace(/^\|?---[:|-]*\|?.+/gm, '') // Remove markdown table separators
    .replace(/^\|(.*)\|$/gm, (match, content) => {
      const cells = content.split('|').map((c: string) => c.trim()).filter(Boolean);
      return `<tr style="border-bottom: 1px solid var(--border-color)">${cells.map((c: string) => `<td class="py-2 px-3" style="color: var(--text-secondary)">${c}</td>`).join('')}</tr>`;
    })
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="my-4" style="border-color: var(--border-color)" />')
    // Paragraphs (double newlines)
    .replace(/\n\n/g, '</p><p class="text-sm my-2" style="color: var(--text-secondary)">')
    // Single newlines
    .replace(/\n/g, '<br />');

  return (
    <div
      className="text-sm"
      style={{ color: 'var(--text-secondary)' }}
      dangerouslySetInnerHTML={{ __html: `<p class="text-sm my-2" style="color: var(--text-secondary)">${html}</p>` }}
    />
  );
}
