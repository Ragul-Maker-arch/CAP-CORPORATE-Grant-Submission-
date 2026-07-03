import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User } from '../types';
import { Cpu, Mail, Lock, User as UserIcon, Building2, Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: (user: User) => void;
  onBackToLanding: () => void;
  users: User[];
  onRegisterUser: (name: string, email: string, department: string, role: 'applicant' | 'admin') => User;
}

export default function AuthScreen({ onAuthSuccess, onBackToLanding, users, onRegisterUser }: AuthScreenProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Applied AI Research');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const departments = [
    'Applied AI Research',
    'Customer Experience Operations',
    'Corporate Finance & Treasury',
    'Human Resources',
    'Supply Chain & Logistics',
    'Product Engineering'
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim() }),
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((data) => {
            throw new Error(data.error || 'Login failed.');
          });
        }
        return res.json();
      })
      .then((data) => {
        onAuthSuccess(data.user);
      })
      .catch((err) => {
        setError(err.message || 'Invalid email address. Please register a new account or use one of the Quick Access demo profiles below.');
      });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    // Check if email already registered
    const exists = users.some(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      setError('Email address is already registered. Please login instead.');
      return;
    }

    // Register user through parent handler to persist in storage
    const newUser = onRegisterUser(name, email, department, 'applicant');
    onAuthSuccess(newUser);
  };

  const loginDemoUser = (demoEmail: string) => {
    const found = users.find(u => u.email === demoEmail);
    if (found) {
      onAuthSuccess(found);
    }
  };

  return (
    <div id="auth-container" className="min-h-screen bg-[#0a0c10] text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Back button */}
      <div className="absolute top-6 left-6 z-10">
        <button
          id="btn-back-to-landing"
          onClick={onBackToLanding}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors cursor-pointer group font-sans font-medium"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to home
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center shadow-lg">
            <Cpu className="h-7 w-7 text-white" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-display font-extrabold text-white tracking-tight">
          CAP Corporate AI Portal
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400 font-sans font-light">
          {activeTab === 'login' ? 'Sign in to manage your submissions' : 'Create an internal submission account'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-[#0d1117] border border-white/5 rounded-2xl shadow-xl overflow-hidden">
          
          {/* Custom Tabs */}
          <div className="flex border-b border-white/5">
            <button
              id="tab-login"
              onClick={() => { setActiveTab('login'); setError(''); }}
              className={`flex-1 py-4 text-center font-sans font-medium text-sm transition-colors cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-[#0d1117] text-indigo-400 border-b-2 border-indigo-500'
                  : 'bg-[#0a0c10]/40 text-slate-400 hover:text-slate-200 hover:bg-[#0d1117]/30'
              }`}
            >
              Sign In
            </button>
            <button
              id="tab-register"
              onClick={() => { setActiveTab('register'); setError(''); }}
              className={`flex-1 py-4 text-center font-sans font-medium text-sm transition-colors cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-[#0d1117] text-indigo-400 border-b-2 border-indigo-500'
                  : 'bg-[#0a0c10]/40 text-slate-400 hover:text-slate-200 hover:bg-[#0d1117]/30'
              }`}
            >
              Register Account
            </button>
          </div>

          <div className="p-8">
            {error && (
              <div id="auth-error-alert" className="mb-6 p-4 rounded-xl bg-rose-950/50 border border-rose-900/40 text-rose-300 text-xs font-sans flex items-start gap-3">
                <div className="h-1.5 w-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {activeTab === 'login' ? (
              /* LOGIN FORM */
              <form id="form-login" onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-mono text-slate-400 mb-1.5">
                    CORPORATE EMAIL
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Mail className="h-4.5 w-4.5" />
                    </div>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. yourname@company.com"
                      className="block w-full pl-10 pr-4 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-mono text-slate-400 mb-1.5">
                    PASSWORD
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Lock className="h-4.5 w-4.5" />
                    </div>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full pl-10 pr-10 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors"
                    />
                    <button
                      id="btn-toggle-login-password"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  id="btn-submit-login"
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-medium py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-6"
                >
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              /* REGISTER FORM */
              <form id="form-register" onSubmit={handleRegister} className="space-y-5">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-mono text-slate-400 mb-1.5">
                    FULL NAME
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <UserIcon className="h-4.5 w-4.5" />
                    </div>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="block w-full pl-10 pr-4 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-mono text-slate-400 mb-1.5">
                    CORPORATE EMAIL
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Mail className="h-4.5 w-4.5" />
                    </div>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. john.doe@cap.ai"
                      className="block w-full pl-10 pr-4 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-dept" className="block text-xs font-mono text-slate-400 mb-1.5">
                    BUSINESS DEPARTMENT
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Building2 className="h-4.5 w-4.5" />
                    </div>
                    <select
                      id="reg-dept"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="block w-full pl-10 pr-4 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors appearance-none cursor-pointer"
                    >
                      {departments.map((dept) => (
                        <option key={dept} value={dept} className="bg-[#0d1117] text-slate-200">
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-xs font-mono text-slate-400 mb-1.5">
                    ACCOUNT PASSWORD
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Lock className="h-4.5 w-4.5" />
                    </div>
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full pl-10 pr-10 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors"
                    />
                    <button
                      id="btn-toggle-reg-password"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  id="btn-submit-register"
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-medium py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-6"
                >
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Quick Access Simulation Panel */}
        <div className="mt-6 bg-[#0d1117]/40 border border-white/5 p-6 rounded-2xl">
          <p className="text-center text-xs font-mono text-slate-500 uppercase tracking-wider mb-4">
            DEMO SIMULATION QUICK ACCESS
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              id="demo-applicant-login"
              onClick={() => loginDemoUser('raguld400@gmail.com')}
              className="bg-[#0d1117] hover:bg-[#0d1117]/80 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 rounded-xl p-3 text-left transition-all group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <span className="block text-[10px] font-mono text-indigo-400 font-bold">APPLICANT ACCESS</span>
                <span className="font-sans font-medium text-xs mt-0.5 block">Ragul Dev</span>
              </div>
              <span className="text-[10px] text-slate-500 mt-2 font-mono group-hover:text-indigo-400 flex items-center justify-between w-full">
                raguld400@gmail.com
                <ArrowRight className="h-3 w-3 inline" />
              </span>
            </button>

            <button
              id="demo-admin-login"
              onClick={() => loginDemoUser('admin@cap.ai')}
              className="bg-[#0d1117] hover:bg-[#0d1117]/80 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 rounded-xl p-3 text-left transition-all group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <span className="block text-[10px] font-mono text-emerald-400 font-bold">GOVERNANCE ADMIN</span>
                <span className="font-sans font-medium text-xs mt-0.5 block">Sarah Jenkins</span>
              </div>
              <span className="text-[10px] text-slate-500 mt-2 font-mono group-hover:text-emerald-400 flex items-center justify-between w-full">
                admin@cap.ai
                <ArrowRight className="h-3 w-3 inline" />
              </span>
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-500 font-sans mt-3">
            Tip: Registering a custom user creates a fresh Applicant profile with clean dashboard states.
          </p>
        </div>

      </div>
    </div>
  );
}
