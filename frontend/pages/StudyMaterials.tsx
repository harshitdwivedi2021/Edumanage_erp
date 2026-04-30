import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Search, Plus, Trash2, FileText, Video, BookOpen, Download, Upload, CheckCircle2, X } from 'lucide-react';
import { StudyMaterial } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export function StudyMaterials() {
  const { studyMaterials, batches, teachers, addStudyMaterial, deleteStudyMaterial } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'pdf' | 'video' | 'homework' | 'notes'>('all');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<StudyMaterial>>({
    title: '', description: '', type: 'pdf', url: '', batchId: '', teacherId: '', dateAdded: new Date().toISOString().split('T')[0]
  });

  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const getBatchName = (id: string) => batches.find(b => b.id === id)?.name || 'Unknown Batch';
  const getTeacherName = (id?: string) => {
    if (!id) return 'Admin';
    return teachers.find(t => t.id === id)?.name || 'Unknown Teacher';
  };

  const filteredMaterials = studyMaterials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) || m.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === 'all' || m.type === activeFilter;
    return matchesSearch && matchesFilter;
  }).sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addStudyMaterial({ ...formData, id: `mat-${Date.now()}` } as StudyMaterial);
    setIsFormOpen(false);
    showNotification('Study material uploaded successfully!');
    setFormData({ title: '', description: '', type: 'pdf', url: '', batchId: '', teacherId: '', dateAdded: new Date().toISOString().split('T')[0] });
  };

  const simulateFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      showNotification(`Uploading ${file.name}...`);
      setTimeout(() => {
        setFormData({ ...formData, url: `/uploads/${file.name}` });
        showNotification('File uploaded successfully');
      }, 1500);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="w-5 h-5 text-red-500" />;
      case 'video': return <Video className="w-5 h-5 text-blue-500" />;
      case 'homework': return <BookOpen className="w-5 h-5 text-purple-500" />;
      case 'notes': return <FileText className="w-5 h-5 text-green-500" />;
      default: return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold gradient-text">Study Materials</h1>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="btn-gradient inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl"
        >
          <Plus className="w-4 h-4 mr-2" />
          Upload Material
        </button>
      </div>

      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center"
            style={{ background: 'var(--color-navy)', border: '1px solid var(--border-color)', color: 'white' }}
          >
            <CheckCircle2 className="w-5 h-5 mr-3 text-green-400" />
            <span className="text-sm font-semibold">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="card overflow-hidden">
        <div className="p-4 flex flex-col sm:flex-row items-center gap-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="relative w-full sm:max-w-md">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-surface-hover)' }}>
              <Search className="w-4 h-4" style={{ color: 'var(--text-primary)' }} />
            </div>
            <input
              type="text"
              placeholder="Search materials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2.5 text-sm"
              style={{
                paddingLeft: '3rem',
                borderRadius: '999px',
                border: '1.5px solid var(--border-color)',
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)'
              }}
            />
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
            {(['all', 'pdf', 'video', 'homework', 'notes'] as const).map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors"
                style={activeFilter === filter 
                  ? { background: 'var(--color-navy)', color: 'white', border: '1px solid var(--color-navy)' }
                  : { background: 'var(--bg-surface-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }
                }
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
          {filteredMaterials.map((material) => (
            <div key={material.id} className="rounded-xl p-5 flex flex-col transition-transform hover:-translate-y-1" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-sm" style={{ border: '1px solid var(--border-color)' }}>
                    {getTypeIcon(material.type)}
                  </div>
                  <div>
                    <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider mb-1" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      {material.type}
                    </span>
                    <h3 className="font-bold line-clamp-1 text-sm" style={{ color: 'var(--text-primary)' }} title={material.title}>{material.title}</h3>
                  </div>
                </div>
                <button 
                  onClick={() => deleteStudyMaterial(material.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors bg-transparent border-none"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <p className="text-sm mb-5 flex-1 line-clamp-2" style={{ color: 'var(--text-secondary)' }} title={material.description}>
                {material.description}
              </p>
              
              <div className="space-y-1.5 text-xs mb-5 font-mono" style={{ color: 'var(--text-muted)' }}>
                <p className="flex justify-between items-center px-2 py-1 rounded-md" style={{ background: 'var(--bg-body)' }}>
                  <span className="font-bold uppercase tracking-wider text-[10px]">Batch:</span>
                  <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{getBatchName(material.batchId)}</span>
                </p>
                <p className="flex justify-between items-center px-2 py-1 rounded-md" style={{ background: 'var(--bg-body)' }}>
                  <span className="font-bold uppercase tracking-wider text-[10px]">Uploaded by:</span>
                  <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{getTeacherName(material.teacherId)}</span>
                </p>
                <p className="flex justify-between items-center px-2 py-1 rounded-md" style={{ background: 'var(--bg-body)' }}>
                  <span className="font-bold uppercase tracking-wider text-[10px]">Date:</span>
                  <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{new Date(material.dateAdded).toLocaleDateString()}</span>
                </p>
                {material.dueDate && (
                  <p className="flex justify-between items-center px-2 py-1 rounded-md bg-orange-50/10 text-orange-500">
                    <span className="font-bold uppercase tracking-wider text-[10px]">Due Date:</span>
                    <span className="font-bold">{new Date(material.dueDate).toLocaleDateString()}</span>
                  </p>
                )}
              </div>

              <div className="pt-4 mt-auto" style={{ borderTop: '1px solid var(--border-color)' }}>
                {material.type === 'video' ? (
                  <a 
                    href={material.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full inline-flex justify-center items-center px-4 py-2 border text-xs font-bold uppercase tracking-wider rounded-xl transition-all"
                    style={{ borderColor: 'var(--color-navy)', color: 'var(--color-navy)', background: 'transparent' }}
                  >
                    <Video className="w-4 h-4 mr-2" /> Watch Lecture
                  </a>
                ) : (
                  <button 
                    onClick={() => showNotification(`Downloading ${material.title}...`)}
                    className="w-full inline-flex justify-center items-center px-4 py-2 border text-xs font-bold uppercase tracking-wider rounded-xl transition-all"
                    style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', background: 'var(--bg-body)' }}
                  >
                    <Download className="w-4 h-4 mr-2" /> Download File
                  </button>
                )}
              </div>
            </div>
          ))}
          {filteredMaterials.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              No study materials found matching your criteria.
            </div>
          )}
        </div>
      </div>

      {/* Upload Form Modal */}
      {isFormOpen && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center">
                <Upload className="w-5 h-5 mr-2" />
                Upload Study Material
              </h2>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="overflow-y-auto p-5">
              <form id="upload-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Title</label>
                  <input 
                    type="text" required placeholder="e.g., Chapter 1 Notes"
                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl text-sm"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Description</label>
                  <textarea 
                    required rows={3} placeholder="Brief description of the material..."
                    value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl text-sm resize-none"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Material Type</label>
                    <select 
                      required
                      value={formData.type} 
                      onChange={e => setFormData({...formData, type: e.target.value as any})}
                      className="w-full px-3 py-2 rounded-xl text-sm"
                      style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      <option value="pdf">PDF Document</option>
                      <option value="notes">Notes</option>
                      <option value="homework">Homework / Assignment</option>
                      <option value="video">Recorded Lecture (Video)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Target Batch</label>
                    <select 
                      required
                      value={formData.batchId} 
                      onChange={e => setFormData({...formData, batchId: e.target.value})}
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

                {formData.type === 'homework' && (
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Due Date</label>
                    <input 
                      type="date" required
                      value={formData.dueDate || ''} onChange={e => setFormData({...formData, dueDate: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl text-sm"
                      style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>File / Link</label>
                  {formData.type === 'video' ? (
                    <input 
                      type="url" required placeholder="https://youtube.com/watch?v=..."
                      value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl text-sm"
                      style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    />
                  ) : (
                    <div className="flex items-center gap-3">
                      <label className="cursor-pointer inline-flex items-center px-4 py-3 border border-dashed rounded-xl text-sm font-semibold transition-colors w-full justify-center" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', background: 'var(--bg-surface-hover)' }}>
                        <Upload className="w-5 h-5 mr-3" />
                        {formData.url ? 'Change File' : 'Browse Files'}
                        <input type="file" className="hidden" onChange={simulateFileUpload} accept=".pdf,.doc,.docx" />
                      </label>
                    </div>
                  )}
                  {formData.url && formData.type !== 'video' && (
                    <p className="mt-3 text-xs font-bold uppercase tracking-wider text-green-500 flex items-center">
                      <CheckCircle2 className="w-4 h-4 mr-1.5" /> File ready to upload
                    </p>
                  )}
                </div>
              </form>
            </div>
            
            <div className="p-5 flex justify-end gap-3" style={{ borderTop: '1px solid var(--border-color)' }}>
              <button 
                type="button" 
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl border transition-colors"
                style={{ background: 'var(--bg-surface-hover)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              >
                Cancel
              </button>
              <button 
                type="submit" form="upload-form"
                className="btn-gradient px-6 py-2 text-sm font-bold uppercase tracking-wider rounded-xl flex items-center"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
