import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, GraduationCap, CalendarDays, IndianRupee,
  ClipboardCheck, Menu, X, BookOpen, CreditCard, BarChart3, MessageCircle,
  LogOut, Sparkles, Zap, Building2, UserCheck, Shield, MessageSquare,
  Sun, Moon, Bell, Settings as SettingsIcon, UserPlus, Star, QrCode
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useCMS } from '../context/CMSContext';

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
}

const instituteNavItems: NavItem[] = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Students', path: '/students', icon: Users, roles: ['admin', 'teacher'] },
  { name: 'Teachers', path: '/teachers', icon: GraduationCap, roles: ['admin'] },
  { name: 'Courses', path: '/courses', icon: BookOpen, roles: ['admin', 'teacher', 'student'] },
  { name: 'Batches', path: '/batches', icon: CalendarDays, roles: ['admin', 'teacher'] },
  { name: 'Fees', path: '/fees', icon: IndianRupee, roles: ['admin', 'student', 'parent'] },
  { name: 'Salaries', path: '/salaries', icon: IndianRupee, roles: ['admin', 'teacher'] },
  { name: 'Payments', path: '/payments', icon: CreditCard, roles: ['admin'] },
  { name: 'Attendance', path: '/attendance', icon: ClipboardCheck, roles: ['admin', 'teacher'] },
  { name: 'Exams & Results', path: '/exams', icon: ClipboardCheck, roles: ['admin', 'teacher', 'student'] },
  { name: 'Communication', path: '/communication', icon: MessageSquare, roles: ['admin', 'teacher'] },
  { name: 'Study Materials', path: '/study-materials', icon: BookOpen, roles: ['admin', 'teacher', 'student'] },
  { name: 'Visitors', path: '/visitors', icon: UserCheck, roles: ['admin', 'receptionist'] },
  { name: 'Reports', path: '/reports', icon: BarChart3, roles: ['admin'] },
  { name: 'AI Features', path: '/ai-features', icon: Sparkles, roles: ['admin', 'teacher', 'student'] },
  { name: 'Doubt Solver', path: '/chatbot', icon: MessageCircle, roles: ['student'] },
  { name: 'Automation', path: '/automation', icon: Zap, roles: ['admin'] },
  { name: 'Account Creation', path: '/account-creation', icon: UserPlus, roles: ['admin'] },
  { name: 'Gate Passes', path: '/reception/gate-passes', icon: QrCode, roles: ['receptionist'] },
  { name: 'Leads', path: '/reception/leads', icon: Star, roles: ['receptionist'] },
  { name: 'Settings', path: '/settings', icon: SettingsIcon, roles: ['admin'] },
];

const superAdminNavItems: NavItem[] = [
  { name: 'Platform Dashboard', path: '/superadmin', icon: Shield },
  { name: 'Settings', path: '/settings', icon: SettingsIcon },
];

interface LayoutProps {
  user: { id: string; name: string; email: string; role: string; instituteId?: string; instituteName?: string };
  onLogout: () => void;
}

// Dark mode hook
function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return { isDark, toggle: () => setIsDark(prev => !prev) };
}

