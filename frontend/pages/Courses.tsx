import React, { useState, useEffect } from 'react';
import { courseApi } from '../services/api';
import { BookOpen, Plus, Edit2, Trash2, X } from 'lucide-react';

interface Course {
  id: string;
  courseName: string;
  duration: string;
  fee: number;
  instructor: string;
  description: string;
  status: string;
}

export function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editCourse, setEditCourse] = useState<Course | null>(null);

  const [form, setForm] = useState({ courseName: '', duration: '', fee: 0, instructor: '', description: '', status: 'active' });

  const loadCourses = async () => {
    try {
      const data = await courseApi.getAll();
      setCourses(data);
    } catch { } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCourses(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editCourse) {
        await courseApi.update(editCourse.id, form);
      } else {
        await courseApi.create(form);
      }
      setShowForm(false);
      setEditCourse(null);
      setForm({ courseName: '', duration: '', fee: 0, instructor: '', description: '', status: 'active' });
      loadCourses();
    } catch { }
  };

  const handleEdit = (course: Course) => {
    setEditCourse(course);
    setForm({ courseName: course.courseName, duration: course.duration, fee: course.fee, instructor: course.instructor, description: course.description, status: course.status });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await courseApi.delete(id);
      loadCourses();
    } catch { }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--color-gold)' }} /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Course Management</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{courses.length} courses</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditCourse(null); setForm({ courseName: '', duration: '', fee: 0, instructor: '', description: '', status: 'active' }); }}
          className="btn-gradient px-5 py-2.5 text-xs font-semibold inline-flex items-center rounded-xl"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Add Course
        </button>
      </div>

      {showForm && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{editCourse ? 'Edit Course' : 'New Course'}</h2>
            <button onClick={() => { setShowForm(false); setEditCourse(null); }} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] bg-transparent border-none" style={{ color: 'var(--text-secondary)' }}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Course Name</label>
              <input value={form.courseName} onChange={e => setForm({ ...form, courseName: e.target.value })} required className="w-full" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Duration</label>
              <input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} required className="w-full" placeholder="e.g. 3 months" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Fee (₹)</label>
              <input type="number" value={form.fee} onChange={e => setForm({ ...form, fee: Number(e.target.value) })} required className="w-full" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Instructor</label>
              <input value={form.instructor} onChange={e => setForm({ ...form, instructor: e.target.value })} className="w-full" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full" rows={2} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn-gradient px-5 py-2.5 text-xs font-semibold rounded-xl">
                {editCourse ? 'Update Course' : 'Create Course'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map(course => (
          <div key={course.id} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3" style={{
                  background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))',
                  boxShadow: '0 3px 8px rgba(0,0,0,0.15)',
                }}>
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{course.courseName}</h3>
              </div>
              <span className="badge-pill" style={course.status === 'active' ? {
                background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)',
              } : {
                background: 'var(--bg-surface-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)',
              }}>
                {course.status}
              </span>
            </div>
            <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>{course.description || 'No description'}</p>
            <div className="text-xs space-y-1.5 mb-4" style={{ color: 'var(--text-secondary)' }}>
              <p><span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Duration:</span> {course.duration}</p>
              <p><span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Fee:</span> ₹{course.fee?.toLocaleString()}</p>
              <p><span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Instructor:</span> {course.instructor || '—'}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(course)} className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg" style={{
                color: 'var(--text-primary)', background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)',
              }}>
                <Edit2 className="w-3 h-3 mr-1.5" /> Edit
              </button>
              <button onClick={() => handleDelete(course.id)} className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg" style={{
                color: '#dc2626', background: 'rgba(220, 38, 38, 0.05)', border: '1px solid rgba(220, 38, 38, 0.15)',
              }}>
                <Trash2 className="w-3 h-3 mr-1.5" /> Delete
              </button>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full text-center py-12" style={{ color: 'var(--text-muted)' }}>No courses yet. Add your first course.</div>
        )}
      </div>
    </div>
  );
}
