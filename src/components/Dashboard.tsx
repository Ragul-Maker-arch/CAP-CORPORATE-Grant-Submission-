import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Submission, User, ReviewLog, SubmissionStatus } from '../types';
import { 
  LayoutDashboard, PlusCircle, Clock, CheckCircle2, XCircle, 
  AlertCircle, ChevronRight, HelpCircle, Eye, RefreshCw, Sparkles,
  Info, ShieldCheck, Database, Server, Calendar, Filter, Search, ArrowRight, CornerDownRight
} from 'lucide-react';

interface DashboardProps {
  currentUser: User;
  submissions: Submission[];
  onStartNewSubmission: () => void;
  onResubmitProposal: (submissionId: string, updatedObjective: string) => void;
  onLogout: () => void;
  onToggleSimMode: () => void;
}

export default function Dashboard({ 
  currentUser, 
  submissions, 
  onStartNewSubmission, 
  onResubmitProposal,
  onLogout,
  onToggleSimMode
}: DashboardProps) {
  // Filter submissions by current user's ID
  const userSubmissions = submissions.filter(s => s.userId === currentUser.id);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [resubmitting, setResubmitting] = useState(false);
  const [newObjective, setNewObjective] = useState('');
  const [resubmitError, setResubmitError] = useState('');

  // Stats Calculations
  const totalCount = userSubmissions.length;
  const pendingCount = userSubmissions.filter(s => s.status === 'pending').length;
  const reviewCount = userSubmissions.filter(s => s.status === 'under_review').length;
  const approvedCount = userSubmissions.filter(s => s.status === 'approved').length;
  const actionCount = userSubmissions.filter(s => s.status === 'changes_requested').length;

  // Filter & Search Logic
  const filteredSubmissions = userSubmissions.filter(sub => {
    const matchesSearch = sub.projectName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          sub.objective.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: SubmissionStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-indigo-950/60 text-indigo-400 border border-indigo-900/40">
            <Clock className="h-3.5 w-3.5" /> Pending Prescreening
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-amber-950/60 text-amber-400 border border-amber-900/40">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" /> In Active Review
          </span>
        );
      case 'changes_requested':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-rose-950/60 text-rose-400 border border-rose-900/40">
            <AlertCircle className="h-3.5 w-3.5" /> Action Required
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-900/40">
            <CheckCircle2 className="h-3.5 w-3.5" /> Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-slate-900 text-slate-400 border border-slate-800">
            <XCircle className="h-3.5 w-3.5" /> Declined
          </span>
        );
    }
  };

  const getConfidentialityBadge = (level: 'low' | 'medium' | 'high') => {
    switch (level) {
      case 'low':
        return <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/30 text-emerald-400 border border-emerald-900/30 font-bold uppercase">Low</span>;
      case 'medium':
        return <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/30 text-amber-400 border border-amber-900/30 font-bold uppercase">Medium</span>;
      case 'high':
        return <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/30 text-rose-400 border border-rose-900/30 font-bold uppercase">High</span>;
    }
  };

  const handleResubmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResubmitError('');

    if (!newObjective.trim()) {
      setResubmitError('Please fill in the updated objective.');
      return;
    }
    if (newObjective.length < 30) {
      setResubmitError('Proposal updates must contain descriptive feedback clarifications (minimum 30 characters).');
      return;
    }

    if (selectedSubmission) {
      onResubmitProposal(selectedSubmission.id, newObjective.trim());
      // Sync selected submission object so the modal updates immediately
      const updatedSub = submissions.find(s => s.id === selectedSubmission.id);
      setSelectedSubmission(updatedSub || null);
      setResubmitting(false);
      setNewObjective('');
    }
  };

  // Helper for tracking timeline phases based on status
  const getTimelineSteps = (status: SubmissionStatus) => {
    const phases = [
      { id: 1, label: 'Submitted', desc: 'Pre-screening validation' },
      { id: 2, label: 'Governance Review', desc: 'Sizing & data review' },
      { id: 3, label: 'Security Verification', desc: 'Data security check' },
      { id: 4, label: 'Board Verdict', desc: 'Approved/Declined decision' }
    ];

    let currentStep = 1;
    let stepStatus: 'success' | 'warning' | 'error' = 'success';

    if (status === 'pending') {
      currentStep = 1;
    } else if (status === 'under_review') {
      currentStep = 2;
      stepStatus = 'warning';
    } else if (status === 'changes_requested') {
      currentStep = 2;
      stepStatus = 'error';
    } else if (status === 'approved' || status === 'rejected') {
      currentStep = 4;
      stepStatus = status === 'approved' ? 'success' : 'error';
    }

    return { phases, currentStep, stepStatus };
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div id="applicant-dashboard-container" className="max-w-7xl mx-auto px-6 py-8">
      {/* Dashboard Top Navigation Info */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-6 mb-8 gap-4">
        <div>
          <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest block mb-1">APPLICANT PORTAL</span>
          <h1 className="font-display font-bold text-3xl text-white">My Submission Hub</h1>
          <p className="text-slate-400 text-sm font-sans font-light mt-1">
            Registered: <span className="text-white font-medium">{currentUser.name}</span> | Dept: <span className="text-indigo-400 font-medium">{currentUser.department}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="dashboard-btn-new-initiative"
            onClick={onStartNewSubmission}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-sm font-medium px-5 py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            New AI Proposal
          </button>
          
          <button
            id="dashboard-btn-logout"
            onClick={onLogout}
            className="bg-[#0d1117] hover:bg-[#0d1117]/80 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 font-sans text-sm font-medium px-4 py-3 rounded-xl transition-all cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {/* DASHBOARD STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#0d1117]/40 p-5 rounded-2xl border border-white/5">
          <span className="block text-xs font-mono text-slate-500 uppercase">Total Submissions</span>
          <span className="font-display font-bold text-3xl text-white block mt-1">{totalCount}</span>
        </div>

        <div className="bg-[#0d1117]/40 p-5 rounded-2xl border border-white/5">
          <span className="block text-xs font-mono text-slate-500 uppercase">Under Governance</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display font-bold text-3xl text-amber-400">{reviewCount + pendingCount}</span>
            <span className="text-xs text-slate-500 font-sans">Active Queue</span>
          </div>
        </div>

        <div className="bg-[#0d1117]/40 p-5 rounded-2xl border border-white/5">
          <span className="block text-xs font-mono text-slate-500 uppercase">Approved Pilots</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display font-bold text-3xl text-emerald-400">{approvedCount}</span>
            <span className="text-xs text-emerald-500 font-sans font-medium">Ready for Deploy</span>
          </div>
        </div>

        <div className="bg-[#0d1117]/40 p-5 rounded-2xl border border-white/5">
          <span className="block text-xs font-mono text-slate-500 uppercase">Action Needed</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display font-bold text-3xl text-rose-400">{actionCount}</span>
            <span className="text-xs text-rose-500 font-sans font-medium">Correction Required</span>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="bg-[#0d1117]/60 p-4 rounded-xl border border-white/5 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            id="search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search proposals by title or key terms..."
            className="block w-full pl-9 pr-4 py-2.5 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans text-sm transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Filter className="h-4 w-4 text-slate-500 shrink-0 hidden sm:block" />
          <div className="flex flex-wrap gap-2 w-full">
            {['all', 'pending', 'under_review', 'changes_requested', 'approved', 'rejected'].map((status) => (
              <button
                id={`filter-btn-${status}`}
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`py-1.5 px-3 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer border ${
                  statusFilter === status
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/10'
                    : 'bg-[#0a0c10] border-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                {status === 'all' && 'All Statuses'}
                {status === 'pending' && 'Pending'}
                {status === 'under_review' && 'Active Review'}
                {status === 'changes_requested' && 'Action Required'}
                {status === 'approved' && 'Approved'}
                {status === 'rejected' && 'Declined'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT: LIST + DETAILS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN - PROPOSALS LIST */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">
              My Submissions ({filteredSubmissions.length})
            </h3>
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="bg-[#0d1117]/20 rounded-2xl border border-white/5 py-12 text-center p-6">
              <Database className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 font-sans text-sm font-medium">No submission records found</p>
              <p className="text-slate-600 font-sans text-xs font-light mt-1 max-w-sm mx-auto">
                {searchTerm || statusFilter !== 'all' 
                  ? 'No results match your current filter settings. Try clearing filters or altering search.'
                  : 'Start by creating your first AI resource proposal using the "New AI Proposal" button above.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((sub) => (
                <button
                  id={`sub-item-${sub.id}`}
                  key={sub.id}
                  onClick={() => {
                    setSelectedSubmission(sub);
                    setResubmitting(false);
                    setNewObjective('');
                  }}
                  className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    selectedSubmission?.id === sub.id
                      ? 'bg-indigo-950/20 border-indigo-500/60 shadow-lg shadow-indigo-500/5'
                      : 'bg-[#0d1117]/40 border-white/5 hover:bg-[#0d1117]/60 hover:border-white/10'
                  }`}
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono text-slate-500 font-medium">ID: {sub.id}</span>
                      <span className="text-[10px] font-mono text-slate-500">•</span>
                      <span className="text-[10px] font-mono text-indigo-400 font-medium">{sub.geminiModel}</span>
                      <span className="text-[10px] font-mono text-slate-500">•</span>
                      {getConfidentialityBadge(sub.confidentialityLevel)}
                    </div>
                    <h4 className="font-display font-semibold text-base text-white truncate">{sub.projectName}</h4>
                    <p className="text-xs text-slate-400 font-sans font-light line-clamp-1 leading-relaxed">
                      {sub.objective}
                    </p>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 pt-1">
                      <Calendar className="h-3 w-3" />
                      <span>Submitted on {formatDate(sub.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    {getStatusBadge(sub.status)}
                    <ChevronRight className={`h-5 w-5 text-slate-600 transition-transform ${
                      selectedSubmission?.id === sub.id ? 'translate-x-1 text-indigo-400' : ''
                    }`} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN - TIMELINE & COMPREHENSIVE ADMINISTRATIVE HISTORY */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {selectedSubmission ? (
              <motion.div
                id="details-panel-selected"
                key={selectedSubmission.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-[#0d1117] border border-white/5 rounded-2xl p-6 shadow-xl space-y-6 sticky top-24"
              >
                {/* Header detail */}
                <div className="border-b border-white/5 pb-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">
                      Selected Proposal Details
                    </span>
                    <button
                      id="btn-close-details"
                      onClick={() => setSelectedSubmission(null)}
                      className="text-[10px] font-mono text-slate-500 hover:text-white transition-colors cursor-pointer"
                    >
                      Deselect
                    </button>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white leading-snug">
                    {selectedSubmission.projectName}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    {getStatusBadge(selectedSubmission.status)}
                    {getConfidentialityBadge(selectedSubmission.confidentialityLevel)}
                  </div>
                </div>

                {/* Info block */}
                <div className="space-y-3.5 text-xs font-sans">
                  <div>
                    <span className="block text-[10px] font-mono text-slate-500 uppercase mb-1">PROPOSAL USE CASE & OBJECTIVE</span>
                    <p className="text-slate-300 font-light leading-relaxed bg-[#0a0c10] p-3.5 rounded-xl border border-white/5">
                      {selectedSubmission.objective}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase mb-0.5">TARGET AUDIENCE</span>
                      <p className="text-slate-200 font-medium">{selectedSubmission.targetAudience}</p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase mb-0.5">ESTIMATED VOLUME</span>
                      <p className="text-slate-200 font-medium">{selectedSubmission.estimatedVolume}</p>
                    </div>
                  </div>
                </div>

                {/* INTERACTIVE PROGRESS TIMELINE */}
                <div className="border-t border-white/5 pt-5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase mb-4">
                    Live Governance Pipeline Timeline
                  </span>
                  
                  {(() => {
                    const { phases, currentStep, stepStatus } = getTimelineSteps(selectedSubmission.status);
                    return (
                      <div className="relative pl-6 space-y-5">
                        {/* Vertical line connector */}
                        <div className="absolute top-1 bottom-1 left-[9px] w-[2px] bg-white/5" />
                        
                        {phases.map((phase) => {
                          const isCompleted = phase.id < currentStep;
                          const isActive = phase.id === currentStep;
                          const isFuture = phase.id > currentStep;
                          
                          let iconBg = 'bg-[#0a0c10] border-white/5 text-slate-600';
                          if (isCompleted) {
                            iconBg = 'bg-emerald-950/40 border-emerald-500/60 text-emerald-400';
                          } else if (isActive) {
                            if (stepStatus === 'warning') {
                              iconBg = 'bg-amber-950 border-amber-500 text-amber-400';
                            } else if (stepStatus === 'error') {
                              iconBg = 'bg-rose-950 border-rose-500 text-rose-400';
                            } else {
                              iconBg = 'bg-indigo-950 border-indigo-500 text-indigo-400';
                            }
                          }

                          return (
                            <div key={phase.id} className="relative flex items-start gap-4 text-xs">
                              {/* Circle indicator */}
                              <div className={`absolute -left-[23px] h-[20px] w-[20px] rounded-full border flex items-center justify-center z-10 font-mono text-[9px] font-bold ${iconBg}`}>
                                {isCompleted ? '✓' : phase.id}
                              </div>

                              <div className="flex-1">
                                <p className={`font-medium ${isActive ? 'text-white font-semibold' : isCompleted ? 'text-slate-300' : 'text-slate-600'}`}>
                                  {phase.label}
                                  {isActive && stepStatus === 'error' && (
                                    <span className="text-[10px] font-mono text-rose-400 ml-2 font-medium bg-rose-950/20 px-1.5 py-0.5 rounded border border-rose-900/30">Objections Flagged</span>
                                  )}
                                </p>
                                <p className="text-[11px] text-slate-500 font-sans font-light">{phase.desc}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* COMPREHENSIVE ADMINISTRATIVE REVIEW HISTORY */}
                <div className="border-t border-white/5 pt-5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase mb-3">
                    Administrative Review History ({selectedSubmission.reviewHistory.length})
                  </span>
                  
                  <div className="space-y-4">
                    {selectedSubmission.reviewHistory.map((log) => (
                      <div key={log.id} className="bg-[#0a0c10] p-3.5 rounded-xl border border-white/5 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-indigo-400 font-bold">{log.reviewerName}</span>
                          <span className="text-slate-500">{formatDate(log.timestamp)}</span>
                        </div>
                        
                        {log.fromStatus !== 'none' && (
                          <div className="flex items-center gap-1.5 text-[10px] font-sans text-slate-500">
                            <span>Status update:</span>
                            <span className="capitalize line-through text-slate-600">{log.fromStatus.replace('_', ' ')}</span>
                            <ArrowRight className="h-3 w-3" />
                            <span className="capitalize text-indigo-400 font-medium">{log.toStatus.replace('_', ' ')}</span>
                          </div>
                        )}

                        <p className="text-xs text-slate-400 font-sans font-light leading-relaxed pl-3 border-l-2 border-indigo-900/60 italic">
                          "{log.comments}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CONDITIONAL ACTION: RESUBMISSION GATEWAY FOR OBJECTIONS */}
                {selectedSubmission.status === 'changes_requested' && (
                  <div className="border-t border-rose-950 pt-5">
                    {!resubmitting ? (
                      <button
                        id="btn-trigger-resubmit"
                        onClick={() => {
                          setResubmitting(true);
                          setNewObjective(selectedSubmission.objective);
                        }}
                        className="w-full bg-rose-950/40 hover:bg-rose-950/60 text-rose-300 border border-rose-900/40 hover:border-rose-800 font-sans text-xs font-semibold py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Revise & Resubmit Proposal
                      </button>
                    ) : (
                      <form id="form-resubmit" onSubmit={handleResubmitSubmit} className="space-y-4 bg-[#0a0c10] p-4 rounded-xl border border-rose-950/30">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-rose-400 font-bold">REVISE PROPOSAL DETAILS</span>
                          <button
                            id="btn-cancel-resubmit"
                            type="button"
                            onClick={() => setResubmitting(false)}
                            className="text-[10px] font-mono text-slate-500 hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>

                        {resubmitError && (
                          <p id="resubmit-error-msg" className="text-[11px] text-rose-400 font-sans">{resubmitError}</p>
                        )}

                        <div>
                          <label htmlFor="resubmit-objective" className="block text-[10px] font-mono text-slate-400 mb-1.5">
                            UPDATED BUSINESS USE CASE & DATA FILTER PROCEDURES
                          </label>
                          <textarea
                            id="resubmit-objective"
                            rows={4}
                            required
                            value={newObjective}
                            onChange={(e) => setNewObjective(e.target.value)}
                            className="block w-full px-3 py-2 bg-[#0d1117] border border-white/5 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans transition-colors resize-none leading-relaxed"
                            placeholder="Detail your pre-filtering sanitization middleware..."
                          />
                        </div>

                        <button
                          id="btn-submit-resubmit"
                          type="submit"
                          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-xs font-semibold py-2.5 rounded-lg shadow shadow-indigo-600/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          Disptach Corrections to Governance Board
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    )}
                  </div>
                )}

              </motion.div>
            ) : (
              /* PANEL IF NONE SELECTED */
              <div id="details-panel-empty" className="bg-[#0d1117]/30 border border-white/5 rounded-2xl p-8 text-center text-slate-500 py-16 sticky top-24">
                <LayoutDashboard className="h-8 w-8 text-slate-800 mx-auto mb-3" />
                <h4 className="font-display font-medium text-slate-400 text-sm">Initiative Overview Panel</h4>
                <p className="text-xs text-slate-600 font-sans font-light mt-1.5 max-w-xs mx-auto leading-relaxed">
                  Click on any active or historical AI resource proposal to inspect its technical details, track its live lifecycle, and review the detailed administrative audit and status history logs.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
