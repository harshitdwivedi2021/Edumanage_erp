import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { 
  Users, UserCheck, Shield, Clock, Plus, Phone, 
  Star, ArrowUpRight, QrCode, ClipboardList, MapPin,
  TrendingUp, CheckCircle2, AlertCircle, X, Search,
  Filter, Calendar as CalendarIcon, MoreVertical, Trash2, UserX
} from 'lucide-react';
import { Visitors } from './Visitors';
import { Lead, Visitor } from '../types';
import { leadApi, visitorApi } from '../services/api';
import { GatePassQR } from '../components/GatePassQR';

export function ReceptionistDashboard() {
  const { students, teachers, fetchLeads: fetchLeadsContext, leads: globalLeads, approveLead } = useCMS();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, _setActiveTab] = useState('overview');

  // Sync tab with URL
  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/leads')) {
      _setActiveTab('leads');
      if (location.state?.openModal) {
        setShowLeadModal(true);
        // Clean up state
        window.history.replaceState({}, document.title);
      }
    }
    else if (path.includes('/gate-passes')) _setActiveTab('gatepasses');
    else if (path.includes('/visitors')) _setActiveTab('visitors');
    else _setActiveTab('overview');
  }, [location.pathname, location.state]);

  const setActiveTab = (tab: string) => {
    if (tab === 'overview') navigate('/reception');
    else if (tab === 'gatepasses') navigate('/reception/gate-passes');
    else if (tab === 'visitors') navigate('/reception/visitors');
    else navigate(`/reception/${tab}`);
  };
  
  // Local state for live updates
  const [localLeads, setLocalLeads] = useState<Lead[]>([]);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modals
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showGatePassModal, setShowGatePassModal] = useState(false);
  const [selectedVisitorForPass, setSelectedVisitorForPass] = useState<Visitor | null>(null);
  
  const [newLead, setNewLead] = useState({ 
    name: '', phone: '', email: '', courseOfInterest: '', notes: '', source: 'Direct' 
  });

  const [studentSearch, setStudentSearch] = useState('');
  const [leadSearch, setLeadSearch] = useState('');
  const handleStudentExit = async (student: any) => {
    try {
      // Use a consistent notification approach instead of window.confirm if possible, 
      // but for now let's at least make the logic robust.
      const confirmExit = window.confirm(`Generate exit pass for ${student.name}?`);
      if (!confirmExit) return;

      setLoading(true);
      await visitorApi.create({
        name: student.name,
        purpose: `Student Exit - ${student.id}`,
        meetingWith: { userId: student.id, role: 'student' },
        gatePassStatus: 'Pending',
        studentPickup: { 
          studentId: student.id, 
          relationship: 'Self/Guardian', 
          expectedExitTime: new Date().toISOString() 
        }
      });
      
      setStudentSearch('');
      await loadData();
      alert('Student exit request registered.');
    } catch (err: any) {
      alert(err.message || 'Failed to register student exit');
    } finally {
      setLoading(false);
    }
  };

  const [showManualPassModal, setShowManualPassModal] = useState(false);
  const [newManualPass, setNewManualPass] = useState({
    name: '', purpose: '', relationship: 'Self', phone: ''
  });

  const handleCreateManualPass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await visitorApi.create({
        name: newManualPass.name,
        phone: newManualPass.phone,
        purpose: newManualPass.purpose,
        gatePassStatus: 'Pending',
        studentPickup: { 
          studentId: 'MANUAL-' + Date.now().toString().slice(-4), 
          relationship: newManualPass.relationship, 
          expectedExitTime: new Date().toISOString() 
        }
      });
      
      setShowManualPassModal(false);
      setNewManualPass({ name: '', purpose: '', relationship: 'Self', phone: '' });
      await loadData();
      alert('Manual gate pass request registered.');
    } catch (err: any) {
      alert(err.message || 'Failed to create manual pass');
    }
  };
  
  const handleDeleteLead = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this lead? This action cannot be undone.')) return;
    try {
      const leadId = id;
      if (!leadId) throw new Error('Invalid lead ID');
      await leadApi.delete(leadId);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete lead');
    }
  };

  const handleDeleteVisitor = async (id: string) => {
    if (!window.confirm('Delete this gate pass request/record?')) return;
    try {
      const visitorId = id;
      if (!visitorId) throw new Error('Invalid record ID');
      await visitorApi.delete(visitorId);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete record');
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const [vData, lData] = await Promise.all([
        visitorApi.getAll(today),
        leadApi.getAll()
      ]);
      setVisitors(vData);
      setLocalLeads(lData);
    } catch (err) {
      console.error('Receptionist load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Poll every 30s for live feel
    return () => clearInterval(interval);
  }, []);

  // Dynamic Stats
  const stats = useMemo(() => {
    const activeV = visitors.filter(v => !v.exitTime);
    const pendingGP = visitors.filter(v => v.gatePassStatus === 'Pending' && !v.exitTime);
    const hotLeads = localLeads.filter(l => l.status === 'Very Important' || l.status === 'Admission Requested');
    
    return {
      activeVisitors: activeV.length,
      pendingGatePasses: pendingGP.length,
      hotLeads: hotLeads.length,
      totalToday: visitors.length
    };
  }, [visitors, localLeads]);

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (localLeads.some(l => l.phone === newLead.phone)) {
         throw new Error('A lead with this phone number already exists.');
      }
      await leadApi.create(newLead);
      setShowLeadModal(false);
      setNewLead({ name: '', phone: '', email: '', courseOfInterest: '', notes: '', source: 'Direct' });
      loadData();
      alert('Lead added successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to add lead');
    }
  };

  const updateLeadStatus = async (id: string, status: string) => {
    try {
      await leadApi.updateStatus(id, status);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleIssuePass = async (visitor: Visitor) => {
    try {
      console.log('Issuing gate pass for visitor:', visitor.id);
      const res = await visitorApi.updateGatePassStatus(visitor.id, 'Issued');
      console.log('Gate pass response:', res);
      
      if (!res || !res.id) {
        throw new Error('Server returned invalid visitor data');
      }

      alert('Digital Gate Pass Issued successfully.');
      setSelectedVisitorForPass(res);
      setShowGatePassModal(true);
      await loadData();
    } catch (err: any) {
      console.error('Gate pass error:', err);
      alert(err.message || 'Failed to issue gate pass');
    }
  };

  const getQRData = (v: Visitor | null) => {
    if (!v) return null;
    
    // Safety check for ID
    const visitorId = v.gatePassId || (v.id ? v.id.substring(0, 8) : 'TEMP-' + Math.floor(Math.random() * 1000));
    
    const student = v.meetingWith?.userId ? students?.find(s => s.id === v.meetingWith?.userId) : null;
    const now = new Date();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    return {
      id: visitorId,
      studentName: student?.name || v.name || 'N/A',
      guardianName: v.name || 'N/A', // In student exit, v.name is student name. This needs to be clarified.
      // Usually, the visitor (guardian) registers to pick up.
      class: student?.batch || 'N/A',
      rollNo: student?.displayId || (student?.id ? student.id.substring(0, 6) : (v.id ? v.id.substring(0, 6) : 'N/A')),
      date: now.toLocaleDateString('en-IN'),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      day: dayNames[now.getDay()],
      reason: v.purpose || 'Institute Leaving / Exit'
    };
  };

  return (
    <div className="space-y-6">
      {/* Contextual Header & Stats */}
      {activeTab === 'overview' && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold gradient-text">Reception Panel</h1>
            <div className="text-xs font-medium mt-1" style={{ color: 'var(--text-muted)' }}>
              <Clock className="w-3 h-3 inline mr-1" />
              Last updated: {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => navigate('/reception/leads', { state: { openModal: true } })}
              className="inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl btn-outline border"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
            >
              <Star className="w-4 h-4 mr-2" style={{ color: 'var(--color-gold)' }} />
              New Lead
            </button>
            <button 
              onClick={() => navigate('/visitors')}
              className="btn-gradient inline-flex items-center px-6 py-2 rounded-xl text-sm font-bold shadow-lg"
            >
              <UserCheck className="w-5 h-5 mr-2" /> 
              Guest Registration
            </button>
          </div>
        </div>
      )}

      {/* Overview Stats - Only shown on Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { name: 'Active Visitors', value: stats.activeVisitors, icon: Users, accent: 'stat-card-blue' },
            { name: 'Pending Passes', value: stats.pendingGatePasses, icon: QrCode, accent: 'stat-card-gold' },
            { name: 'Priority Leads', value: stats.hotLeads, icon: TrendingUp, accent: 'stat-card-gold' },
            { name: 'Total Guests Today', value: stats.totalToday, icon: ClipboardList, accent: 'stat-card-blue' },
          ].map((stat, i) => (
            <div key={stat.name} className={`stat-card ${stat.accent} animate-fade-in`} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center icon-gradient" style={{
                  background: stat.accent.includes('blue') 
                    ? 'linear-gradient(135deg, var(--color-navy), var(--color-navy-light))' 
                    : 'linear-gradient(135deg, var(--color-gold), var(--color-gold-light))',
                }}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{stat.name}</p>
              <p className="text-xl font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tab Control REMOVED - using sidebar for direct access */}

      {/* Content Area Rendering */}
      <div className="animate-fade-in">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <div className="card">
                <div className="p-4 border-b flex justify-between items-center" style={{ borderColor: 'var(--border-color)' }}>
                  <h2 className="font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                    <Clock className="w-4 h-4 text-blue-500" /> Recent Activity
                  </h2>
                </div>
                <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                  {visitors.slice(0, 6).map((v) => (
                    <div key={v.id} className="p-4 flex items-center justify-between hover:bg-[var(--bg-surface-hover)] transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-xs ${v.exitTime ? 'bg-slate-400' : 'bg-green-500'}`}>
                          {v.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{v.name}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{v.purpose} • {new Date(v.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                      <span className="badge-pill" style={v.exitTime ? {
                        background: 'var(--bg-surface-hover)', color: 'var(--text-muted)', border: '1px solid var(--border-color)'
                      } : {
                        background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)'
                      }}>
                        {v.exitTime ? 'Checked Out' : 'Active'}
                      </span>
                    </div>
                  ))}
                  {visitors.length === 0 && (
                    <div className="p-8 text-center text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                      No activity recorded today.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>Desk Vitals</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Check-in Efficiency', val: '98.4%', color: '#16a34a' },
                    { label: 'Security Compliance', val: 'Verified', color: '#2563eb' },
                    { label: 'Status', val: 'Operational', color: '#16a34a' },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-center">
                      <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                      <span className="text-xs font-bold" style={{ color: item.color }}>{item.val}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="card p-5 bg-gradient-to-br from-[var(--color-navy)] to-[var(--color-steel)] text-white">
                <QrCode className="w-10 h-10 mb-4 opacity-50" />
                <h3 className="font-bold mb-2">QR Passport</h3>
                <p className="text-xs opacity-80 leading-relaxed mb-4">Launch the credential scanner for digital verification.</p>
                <button className="w-full py-2 bg-white text-[var(--color-navy)] rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors">
                  Open Scanner
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'visitors' && <Visitors />}

        {activeTab === 'gatepasses' && (
          <div className="space-y-6">
            {/* Section Heading & Independent Stats */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl font-bold text-[var(--color-navy)]">Security Control / Gate Passes</h1>
                <p className="text-xs text-[var(--text-muted)] font-medium">Verify exits and entries in real-time</p>
              </div>
              <div className="flex gap-4">
                <div className="text-center px-4 py-2 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="text-xl font-bold text-amber-600">{stats.pendingGatePasses}</div>
                  <div className="text-[10px] uppercase font-black text-amber-500/70 tracking-tighter">In Queue</div>
                </div>
                <div className="text-center px-4 py-2 bg-blue-50 rounded-xl border border-blue-100">
                  <div className="text-xl font-bold text-blue-600">{visitors.filter(v => v.gatePassStatus === 'Issued' && new Date(v.entryTime).toDateString() === new Date().toDateString()).length}</div>
                  <div className="text-[10px] uppercase font-black text-blue-500/70 tracking-tighter">Issued Today</div>
                </div>
              </div>
            </div>

            {/* Student Search for Exit Pass */}
            <div className="card p-6 border-l-4 border-[var(--color-navy)]">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6 mb-6">
                <div className="shrink-0">
                  <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Student Exit Pass</h2>
                  <p className="text-xs text-[var(--text-muted)]">Register a student leaving the premises</p>
                </div>
                
                <div className="flex-1 flex items-center gap-4">
                  <div className="relative flex-1 group">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[var(--bg-body)] flex items-center justify-center border border-[var(--border-color)] pointer-events-none z-10">
                      <Search className="w-4 h-4 text-[var(--color-navy)]" />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Search student by name or ID..."
                      className="w-full h-[48px] pr-6 py-3 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-full text-sm focus:border-[var(--color-gold)] transition-all outline-none shadow-sm"
                      style={{ paddingLeft: '60px' }}
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                    />
                  </div>
                  
                  <button 
                    onClick={() => setShowManualPassModal(true)}
                    className="px-8 py-3 bg-[var(--color-navy)] hover:bg-[var(--color-navy-light)] text-white rounded-full text-xs font-bold transition-all shadow-md flex items-center gap-2 shrink-0 h-[48px]"
                  >
                    <Plus className="w-4 h-4" /> Generate Gatepass
                  </button>
                </div>
              </div>

              {studentSearch && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
                  {students.filter(s => 
                    s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
                    s.id.toLowerCase().includes(studentSearch.toLowerCase())
                  ).slice(0, 3).map(student => (
                    <div key={student.id} className="p-4 rounded-xl border border-[var(--border-color)] hover:border-[var(--color-navy)] transition-all group cursor-pointer" onClick={() => handleStudentExit(student)}>
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-[var(--bg-surface-hover)] flex items-center justify-center font-bold text-[var(--color-navy)]">
                           {student.name.charAt(0)}
                         </div>
                         <div className="flex-1 min-w-0">
                           <p className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>{student.name}</p>
                           <p className="text-[10px] text-[var(--text-muted)]">{student.id.substring(0, 8)}</p>
                         </div>
                         <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--color-navy)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visitors.filter(v => v.gatePassStatus === 'Pending' && !v.exitTime).map(v => (
                <div key={v.id} className="card p-5 border-t-4 border-[var(--color-gold)]">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{v.name}</h3>
                      <p className="text-[10px] uppercase font-bold tracking-wider" style={{ color: 'var(--color-gold)' }}>
                        {v.studentPickup ? 'Student Exit' : 'Clearance Pending'}
                      </p>
                    </div>
                    <AlertCircle className="w-5 h-5 text-[var(--color-gold)]" />
                  </div>
                  <div className="p-3 rounded-xl mb-4 text-xs font-medium" style={{ background: 'var(--bg-surface-hover)', color: 'var(--text-secondary)' }}>
                    {v.purpose}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleIssuePass(v)}
                      className="flex-1 py-2.5 bg-[var(--color-navy)] hover:bg-opacity-90 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <QrCode className="w-4 h-4" /> Issue Gate Pass
                    </button>
                    <button 
                      onClick={() => handleDeleteVisitor(v.id)}
                      className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all border-none bg-transparent"
                      title="Remove Entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {visitors.filter(v => v.gatePassStatus === 'Pending' && !v.exitTime).length === 0 && (
                <div className="col-span-full card p-12 text-center">
                  <Shield className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4 opacity-20" />
                  <p className="text-sm font-bold" style={{ color: 'var(--text-muted)' }}>No pending security clearances.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'leads' && (
          <div className="space-y-6">
            {/* Section Heading & Independent Stats */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl font-bold text-[var(--color-gold)]">Admission Prospecting / Leads</h1>
                <p className="text-xs text-[var(--text-muted)] font-medium">Track and convert potential institute inquiries</p>
              </div>
              <div className="flex gap-4">
                <div className="text-center px-4 py-2 bg-blue-50 rounded-xl border border-blue-100">
                  <div className="text-xl font-bold text-blue-600">{localLeads.length}</div>
                  <div className="text-[10px] uppercase font-black text-blue-500/70 tracking-tighter">Total Pool</div>
                </div>
                <div className="text-center px-4 py-2 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="text-xl font-bold text-amber-600">{stats.hotLeads}</div>
                  <div className="text-[10px] uppercase font-black text-amber-500/70 tracking-tighter">High Interest</div>
                </div>
              </div>
            </div>

            <div className="card overflow-hidden">
            <div className="p-4 border-b flex flex-col lg:flex-row lg:items-center gap-6" style={{ borderColor: 'var(--border-color)' }}>
              <div className="shrink-0">
                <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Lead Management</h2>
                <p className="text-xs text-[var(--text-muted)]">Track and convert admission inquiries</p>
              </div>
              
              <div className="flex-1 flex items-center gap-4">
                <div className="relative flex-1 group">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[var(--bg-body)] flex items-center justify-center border border-[var(--border-color)] pointer-events-none z-10">
                    <Search className="w-4 h-4 text-[var(--color-navy)]" />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Search by name or phone..."
                    className="w-full h-[44px] pr-6 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-full text-xs focus:border-[var(--color-gold)] transition-all outline-none"
                    style={{ paddingLeft: '56px' }}
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                  />
                </div>
                
                <button 
                  onClick={() => setShowLeadModal(true)}
                  className="btn-gradient px-8 py-2 rounded-full text-xs font-bold flex items-center gap-2 h-[44px] shrink-0"
                >
                  <Plus className="w-4 h-4" /> New Lead
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Source</th>
                    <th>Interest</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {localLeads
                    .filter(l => 
                      l.name.toLowerCase().includes(leadSearch.toLowerCase()) || 
                      (l.phone && l.phone.includes(leadSearch))
                    )
                    .map(lead => (
                    <tr key={lead.id}>
                      <td>
                        <div className="font-bold" style={{ color: 'var(--text-primary)' }}>{lead.name}</div>
                        <div className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>{lead.phone}</div>
                      </td>
                      <td>
                        <span className="badge-pill text-[10px] uppercase" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                          {lead.source || 'Direct'}
                        </span>
                      </td>
                      <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{lead.courseOfInterest}</td>
                      <td>
                        <span className="badge-pill uppercase text-[10px]" style={
                          lead.status === 'Very Important' ? { background: 'var(--color-gold-light)', color: 'var(--color-navy)', border: '1px solid var(--color-gold)' } :
                          lead.status === 'Admitted' ? { background: '#dcfce7', color: '#166534', border: '1px solid #86efac' } :
                          { background: 'var(--bg-surface-hover)', color: 'var(--text-muted)', border: '1px solid var(--border-color)' }
                        }>
                          {lead.status}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => updateLeadStatus(lead.id, 'Very Important')} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] transition-colors border-none bg-transparent" style={{ color: 'var(--color-gold)' }} title="Mark Priority">
                            <Star className="w-4 h-4 fill-current" />
                          </button>
                          <button onClick={() => updateLeadStatus(lead.id, 'Admission Requested')} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] transition-colors border-none bg-transparent" style={{ color: 'var(--color-navy)' }} title="Request Admission">
                            <Plus className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteLead(lead.id || (lead as any)._id)} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors border-none bg-transparent " title="Delete Lead">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Add Lead Modal */}
      {showLeadModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-lg overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Star className="w-5 h-5" /> New Prospect
              </h2>
              <button 
                onClick={() => setShowLeadModal(false)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] hover:text-[var(--color-navy)] text-white border-none bg-transparent"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateLead} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Full Name *</label>
                  <input required type="text" value={newLead.name} onChange={e => setNewLead({...newLead, name: e.target.value})} className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} placeholder="e.g. John Doe" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Phone Number *</label>
                  <input required type="tel" value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})} className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} placeholder="e.g. +91 9876543210" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Source</label>
                  <select value={newLead.source} onChange={e => setNewLead({...newLead, source: e.target.value})} className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                    <option value="Direct">Direct Walk-in</option>
                    <option value="Phone">Phone Call</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Referral">Referral</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Course of Interest *</label>
                  <input required type="text" value={newLead.courseOfInterest} onChange={e => setNewLead({...newLead, courseOfInterest: e.target.value})} className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} placeholder="e.g. Full Stack Web" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Notes</label>
                <textarea rows={3} value={newLead.notes} onChange={e => setNewLead({...newLead, notes: e.target.value})} className="w-full px-3 py-2 rounded-xl text-sm resize-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} placeholder="Additional context..." />
              </div>
              
              <div className="pt-4 flex justify-end gap-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button type="button" onClick={() => setShowLeadModal(false)} className="px-4 py-2 text-sm font-medium rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>Cancel</button>
                <button type="submit" className="btn-gradient px-6 py-2 text-sm font-bold rounded-xl">Create Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gate Pass Hub Modal */}
      {showGatePassModal && selectedVisitorForPass && (
        <div className="modal-overlay z-50">
          <div className="w-full max-w-sm flex flex-col items-center">
             <div className="w-full flex justify-end mb-4">
               <button onClick={() => setShowGatePassModal(false)} className="p-2 rounded-lg hover:bg-[var(--bg-surface-hover)] hover:text-[var(--color-navy)] text-white border-none bg-transparent">
                  <X className="w-6 h-6" />
               </button>
             </div>
             {getQRData(selectedVisitorForPass) ? (
               <GatePassQR data={getQRData(selectedVisitorForPass)!} />
             ) : (
               <div className="bg-white p-8 rounded-2xl text-slate-800 font-bold">Failed to generate pass data.</div>
             )}
          </div>
        </div>
      )}
      {/* Manual Gate Pass Modal */}
      {showManualPassModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5" style={{ background: 'linear-gradient(135deg, var(--color-navy), var(--color-steel))' }}>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <QrCode className="w-5 h-5" /> Manual Gate Pass
              </h2>
              <button onClick={() => setShowManualPassModal(false)} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] hover:text-[var(--color-navy)] text-white border-none bg-transparent">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateManualPass} className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Full Name *</label>
                    <input required type="text" value={newManualPass.name} onChange={e => setNewManualPass({...newManualPass, name: e.target.value})} className="w-full px-4 py-3 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} placeholder="e.g. Rahul Verma" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Phone Number *</label>
                    <input required type="tel" value={newManualPass.phone} onChange={e => setNewManualPass({...newManualPass, phone: e.target.value})} className="w-full px-4 py-3 rounded-xl text-sm" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} placeholder="e.g. 98765 43210" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Visitor Type</label>
                    <select value={newManualPass.relationship} onChange={e => setNewManualPass({...newManualPass, relationship: e.target.value})} className="w-full px-4 py-3 rounded-xl text-sm appearance-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                      <option value="Self">Self (Student)</option>
                      <option value="Parent">Parent</option>
                      <option value="Guardian">Guardian</option>
                      <option value="Relative">Relative</option>
                      <option value="Vendor">Vendor / Delivery</option>
                      <option value="Guest">Guest / Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Gate Pass ID</label>
                    <input readOnly disabled value={`GP-${Date.now().toString().slice(-6)}`} className="w-full px-4 py-3 rounded-xl text-sm bg-slate-100 opacity-60 font-mono" />
                  </div>
                </div>
  
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Purpose of Visit / Exit Reason *</label>
                  <textarea required rows={3} value={newManualPass.purpose} onChange={e => setNewManualPass({...newManualPass, purpose: e.target.value})} className="w-full px-4 py-3 rounded-xl text-sm resize-none" style={{ background: 'var(--bg-body)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} placeholder="Please provide specific details for security records..." />
                </div>
              </div>
              
              <div className="pt-6 flex justify-end gap-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button type="button" onClick={() => setShowManualPassModal(false)} className="px-6 py-2.5 text-sm font-bold rounded-xl" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>Discard</button>
                <button type="submit" className="btn-gradient px-8 py-2.5 text-sm font-bold rounded-xl shadow-lg shadow-blue-500/10">Generate Pass Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
