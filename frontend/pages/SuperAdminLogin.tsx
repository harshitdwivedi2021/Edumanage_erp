import React, { useState } from 'react';
import { authApi } from '../services/api';
import { Shield, LogIn, UserPlus, Eye, EyeOff, Lock } from 'lucide-react';

interface SuperAdminLoginProps {
  onLogin: (user: { id: string; name: string; email: string; role: string }) => void;
}

export function SuperAdminLogin({ onLogin }: SuperAdminLoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [superSecret, setSuperSecret] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let result;
      if (isRegister) {
        result = await authApi.register({ name, email, password, role: 'superadmin', superSecret });
      } else {
        result = await authApi.login(email, password);
      }
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      onLogin(result.user);
      window.location.href = '/superadmin';
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const labelClass = "block text-xs font-semibold uppercase tracking-wider mb-1.5";
  const inputStyle = {
    background: 'rgba(51, 65, 85, 0.4)',
    borderColor: 'rgba(124, 58, 237, 0.2)',
    color: 'white',
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #0c0a1a 0%, #1a1040 40%, #0f172a 70%, #0c0a1a 100%)',
    }}>
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full" style={{
        background: 'radial-gradient(circle, rgba(124, 58, 237, 0.08) 0%, transparent 70%)',
        filter: 'blur(60px)',
      }} />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full" style={{
        background: 'radial-gradient(circle, rgba(168, 85, 247, 0.06) 0%, transparent 70%)',
        filter: 'blur(40px)',
      }} />

      <div className="w-full max-w-md relative z-10 animate-scale-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4 rounded-2xl relative" style={{
            width: '76px', height: '76px',
            background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
            boxShadow: '0 8px 35px rgb(124 58 237 / 0.4), 0 0 60px rgb(124 58 237 / 0.15)',
          }}>
            <Shield className="w-10 h-10 text-white" />
            {/* Animated ring */}
            <div className="absolute inset-[-3px] rounded-2xl" style={{
              border: '1.5px solid transparent',
              background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.3), transparent, rgba(168, 85, 247, 0.3)) border-box',
              WebkitMask: 'linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }} />
          </div>
          <h1 className="text-3xl font-bold text-white">Platform Admin</h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(168, 85, 247, 0.7)' }}>EduManage Super Administration</p>
        </div>

        {/* Card */}
        <div className="p-7" style={{
          background: 'rgba(20, 15, 40, 0.7)',
          backdropFilter: 'blur(16px)',
          borderRadius: 'var(--radius-2xl)',
          border: '1px solid rgba(124, 58, 237, 0.15)',
          boxShadow: '0 8px 40px rgb(0 0 0 / 0.4), inset 0 1px 0 rgba(124, 58, 237, 0.08)',
        }}>
          <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
            <Lock className="w-4 h-4" style={{ color: '#a855f7' }} />
            {isRegister ? 'Register Super Admin' : 'Admin Sign In'}
          </h2>

          {error && (
            <div className="px-4 py-3 text-sm mb-4 rounded-xl animate-fade-in" style={{
              background: 'rgba(220, 38, 38, 0.12)', border: '1px solid rgba(220, 38, 38, 0.25)', color: '#FCA5A5',
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className={labelClass} style={{ color: 'rgba(168, 85, 247, 0.7)' }}>Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                  className="w-full" placeholder="Full name" style={inputStyle} />
              </div>
            )}

            <div>
              <label className={labelClass} style={{ color: 'rgba(168, 85, 247, 0.7)' }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full" placeholder="admin@platform.com" style={inputStyle} />
            </div>

            <div>
              <label className={labelClass} style={{ color: 'rgba(168, 85, 247, 0.7)' }}>Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full pr-10" placeholder="••••••••" minLength={6} style={inputStyle} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none p-0"
                  style={{ color: 'rgba(168, 85, 247, 0.5)' }}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className={labelClass} style={{ color: 'rgba(168, 85, 247, 0.7)' }}>Platform Secret</label>
                <input type="password" value={superSecret} onChange={(e) => setSuperSecret(e.target.value)} required
                  className="w-full" placeholder="Platform secret key" style={inputStyle} />
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 text-sm font-semibold text-white flex items-center justify-center"
              style={{
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 60%, var(--color-gold) 100%)',
                boxShadow: '0 4px 20px rgb(124 58 237 / 0.4)',
                border: 'none',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 30px rgb(124 58 237 / 0.5), 0 0 50px rgb(124 58 237 / 0.15)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 20px rgb(124 58 237 / 0.4)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : isRegister ? (
                <><UserPlus className="w-4 h-4 mr-2" /> Register</>
              ) : (
                <><LogIn className="w-4 h-4 mr-2" /> Sign In</>
              )}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-sm font-medium bg-transparent border-none" style={{ color: '#c084fc' }}>
              {isRegister ? 'Already registered? Sign in' : 'First time? Register'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs mt-6" style={{ color: 'rgba(124, 58, 237, 0.3)' }}>
          Restricted Access — Authorized Personnel Only
        </p>
      </div>
    </div>
  );
}
