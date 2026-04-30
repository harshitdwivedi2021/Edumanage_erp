import React, { useState } from 'react';
import { authApi } from '../services/api';
import { LogIn, GraduationCap, Building2, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import loginIllustration from '../assets/login-illustration.png';

interface LoginProps {
  onLogin: (user: { id: string; name: string; email: string; role: string; instituteId?: string; instituteName?: string, mustChangePassword?: boolean }) => void;
}

type Step = 'institute-code' | 'credentials';

export function Login({ onLogin }: LoginProps) {
  const [step, setStep] = useState<Step>('institute-code');

  const [instituteCode, setInstituteCode] = useState('');
  const [instituteName, setInstituteName] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerifyInstitute = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await authApi.verifyInstitute(instituteCode);
      setInstituteName(result.instituteName);
      setStep('credentials');
    } catch (err: any) {
      setError(err.message || 'Invalid institute code.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await authApi.login(email, password, instituteCode);
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      if (rememberMe) localStorage.setItem('rememberMe', 'true');
      
      if ((result.user as any).mustChangePassword) {
         window.location.href = '/reset-password';
         return;
      }
      
      onLogin(result.user);
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    setStep('institute-code');
    setError('');
    setInstituteName('');
  };

  const labelClass = "block text-xs font-semibold mb-1.5 uppercase tracking-wider";

  return (
    <div className="min-h-screen flex" style={{
      background: 'linear-gradient(135deg, #0f1a2e 0%, var(--color-navy) 40%, #1e3a5f 70%, #0f1a2e 100%)',
    }}>
      {/* Left Panel - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at 30% 50%, rgba(107, 142, 174, 0.15) 0%, transparent 70%)',
        }} />
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full" style={{
          background: 'radial-gradient(circle, rgba(240, 168, 48, 0.08) 0%, transparent 70%)',
          filter: 'blur(20px)',
        }} />
        <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full" style={{
          background: 'radial-gradient(circle, rgba(107, 142, 174, 0.1) 0%, transparent 70%)',
          filter: 'blur(30px)',
        }} />

        <div className="relative z-10 text-center max-w-lg">
          <img 
            src={loginIllustration} 
            alt="Education illustration" 
            className="w-full max-w-sm mx-auto mb-8 animate-fade-in"
            style={{ 
              filter: 'drop-shadow(0 20px 40px rgba(0, 0, 0, 0.3))',
              borderRadius: 'var(--radius-2xl)',
            }} 
          />
          <h2 className="text-3xl font-bold text-white mb-3 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Empowering Education,
            <br />
            <span style={{ 
              background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-light))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>One Click at a Time</span>
          </h2>
          <p className="text-sm animate-fade-in" style={{ color: 'var(--color-steel-light)', animationDelay: '0.2s' }}>
            Manage students, teachers, classes, fees, and more — all from one powerful, beautiful dashboard.
          </p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md animate-scale-in">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center mb-4 rounded-2xl" style={{
              width: '72px', height: '72px',
              background: 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold-light) 100%)',
              boxShadow: '0 8px 30px rgb(240 168 48 / 0.3)',
            }}>
              <GraduationCap className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">EduManage</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-steel-light)' }}>Coaching Management System</p>
          </div>

          {/* Card */}
          <div className="p-7" style={{
            background: 'rgba(26, 35, 50, 0.7)',
            backdropFilter: 'blur(16px)',
            borderRadius: 'var(--radius-2xl)',
            border: '1px solid rgba(107, 142, 174, 0.12)',
            boxShadow: '0 8px 40px rgb(0 0 0 / 0.25), inset 0 1px 0 rgba(255,255,255,0.04)',
          }}>
            {/* Step 1: Institute Code */}
            {step === 'institute-code' && (
              <>
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center mr-3" style={{
                    background: 'rgba(107, 142, 174, 0.15)',
                  }}>
                    <Building2 className="w-4 h-4" style={{ color: 'var(--color-steel-light)' }} />
                  </div>
                  <h2 className="text-lg font-bold text-white">Enter Institute Code</h2>
                </div>
                <p className="text-sm mb-5" style={{ color: 'var(--color-steel-light)' }}>Enter your institute's unique code to sign in.</p>

                {error && (
                  <div className="px-4 py-3 text-sm mb-4 rounded-xl animate-fade-in" style={{
                    background: 'rgba(220, 38, 38, 0.12)', border: '1px solid rgba(220, 38, 38, 0.25)', color: '#FCA5A5',
                  }}>
                    {error}
                  </div>
                )}

                <form onSubmit={handleVerifyInstitute} className="space-y-5">
                  <div>
                    <label className={labelClass} style={{ color: 'var(--color-steel-light)' }}>Institute Code</label>
                    <input
                      type="text"
                      value={instituteCode}
                      onChange={(e) => setInstituteCode(e.target.value.toUpperCase())}
                      required
                      className="w-full tracking-widest font-mono"
                      placeholder="e.g. INST001"
                      style={{ 
                        borderRadius: 'var(--radius-lg)',
                        padding: '0.75rem 1rem',
                        border: '1.5px solid rgba(107, 142, 174, 0.2)',
                        fontSize: '1.1rem',
                        background: 'rgba(51, 65, 85, 0.4)',
                        color: 'white',
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 text-sm font-semibold flex items-center justify-center text-white"
                    style={{
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, var(--color-steel) 0%, var(--color-gold) 100%)',
                      boxShadow: '0 4px 20px rgb(240 168 48 / 0.25)',
                      border: 'none',
                      transition: 'all 0.3s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 6px 30px rgb(240 168 48 / 0.4)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 20px rgb(240 168 48 / 0.25)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    ) : (
                      <>Continue</>
                    )}
                  </button>
                </form>
              </>
            )}

            {/* Step 2: Credentials (Login only — no registration) */}
            {step === 'credentials' && (
              <>
                <div className="flex items-center mb-3">
                  <button onClick={goBack} className="mr-2 bg-transparent border-none p-1.5 rounded-lg hover:bg-white/5" style={{ color: 'var(--color-steel-light)' }}>
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h2 className="text-lg font-bold text-white">Sign In</h2>
                </div>
                <div className="px-3.5 py-2.5 text-sm mb-5 rounded-xl flex items-center" style={{
                  background: 'rgba(107, 142, 174, 0.1)', border: '1px solid rgba(107, 142, 174, 0.15)', color: 'var(--color-steel-light)',
                }}>
                  <Building2 className="w-4 h-4 mr-2 flex-shrink-0" style={{ color: 'var(--color-gold)' }} />
                  <span><strong className="text-white">{instituteName}</strong> ({instituteCode})</span>
                </div>

                {error && (
                  <div className="px-4 py-3 text-sm mb-4 rounded-xl animate-fade-in" style={{
                    background: 'rgba(220, 38, 38, 0.12)', border: '1px solid rgba(220, 38, 38, 0.25)', color: '#FCA5A5',
                  }}>
                    {error}
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className={labelClass} style={{ color: 'var(--color-steel-light)' }}>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full" placeholder="you@example.com"
                      style={{ background: 'rgba(51, 65, 85, 0.4)', borderColor: 'rgba(107, 142, 174, 0.2)', color: 'white' }} />
                  </div>

                  <div>
                    <label className={labelClass} style={{ color: 'var(--color-steel-light)' }}>Password</label>
                    <div className="relative">
                      <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full pr-10" placeholder="••••••••" minLength={6}
                        style={{ background: 'rgba(51, 65, 85, 0.4)', borderColor: 'rgba(107, 142, 174, 0.2)', color: 'white' }} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} 
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none p-0"
                        style={{ color: 'var(--color-steel-light)' }}>
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{ width: '16px', height: '16px', borderColor: 'rgba(107, 142, 174, 0.3)' }}
                    />
                    <label htmlFor="rememberMe" className="text-sm cursor-pointer" style={{ color: 'var(--color-steel-light)' }}>
                      Remember me
                    </label>
                  </div>

                  <button type="submit" disabled={loading}
                    className="w-full py-3.5 text-sm font-semibold flex items-center justify-center"
                    style={{
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, var(--color-steel) 0%, var(--color-gold) 100%)',
                      color: 'white',
                      boxShadow: '0 4px 20px rgb(240 168 48 / 0.25)',
                      border: 'none',
                      transition: 'all 0.3s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 6px 30px rgb(240 168 48 / 0.4)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 20px rgb(240 168 48 / 0.25)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    ) : (
                      <><LogIn className="w-4 h-4 mr-2" /> Sign In</>
                    )}
                  </button>
                </form>

                <p className="text-center text-xs mt-5" style={{ color: 'rgba(107, 142, 174, 0.5)' }}>
                  Credentials are provided by your institute admin.
                </p>
              </>
            )}
          </div>

          {/* Footer */}
          <p className="text-center text-xs mt-6" style={{ color: 'rgba(143, 175, 202, 0.5)' }}>
            © {new Date().getFullYear()} EduManage. Built for modern coaching institutes.
          </p>
        </div>
      </div>
    </div>
  );
}
