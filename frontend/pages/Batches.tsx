import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Plus, Search, Edit2, Trash2, Users, X, BookOpen } from 'lucide-react';
import { Batch } from '../types';

export function Batches() {
  const { batches, teachers, addBatch, updateBatch, deleteBatch } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [formData, setFormData] = useState<Partial<Batch>>({
    name: '', course: '', teacherId: '', schedule: '', capacity: 30, enrolled: 0
  });

  const filteredBatches = batches.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.course?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTeacherName = (id: string) => {
    return teachers.find(t => t.id === id)?.name || 'Unknown';
  };

  const handleOpenForm = (batch?: Batch) => {
    if (batch) {
      setEditingBatch(batch);
      setFormData(batch);
    } else {
      setEditingBatch(null);
      setFormData({ name: '', course: '', teacherId: teachers[0]?.id || '', schedule: '', capacity: 30, enrolled: 0 });
    }
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBatch) {
      await updateBatch({ ...editingBatch, ...formData } as Batch);
    } else {
      await addBatch({ 
        ...formData, 
        id: `batch-${Date.now()}`
      } as Batch);
    }
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold gradient-text">Batches & Classes</h1>
        <button 
          onClick={() => handleOpenForm()}
          className="btn-gradient inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Batch
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 flex items-center gap-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="relative flex-1 max-w-md">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-surface-hover)' }}>
              <Search className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            </div>
            <input
              type="text"
              placeholder="Search batches by name or course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2.5 text-sm"
              style={{ paddingLeft: '3rem', borderRadius: '999px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {filteredBatches.map((batch) => (
            <div key={batch.id} className="card p-5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{batch.name}</h3>
                  <div className="flex items-center text-xs font-semibold mt-1" style={{ color: 'var(--color-gold)' }}>
                    <BookOpen className="w-3 h-3 mr-1" />
                    {batch.course || 'Unassigned Course'}
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button 
                    onClick={() => handleOpenForm(batch)}
                    className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] bg-transparent border-none"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => deleteBatch(batch.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 bg-transparent border-none"
                    style={{ color: '#dc2626' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between p-3 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Teacher</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{getTeacherName(batch.teacherId)}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Schedule</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{batch.schedule}</span>
                </div>
                
                <div className="pt-3 mt-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold flex items-center" style={{ color: 'var(--text-secondary)' }}>
                      <Users className="w-3 h-3 mr-1" /> Enrollment
                    </span>
                    <span className="font-medium text-xs" style={{ color: 'var(--text-primary)' }}>
                      {batch.enrolled} / {batch.capacity}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full" style={{ background: 'var(--bg-surface-hover)' }}>
                    <div 
                      className="h-2 rounded-full progress-gradient"
                      style={{ width: `${Math.min((batch.enrolled / batch.capacity) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredBatches.length === 0 && (
            <div className="col-span-full text-center py-10" style={{ color: 'var(--text-muted)' }}>
              No batches found.
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Batch Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md overflow-hidden flex flex-col" style={{
            background: 'var(--bg-surface)', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-color)'
          }}>
            <div className="flex justify-between items-center p-5" style={{
              background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))',
            }}>
              <h2 className="text-lg font-bold text-white">
                {editingBatch ? 'Edit Batch' : 'Create New Batch'}
              </h2>
              <button onClick={() => setIsFormOpen(false)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Batch Name</label>
                <input type="text" required placeholder="e.g., Batch A" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Course Name</label>
                <input type="text" required placeholder="e.g., Class 10 Maths" value={formData.course} onChange={e => setFormData({...formData, course: e.target.value})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Assign Teacher</label>
                <select required value={formData.teacherId} onChange={e => setFormData({...formData, teacherId: e.target.value})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                  <option value="" disabled>Select a teacher</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Schedule (Timetable)</label>
                <input type="text" required placeholder="e.g., Mon, Wed 4:00 PM" value={formData.schedule} onChange={e => setFormData({...formData, schedule: e.target.value})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Capacity</label>
                  <input type="number" required min="1" value={formData.capacity} onChange={e => setFormData({...formData, capacity: Number(e.target.value)})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Enrolled</label>
                  <input type="number" required min="0" value={formData.enrolled} onChange={e => setFormData({...formData, enrolled: Number(e.target.value)})} className="w-full" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
                </div>
              </div>
              
              <div className="pt-4 flex justify-end space-x-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-sm font-medium rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-gradient px-5 py-2 text-sm font-semibold rounded-xl">
                  {editingBatch ? 'Save Changes' : 'Create Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
