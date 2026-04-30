import React, { useState, useEffect } from 'react';
import { useCMS } from '../context/CMSContext';
import { instituteApi } from '../services/api';
import { Save, Building2, Palette, Image as ImageIcon, CheckCircle, Globe, Phone, Mail, AlertTriangle, RefreshCw, Key, Search, User as UserIcon, ShieldAlert } from 'lucide-react';
import { userManagementApi } from '../services/api';

export function Settings() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [foundUsers, setFoundUsers] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [resetCredentials, setResetCredentials] = useState<{ name: string; email: string; password: string } | null>(null);
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';
  const isSuperAdmin = user.role === 'superadmin';

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await instituteApi.getSettings();
      setSettings(data);
    } catch (err: any) {
      console.error('Failed to load settings', err);
      setError(err.message || 'Failed to connect to the server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await instituteApi.updateSettings(settings);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      
      // Update local storage if institute name changed
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      if (currentUser && settings.instituteName) {
         currentUser.instituteName = settings.instituteName;
         localStorage.setItem('user', JSON.stringify(currentUser));
      }
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUserSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSearch.trim()) return;
    setIsSearching(true);
    try {
      const allUsers = await userManagementApi.listUsers();
      const filtered = allUsers.filter(u => 
        u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
        u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.displayId?.toLowerCase().includes(userSearch.toLowerCase())
      );
      setFoundUsers(filtered);
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleResetPassword = async (userId: string) => {
    const u = foundUsers.find(user => user._id === userId || user.id === userId);
    if (!u) return;
    
    const confirmReset = window.confirm(`Are you sure you want to reset password for ${u.name}? This will block their current access.`);
    if (!confirmReset) return;
    
    try {
      const res = await userManagementApi.resetPassword(userId);
      setResetCredentials({ name: u.name, email: u.email, password: res.generatedPassword });
    } catch (err: any) {
      alert(err.message || 'Failed to reset password');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Loading institute settings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-6 card mx-auto max-w-md">
        <div className="p-4 bg-red-500/10 rounded-full">
          <AlertTriangle className="w-12 h-12 text-red-500" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Failed to Load Settings</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{error}</p>
        </div>
        <button 
          onClick={loadSettings}
          className="btn-gradient px-6 py-2 rounded-xl flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" /> Retry
        </button>
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Institute Settings</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Customize your portal appearance and details</p>
        </div>
        {showSuccess && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 text-green-500 text-sm font-semibold border border-green-500/20 animate-in fade-in slide-in-from-top-2">
            <CheckCircle className="w-4 h-4" /> Settings saved successfully
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-6" style={{ color: 'var(--text-primary)' }}>
            <Building2 className="w-5 h-5 text-blue-500" />
            <h2 className="text-lg font-bold">General Information</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Institute Name</label>
              <input 
                type="text"
                value={settings.instituteName || ''}
                onChange={(e) => setSettings({ ...settings, instituteName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl"
                style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Tagline / Motto</label>
              <input 
                type="text"
                value={settings.tagline || ''}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                placeholder="Ex: Empowering Future Leaders"
                className="w-full px-4 py-2.5 rounded-xl"
                style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Contact Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="email"
                  value={settings.email || ''}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Contact Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  value={settings.phone || ''}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl"
                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>
          </div>
          
          <div className="mt-6 space-y-1.5">
            <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Address</label>
            <textarea 
              value={settings.address || ''}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl"
              style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        {/* Branding */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-6" style={{ color: 'var(--text-primary)' }}>
            <Palette className="w-5 h-5 text-purple-500" />
            <h2 className="text-lg font-bold">Branding</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Institute Logo URL</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="text"
                    value={settings.logo || ''}
                    onChange={(e) => setSettings({ ...settings, logo: e.target.value })}
                    placeholder="https://example.com/logo.png"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Brand Primary Color</label>
                <div className="flex gap-3">
                  <input 
                    type="color"
                    value={settings.brandColor || '#3b82f6'}
                    onChange={(e) => setSettings({ ...settings, brandColor: e.target.value })}
                    className="h-10 w-20 rounded-lg cursor-pointer p-1"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)' }}
                  />
                  <input 
                    type="text"
                    value={settings.brandColor || '#3b82f6'}
                    onChange={(e) => setSettings({ ...settings, brandColor: e.target.value })}
                    className="flex-1 px-4 py-2.5 rounded-xl font-mono text-sm"
                    style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Logo Preview</label>
              <div className="h-40 rounded-2xl flex items-center justify-center p-4" style={{ background: 'var(--bg-body)', border: '1px dashed var(--border-color)' }}>
                {settings.logo ? (
                  <img src={settings.logo} alt="Logo" className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className="text-center">
                    <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-20" style={{ color: 'var(--text-primary)' }} />
                    <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>No logo URL provided</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button 
            type="submit"
            disabled={isSaving}
            className="btn-gradient px-8 py-3 text-sm font-bold rounded-2xl flex items-center shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Save className="w-5 h-5 mr-2" />
            {isSaving ? 'Saving Changes...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* User Management Section (Admin Only) */}
      {isAdmin && (
        <div className="card p-6 mt-12 bg-gradient-to-br from-[var(--bg-surface)] to-[var(--bg-body)]">
          <div className="flex items-center gap-2 mb-6" style={{ color: 'var(--text-primary)' }}>
            <Key className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold">User Security Management</h2>
            <span className="badge-pill bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] ml-2 font-bold uppercase tracking-widest">Admin Control</span>
          </div>
          
          <p className="text-xs mb-6 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            Search for any user in your institute (students, teachers, staff) to reset their login credentials. 
            Resetting a password will generate a new temporary password that they must change upon their next login.
          </p>

          <form onSubmit={handleUserSearch} className="flex gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text"
                placeholder="Search by name, email or ID..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
                style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
              />
            </div>
            <button 
              type="submit"
              disabled={isSearching}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-50"
            >
              {isSearching ? 'Searching...' : 'Search Users'}
            </button>
          </form>

          {foundUsers.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border-color)' }}>
              <table className="w-full text-left text-sm">
                <thead style={{ background: 'var(--bg-surface-hover)' }}>
                  <tr>
                    <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">User Details</th>
                    <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 text-center">Role</th>
                    <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                  {foundUsers.map(u => (
                    <tr key={u._id || u.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{u.name}</p>
                            <p className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>{u.email}</p>
                            <p className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--text-muted)' }}>ID: {u.displayId || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="badge-pill text-[10px] font-black uppercase tracking-widest" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-secondary)' }}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button 
                          onClick={() => handleResetPassword(u._id || u.id)}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg transition-all shadow-md active:scale-95"
                        >
                          Reset Password
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : userSearch && !isSearching && (
            <div className="p-12 text-center rounded-2xl border border-dashed border-gray-700">
              <UserIcon className="w-12 h-12 mx-auto mb-3 text-gray-700" />
              <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>No users found matching "{userSearch}"</p>
            </div>
          )}
        </div>
      )}

      {/* Super Admin specific info/actions */}
      {isSuperAdmin && (
        <div className="card p-6 mt-6 border-blue-500/30 bg-blue-500/5">
           <div className="flex items-center gap-2 mb-4">
             <ShieldAlert className="w-5 h-5 text-blue-500" />
             <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>System Administration</h2>
           </div>
           <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
             You are logged in as a Super Admin. Critical system settings and platform-wide user management are available in the 
             <a href="/superadmin" className="text-blue-500 font-bold hover:underline ml-1">Platform Dashboard</a>.
           </p>
        </div>
      )}

      {/* Password Reset Success Modal */}
      {resetCredentials && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-sm card p-8 items-center text-center animate-scale-in">
            <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-black text-white mb-2">Password Reset!</h2>
            <p className="text-xs text-slate-400 mb-6">
              Temporary credentials for <span className="text-white font-bold">{resetCredentials.name}</span> have been generated.
            </p>
            
            <div className="w-full bg-white/5 rounded-2xl border border-white/10 p-5 text-left space-y-4 mb-8">
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email</p>
                <p className="text-sm font-bold text-white font-mono">{resetCredentials.email}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Temporary Password</p>
                <p className="text-lg font-black text-amber-500 font-mono tracking-wider">{resetCredentials.password}</p>
              </div>
            </div>
            
            <button 
              onClick={() => setResetCredentials(null)}
              className="w-full btn-gradient py-3 rounded-2xl font-black text-sm text-white"
            >
              Confirmed
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
