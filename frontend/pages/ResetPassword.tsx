import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { KeyRound, ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';

export function ResetPassword() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword(newPassword);
      
      // Update local storage user flag
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      user.mustChangePassword = false;
      localStorage.setItem('user', JSON.stringify(user));
      
      alert('Password updated successfully!');
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{
      background: 'linear-gradient(135deg, #0f1a2e 0%, var(--color-navy) 100%)',
    }}>
      <div className="w-full max-w-md card p-8 space-y-6" style={{ background: 'rgba(26, 35, 50, 0.8)', backdropFilter: 'blur(12px)' }}>
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'linear-gradient(135deg, var(--color-gold), #e67e22)', boxShadow: '0 8px 30px rgb(240 168 48 / 0.2)' }}>
            <KeyRound className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Reset Your Password</h1>
          <p className="text-xs mt-2" style={{ color: 'var(--color-steel-light)' }}>
            This is your first login. For security, please set a new password.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl text-xs flex items-center gap-2" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5' }}>
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        <form onSubmit={handleReset} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-steel-light)' }}>New Password</label>
            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full pl-4 pr-10 py-3 rounded-xl"
                style={{ background: 'rgba(51, 65, 85, 0.4)', border: '1px solid rgba(107, 142, 174, 0.2)', color: 'white' }}
                placeholder="••••••••"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 bg-transparent border-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-steel-light)' }}>Confirm New Password</label>
            <input 
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl"
              style={{ background: 'rgba(51, 65, 85, 0.4)', border: '1px solid rgba(107, 142, 174, 0.2)', color: 'white' }}
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl font-bold text-white transition-all btn-gradient mt-4 flex items-center justify-center"
            style={{ boxShadow: '0 8px 30px rgb(240 168 48 / 0.2)' }}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-5 h-5 mr-2" />
                Update & Sign In
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
