import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { Send, Search, Bell, Mail, MessageSquare, MessageCircle, Plus, Trash2, CheckCircle2, X, IndianRupee, CalendarDays, Sun, BookOpen } from 'lucide-react';
import { Announcement } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export function Communication() {
  const { announcements, batches, addAnnouncement, deleteAnnouncement } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Announcement>>({
    title: '', content: '', date: new Date().toISOString().split('T')[0], targetAudience: 'all', type: 'general', channels: ['email']
  });

  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const filteredAnnouncements = announcements.filter(a => 
    (a.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (a.content || '').toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleChannelToggle = (channel: 'email' | 'sms' | 'whatsapp') => {
    const currentChannels = formData.channels || [];
    if (currentChannels.includes(channel)) {
      setFormData({ ...formData, channels: currentChannels.filter(c => c !== channel) });
    } else {
      setFormData({ ...formData, channels: [...currentChannels, channel] });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.channels || formData.channels.length === 0) {
      alert('Please select at least one communication channel.');
      return;
    }
    
    await addAnnouncement({ ...formData, id: `ann-${Date.now()}` } as Announcement);
    setIsFormOpen(false);
    showNotification('Announcement sent successfully!');
    setFormData({ title: '', content: '', date: new Date().toISOString().split('T')[0], targetAudience: 'all', type: 'general', channels: ['email'] });
  };

  const getAudienceLabel = (a: Announcement) => {
    if (a.targetAudience === 'all') return 'All Users';
    if (a.targetAudience === 'students') return 'All Students';
    if (a.targetAudience === 'teachers') return 'All Teachers';
    if (a.targetAudience === 'batch' && a.batchId) {
      const batch = batches.find(b => b.id === a.batchId);
      return batch ? `Batch: ${batch.name}` : 'Specific Batch';
    }
    return 'Unknown';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'fee_reminder': return <IndianRupee className="w-5 h-5 text-yellow-500" />;
      case 'exam_schedule': return <CalendarDays className="w-5 h-5 text-blue-500" />;
      case 'holiday': return <Sun className="w-5 h-5 text-orange-500" />;
      case 'homework': return <BookOpen className="w-5 h-5 text-purple-500" />;
      default: return <Bell className="w-5 h-5 text-indigo-500" />;
    }
  };

  const getTypeLabel = (type: string) => {
    if (!type) return 'General';
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold gradient-text">Communication</h1>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="btn-gradient inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl"
        >
          <Send className="w-4 h-4 mr-2" />
          New Message
        </button>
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
        <div className="p-4 flex items-center gap-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="relative flex-1 max-w-md">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-surface-hover)' }}>
              <Search className="w-4 h-4" style={{ color: 'var(--text-primary)' }} />
            </div>
            <input
              type="text"
              placeholder="Search announcements..."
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
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
          {filteredAnnouncements.map((announcement) => (
            <div key={announcement.id} className="p-5 hover:bg-[var(--bg-surface-hover)] transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                    <Bell className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{announcement.title}</h3>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mt-1" style={{ color: 'var(--text-secondary)' }}>
                      <span className="flex items-center text-blue-500">
                        {getTypeLabel(announcement.type)}
                      </span>
                      <span>•</span>
                      <span>{new Date(announcement.date).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>To: {getAudienceLabel(announcement)}</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => deleteAnnouncement(announcement.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors bg-transparent border-none"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <p className="text-sm mt-3 ml-13 whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>
                {announcement.content || 'No content'}
              </p>
              
              <div className="flex gap-2 mt-4 ml-13">
                {(announcement.channels || []).map(channel => (
                  <span key={channel} className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                    {channel === 'email' && <Mail className="w-3 h-3 mr-1.5" />}
                    {channel === 'sms' && <MessageSquare className="w-3 h-3 mr-1.5" />}
                    {channel === 'whatsapp' && <MessageCircle className="w-3 h-3 mr-1.5 text-green-500" />}
                    {channel}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {filteredAnnouncements.length === 0 && (
            <div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>
              No announcements found.
            </div>
          )}
        </div>
      </div>

      {/* New Message Modal */}
      {isFormOpen && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center">
                <Send className="w-5 h-5 mr-2" />
                Compose Message
              </h2>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="overflow-y-auto p-5">
              <form id="comm-form" onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Message Type</label>
                    <select 
                      required
                      value={formData.type} 
                      onChange={e => setFormData({...formData, type: e.target.value as any})}
                      className="w-full px-3 py-2 rounded-xl text-sm"
                      style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      <option value="general">General Announcement</option>
                      <option value="homework">Homework Notification</option>
                      <option value="fee_reminder">Fee Reminder</option>
                      <option value="exam_schedule">Exam Schedule</option>
                      <option value="holiday">Holiday Notice</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Target Audience</label>
                    <select 
                      required
                      value={formData.targetAudience} 
                      onChange={e => setFormData({...formData, targetAudience: e.target.value as any})}
                      className="w-full px-3 py-2 rounded-xl text-sm"
                      style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      <option value="all">Everyone (Students & Teachers)</option>
                      <option value="students">All Students</option>
                      <option value="teachers">All Teachers</option>
                      <option value="batch">Specific Batch</option>
                    </select>
                  </div>
                </div>

                {formData.targetAudience === 'batch' && (
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Select Batch</label>
                    <select 
                      required
                      value={formData.batchId || ''} 
                      onChange={e => setFormData({...formData, batchId: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl text-sm"
                      style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      <option value="" disabled>Select a batch...</option>
                      {batches.map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Delivery Channels</label>
                  <div className="flex flex-wrap gap-3">
                    <label className="flex items-center px-4 py-2.5 rounded-xl border cursor-pointer transition-all" style={formData.channels?.includes('email') ? { borderColor: 'var(--color-gold)', background: 'rgba(240, 168, 48, 0.1)' } : { borderColor: 'var(--border-color)', background: 'var(--bg-surface-hover)' }}>
                      <input 
                        type="checkbox" 
                        className="hidden"
                        checked={formData.channels?.includes('email')}
                        onChange={() => handleChannelToggle('email')}
                      />
                      <Mail className={`w-4 h-4 mr-2 ${formData.channels?.includes('email') ? 'text-yellow-600' : 'text-slate-400'}`} />
                      <span className={`text-sm font-semibold ${formData.channels?.includes('email') ? 'text-yellow-700' : 'var(--text-primary)'}`}>Email</span>
                    </label>
                    
                    <label className="flex items-center px-4 py-2.5 rounded-xl border cursor-pointer transition-all" style={formData.channels?.includes('sms') ? { borderColor: 'var(--color-gold)', background: 'rgba(240, 168, 48, 0.1)' } : { borderColor: 'var(--border-color)', background: 'var(--bg-surface-hover)' }}>
                      <input 
                        type="checkbox" 
                        className="hidden"
                        checked={formData.channels?.includes('sms')}
                        onChange={() => handleChannelToggle('sms')}
                      />
                      <MessageSquare className={`w-4 h-4 mr-2 ${formData.channels?.includes('sms') ? 'text-yellow-600' : 'text-slate-400'}`} />
                      <span className={`text-sm font-semibold ${formData.channels?.includes('sms') ? 'text-yellow-700' : 'var(--text-primary)'}`}>SMS</span>
                    </label>

                    <label className="flex items-center px-4 py-2.5 rounded-xl border cursor-pointer transition-all" style={formData.channels?.includes('whatsapp') ? { borderColor: '#10b981', background: 'rgba(16, 185, 129, 0.1)' } : { borderColor: 'var(--border-color)', background: 'var(--bg-surface-hover)' }}>
                      <input 
                        type="checkbox" 
                        className="hidden"
                        checked={formData.channels?.includes('whatsapp')}
                        onChange={() => handleChannelToggle('whatsapp')}
                      />
                      <MessageCircle className={`w-4 h-4 mr-2 ${formData.channels?.includes('whatsapp') ? 'text-green-600' : 'text-slate-400'}`} />
                      <span className={`text-sm font-semibold ${formData.channels?.includes('whatsapp') ? 'text-green-700' : 'var(--text-primary)'}`}>WhatsApp</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Subject / Title</label>
                  <input 
                    type="text" required placeholder="e.g., Important Update regarding classes"
                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl text-sm"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Message Content</label>
                  <textarea 
                    required rows={6} placeholder="Type your message here..."
                    value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl text-sm resize-none"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>
              </form>
            </div>
            
            <div className="p-5 flex justify-end gap-3" style={{ borderTop: '1px solid var(--border-color)' }}>
              <button 
                type="button" 
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl"
                style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
              >
                Cancel
              </button>
              <button 
                type="submit" form="comm-form"
                className="btn-gradient px-5 py-2 text-sm font-semibold rounded-xl flex items-center"
              >
                <Send className="w-4 h-4 mr-2" />
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