export function Layout({ user, onLogout }: LayoutProps) {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { isDark, toggle: toggleDarkMode } = useDarkMode();
  
  const { notifications, markNotificationAsRead } = useCMS();
  const unreadCount = notifications ? notifications.filter(n => !n.read).length : 0;

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const isSuperAdmin = user.role === 'superadmin';

  const navItems = isSuperAdmin
    ? superAdminNavItems
    : instituteNavItems
        .filter(item => !item.roles || item.roles.includes(user.role))
        .map(item => item.name === 'Dashboard' && user.role === 'receptionist' ? { ...item, path: '/reception' } : item);

  const roleDisplay: Record<string, string> = {
    superadmin: 'Platform Admin',
    admin: 'Admin',
    teacher: 'Teacher / Trainer',
    student: 'Student',
    parent: 'Parent',
    receptionist: 'Receptionist',
  };

  return (
    <div className="flex h-screen font-sans" style={{ background: 'var(--bg-body)' }}>
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: 'var(--modal-overlay)', backdropFilter: 'blur(4px)' }}
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 w-[260px] flex flex-col z-30 transition-transform duration-300",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )} style={{
        background: isDark 
          ? 'linear-gradient(180deg, #0c1424 0%, #0a0f1c 100%)'
          : 'linear-gradient(180deg, var(--color-navy) 0%, #142038 100%)',
        borderRadius: '0 24px 24px 0',
        boxShadow: '4px 0 24px rgb(27 42 74 / 0.18)',
      }}>
        {/* Logo header */}
        <div className="h-16 flex items-center justify-between px-5" style={{
          borderBottom: '1px solid rgba(107, 142, 174, 0.15)',
        }}>
          <div className="flex items-center">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mr-3" style={{
              background: 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold-light) 100%)',
              boxShadow: '0 3px 10px rgb(240 168 48 / 0.3)',
            }}>
              {isSuperAdmin ? (
                <Shield className="w-5 h-5 text-white" />
              ) : (
                <GraduationCap className="w-5 h-5 text-white" />
              )}
            </div>
            <span className="text-[15px] font-bold text-white tracking-wide">
              {isSuperAdmin ? 'EduManage Admin' : 'EduManage'}
            </span>
          </div>
          <button onClick={toggleSidebar} className="lg:hidden text-white/60 hover:text-white bg-transparent border-none p-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Institute name */}
        {!isSuperAdmin && user.instituteName && (
          <div className="mx-4 mt-3 px-3 py-2 rounded-xl" style={{
            background: 'rgba(107, 142, 174, 0.12)',
          }}>
            <div className="flex items-center text-xs" style={{ color: 'var(--color-steel-light)' }}>
              <Building2 className="w-3.5 h-3.5 mr-2 flex-shrink-0" />
              <span className="truncate font-medium">{user.instituteName}</span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 mt-1">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.name}>
                <NavLink
                  to={item.path}
                  end={item.name === 'Dashboard'}
                  onClick={() => setIsSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "nav-btn",
                      isActive && "active"
                    )
                  }
                >
                  <item.icon className="w-[18px] h-[18px] mr-3 flex-shrink-0" />
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        
        {/* User section — NO dark mode toggle here */}
        <div className="p-4" style={{ borderTop: '1px solid rgba(107, 142, 174, 0.15)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-9 h-9 flex items-center justify-center font-bold rounded-full text-sm" style={{
                background: 'linear-gradient(135deg, var(--color-steel) 0%, var(--color-gold) 100%)',
                color: 'white',
                boxShadow: '0 2px 8px rgb(240 168 48 / 0.25)',
              }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="ml-3">
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="text-[11px] font-medium" style={{ color: 'var(--color-steel-light)' }}>
                  {roleDisplay[user.role] || user.role}
                </p>
              </div>
            </div>
            <button onClick={onLogout} className="text-white/40 hover:text-red-400 bg-transparent border-none p-1.5 rounded-lg hover:bg-white/5" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar — SINGLE dark mode toggle here */}
        <header className="h-14 flex items-center justify-between px-4 sm:px-6 shrink-0" style={{
          background: 'var(--bg-surface)',
          borderBottom: `1px solid var(--border-color)`,
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div className="flex items-center">
            <button onClick={toggleSidebar} className="lg:hidden mr-4 p-1.5 rounded-xl hover:bg-[var(--bg-surface-hover)] border-none" style={{ color: 'var(--text-primary)' }}>
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center lg:hidden">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center mr-2" style={{
                background: 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold-light) 100%)',
              }}>
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {isSuperAdmin ? 'EduManage Admin' : 'EduManage'}
              </span>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-3 relative">
            
            {/* Notifications Toggle */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-xl border-none transition-all duration-200 relative"
                style={{
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-surface-hover)',
                }}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 border-2" style={{ borderColor: 'var(--bg-surface-hover)' }}></span>
                )}
              </button>
              
              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute top-full right-0 mt-2 w-80 rounded-2xl shadow-xl border overflow-hidden z-50 flex flex-col" style={{
                  background: 'var(--bg-surface)',
                  borderColor: 'var(--border-color)',
                  maxHeight: '400px' // Ensure it doesn't extend beyond screen
                }}>
                  <div className="p-4 border-b flex justify-between items-center bg-[var(--bg-body)]" style={{ borderColor: 'var(--border-color)' }}>
                    <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Notifications</h3>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-secondary)' }}>
                      {unreadCount} New
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {(notifications || []).length > 0 ? notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        className={`p-4 border-b last:border-0 hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer ${!notif.read ? 'bg-[var(--bg-body)]' : ''}`}
                        style={{ borderColor: 'var(--border-color)' }}
                        onClick={() => {
                          if (!notif.read) markNotificationAsRead(notif.id);
                        }}
                      >
                         <div className="flex gap-3">
                           <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center bg-blue-500/10 text-blue-500">
                             <Bell className="w-4 h-4" />
                           </div>
                           <div>
                             <p className="text-sm" style={{ color: 'var(--text-primary)', fontWeight: !notif.read ? '600' : '400' }}>{notif.message}</p>
                             <span className="text-[10px] mt-1 block" style={{ color: 'var(--text-muted)' }}>{new Date(notif.createdAt).toLocaleString()}</span>
                           </div>
                         </div>
                      </div>
                    )) : (
                      <div className="p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                        No new notifications.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border-none transition-all duration-200"
              style={{
                color: 'var(--text-secondary)',
                background: 'var(--bg-surface-hover)',
              }}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-full mx-auto w-full">
            <Outlet />
          </div>
        </div>
      </main>

      {/* WhatsApp floating button REMOVED (#22) */}
    </div>
  );
}
