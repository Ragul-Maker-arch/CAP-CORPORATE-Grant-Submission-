import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Submission, SubmissionStatus, ReviewLog } from './types';
import { INITIAL_USERS, INITIAL_SUBMISSIONS } from './initialData';

// Component imports
import LandingPage from './components/LandingPage';
import AuthScreen from './components/AuthScreen';
import SubmissionForm from './components/SubmissionForm';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import CorporateSpecs from './components/CorporateSpecs';
import SupabaseModal from './components/SupabaseModal';

// Icons for simulation bar
import { Play, Eye, ShieldAlert, RotateCcw, ArrowRight, UserCheck, Settings, Cpu, Database } from 'lucide-react';

export default function App() {
  // 1. STATE INITIALIZATION
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('cap_portal_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [submissions, setSubmissions] = useState<Submission[]>(INITIAL_SUBMISSIONS);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cap_portal_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [view, setView] = useState<'landing' | 'auth' | 'dashboard' | 'new_submission'>(() => {
    const savedUser = localStorage.getItem('cap_portal_current_user');
    return savedUser ? 'dashboard' : 'landing';
  });

  const [showSpecs, setShowSpecs] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<{
    enabled: boolean;
    connected: boolean;
    tables_exist: boolean;
    error_message: string | null;
    url: string | null;
    schema: string;
  } | null>(null);
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);

  // 2. SIMULATION VIEW STATE (Enables instant switching for demo reviews)
  const [simulatedRole, setSimulatedRole] = useState<'applicant' | 'admin'>('applicant');

  // Sync simulated role whenever user logs in
  useEffect(() => {
    if (currentUser) {
      setSimulatedRole(currentUser.role);
    }
  }, [currentUser]);

  // Fetch all submissions from the backend API
  const fetchSubmissions = () => {
    fetch('/api/submissions')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load submissions from server');
        return res.json();
      })
      .then((data) => {
        setSubmissions(data.submissions);
      })
      .catch((err) => console.error('Error fetching submissions:', err));
  };

  const fetchSupabaseStatus = () => {
    fetch('/api/supabase/status')
      .then((res) => res.json())
      .then((data) => {
        setSupabaseStatus(data);
      })
      .catch((err) => console.error('Error fetching Supabase status:', err));
  };

  // Sync local data and fetch server records on mount or state change
  useEffect(() => {
    fetchSubmissions();
    fetchSupabaseStatus();
  }, []);

  // Sync current logged-in user to localStorage for session persistence
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cap_portal_current_user', JSON.stringify(currentUser));
      fetchSubmissions(); // Refresh submissions list when a session begins
    } else {
      localStorage.removeItem('cap_portal_current_user');
    }
  }, [currentUser]);

  // 4. ACTION HANDLERS
  const handleRegisterUser = (name: string, email: string, department: string, role: 'applicant' | 'admin'): User => {
    const tempUser: User = {
      id: `user_${Date.now()}`,
      name,
      email,
      department,
      role,
      createdAt: new Date().toISOString()
    };

    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, department, role }),
    })
      .then((res) => {
        if (!res.ok) return res.json().then(data => { throw new Error(data.error || 'Registration failed') });
        return res.json();
      })
      .then((data) => {
        setUsers(prev => {
          const updated = [...prev.filter(u => u.email.toLowerCase() !== email.toLowerCase()), data.user];
          localStorage.setItem('cap_portal_users', JSON.stringify(updated));
          return updated;
        });
        setCurrentUser(data.user);
        setView('dashboard');
      })
      .catch((err) => {
        alert(`Registration Error: ${err.message}`);
      });

    return tempUser;
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleNewSubmission = (formData: {
    projectName: string;
    objective: string;
    geminiModel: string;
    estimatedVolume: string;
    targetAudience: string;
    confidentialityLevel: 'low' | 'medium' | 'high';
  }) => {
    if (!currentUser) return;

    fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.id,
        userName: currentUser.name,
        userDepartment: currentUser.department,
        projectName: formData.projectName,
        objective: formData.objective,
        geminiModel: formData.geminiModel,
        estimatedVolume: formData.estimatedVolume,
        targetAudience: formData.targetAudience,
        confidentialityLevel: formData.confidentialityLevel,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to create proposal');
        return res.json();
      })
      .then(() => {
        fetchSubmissions();
        setView('dashboard');
      })
      .catch((err) => {
        alert(`Submission Error: ${err.message}`);
      });
  };

  const handleResubmitProposal = (submissionId: string, updatedObjective: string) => {
    fetch(`/api/submissions/${submissionId}/resubmit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        objective: updatedObjective,
        userName: currentUser?.name || 'Applicant',
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to resubmit proposal');
        return res.json();
      })
      .then(() => {
        fetchSubmissions();
      })
      .catch((err) => {
        alert(`Resubmit Error: ${err.message}`);
      });
  };

  const handleUpdateSubmissionStatus = (submissionId: string, newStatus: SubmissionStatus, comment: string) => {
    fetch(`/api/submissions/${submissionId}/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: newStatus,
        comment: comment,
        reviewerName: currentUser?.name || 'Sarah Jenkins (Governance)',
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to post audit verdict');
        return res.json();
      })
      .then(() => {
        fetchSubmissions();
      })
      .catch((err) => {
        alert(`Audit Error: ${err.message}`);
      });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('landing');
  };

  const resetDemoState = () => {
    if (window.confirm('Are you sure you want to reset all data back to the default corporate presets? This clears newly registered users/submissions on the server.')) {
      fetch('/api/admin/reset', {
        method: 'POST',
      })
        .then((res) => {
          if (!res.ok) throw new Error('Failed to reset presets on server');
          return res.json();
        })
        .then(() => {
          localStorage.removeItem('cap_portal_users');
          localStorage.removeItem('cap_portal_current_user');
          setUsers(INITIAL_USERS);
          setCurrentUser(null);
          setView('landing');
          fetchSubmissions();
        })
        .catch((err) => {
          alert(`Reset Error: ${err.message}`);
        });
    }
  };

  return (
    <div id="application-root" className="min-h-screen bg-[#0a0c10] text-slate-100 flex flex-col font-sans select-none relative">
      
      {/* 5. MULTI-SIDED DEMO SIMULATION HEADER PANEL */}
      {currentUser && (
        <div id="demo-simulation-banner" className="bg-[#0d1117] border-b border-white/5 px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs z-30 shadow-lg relative">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-slate-400">
              DEMO SIMULATOR // Logged in as: <span className="text-white font-semibold">{currentUser.name}</span> ({currentUser.role === 'admin' ? 'BOARD ADMIN' : 'APPLICANT'})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-slate-500 font-mono hidden md:inline">TEST ENVIRONMENT CONTROLS:</span>
            
            <div className="flex bg-[#0a0c10] p-1 rounded-lg border border-white/5">
              <button
                id="sim-switch-applicant"
                onClick={() => setSimulatedRole('applicant')}
                className={`px-3 py-1 rounded-md font-sans text-xs font-semibold cursor-pointer transition-all ${
                  simulatedRole === 'applicant'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Applicant View
              </button>
              <button
                id="sim-switch-admin"
                onClick={() => setSimulatedRole('admin')}
                className={`px-3 py-1 rounded-md font-sans text-xs font-semibold cursor-pointer transition-all ${
                  simulatedRole === 'admin'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Governance Admin
              </button>
            </div>

            <button
              id="supabase-status-btn"
              onClick={() => {
                fetchSupabaseStatus();
                setShowSupabaseModal(true);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 border rounded-lg transition-all font-mono text-[10px] cursor-pointer ${
                supabaseStatus?.enabled && supabaseStatus?.connected && supabaseStatus?.tables_exist
                  ? 'bg-emerald-950/30 text-emerald-400 border-emerald-500/20 hover:bg-emerald-950/50'
                  : supabaseStatus?.enabled && supabaseStatus?.connected && !supabaseStatus?.tables_exist
                  ? 'bg-amber-950/30 text-amber-400 border-amber-500/20 hover:bg-amber-950/50'
                  : 'bg-[#0a0c10] text-slate-400 border-white/5 hover:bg-[#0d1117] hover:text-slate-200'
              }`}
              title="Supabase Database Status & Schema"
            >
              <Database className="h-3 w-3" />
              {supabaseStatus?.enabled && supabaseStatus?.connected && supabaseStatus?.tables_exist ? (
                <span>Supabase: <span className="text-emerald-300 font-bold">Active</span></span>
              ) : supabaseStatus?.enabled && supabaseStatus?.connected && !supabaseStatus?.tables_exist ? (
                <span className="animate-pulse">Supabase: <span className="text-amber-300 font-bold">No Tables</span></span>
              ) : (
                <span>Connect Supabase</span>
              )}
            </button>

            <button
              id="sim-reset-data"
              onClick={resetDemoState}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#0a0c10] hover:bg-[#0d1117] border border-white/5 hover:border-white/10 rounded-lg text-slate-400 hover:text-slate-200 transition-all font-mono text-[10px] cursor-pointer"
              title="Reset Database to Presets"
            >
              <RotateCcw className="h-3 w-3" />
              Reset presets
            </button>
          </div>
        </div>
      )}

      {/* 6. MAIN CONTENT ROUTING & VIEWS */}
      <div id="view-layer" className="flex-1">
        {view === 'landing' && (
          <LandingPage 
            onGetStarted={() => setView('auth')} 
            onOpenSpecs={() => setShowSpecs(true)} 
          />
        )}

        {view === 'auth' && (
          <AuthScreen 
            onAuthSuccess={handleAuthSuccess}
            onBackToLanding={() => setView('landing')}
            users={users}
            onRegisterUser={handleRegisterUser}
          />
        )}

        {view === 'dashboard' && currentUser && (
          simulatedRole === 'admin' ? (
            <AdminDashboard 
              currentUser={currentUser}
              submissions={submissions}
              onUpdateSubmissionStatus={handleUpdateSubmissionStatus}
              onLogout={handleLogout}
              onToggleSimMode={() => setSimulatedRole(simulatedRole === 'admin' ? 'applicant' : 'admin')}
            />
          ) : (
            <Dashboard 
              currentUser={currentUser}
              submissions={submissions}
              onStartNewSubmission={() => setView('new_submission')}
              onResubmitProposal={handleResubmitProposal}
              onLogout={handleLogout}
              onToggleSimMode={() => setSimulatedRole(simulatedRole === 'admin' ? 'applicant' : 'admin')}
            />
          )
        )}

        {view === 'new_submission' && currentUser && (
          <SubmissionForm 
            currentUser={currentUser}
            onSubmit={handleNewSubmission}
            onCancel={() => setView('dashboard')}
          />
        )}
      </div>

      {/* 7. SUPPLEMENTARY COMPLIANCE MODAL */}
      <AnimatePresence>
        {showSpecs && (
          <CorporateSpecs onClose={() => setShowSpecs(false)} />
        )}
        {showSupabaseModal && (
          <SupabaseModal 
            onClose={() => setShowSupabaseModal(false)}
            status={supabaseStatus}
            onRefresh={fetchSupabaseStatus}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
