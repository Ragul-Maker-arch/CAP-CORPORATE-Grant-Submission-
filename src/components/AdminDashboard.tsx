import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Submission, User, SubmissionStatus, ReviewLog } from '../types';
import { 
  ShieldCheck, Clock, CheckCircle2, XCircle, AlertCircle, 
  ChevronRight, Calendar, Search, Filter, MessageSquare, 
  Send, UserCheck, RefreshCw, Cpu, Award, ArrowRight, CornerDownRight, HelpCircle, AlertTriangle
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: User;
  submissions: Submission[];
  onUpdateSubmissionStatus: (submissionId: string, newStatus: SubmissionStatus, comment: string) => void;
  onLogout: () => void;
  onToggleSimMode: () => void;
}

export default function AdminDashboard({ 
  currentUser, 
  submissions, 
  onUpdateSubmissionStatus, 
  onLogout,
  onToggleSimMode
}: AdminDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  
  // Review form states
  const [newStatus, setNewStatus] = useState<SubmissionStatus>('under_review');
  const [reviewComment, setReviewComment] = useState('');
  const [formError, setFormError] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);

  // Stats Calculations for Governance Queue
  const totalSubmissions = submissions.length;
  const pendingCount = submissions.filter(s => s.status === 'pending').length;
  const activeReviewCount = submissions.filter(s => s.status === 'under_review').length;
  const approvedCount = submissions.filter(s => s.status === 'approved').length;

  // Filter & Search Logic across ALL submissions
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = 
      sub.projectName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      sub.objective.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.userDepartment.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: SubmissionStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-sans font-medium bg-indigo-950/60 text-indigo-400 border border-indigo-900/40">
            Pending Review
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-sans font-medium bg-amber-950/60 text-amber-400 border border-amber-900/40">
            Under Active Review
          </span>
        );
      case 'changes_requested':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-sans font-medium bg-rose-950/60 text-rose-400 border border-rose-900/40">
            Changes Requested
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-sans font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-900/40">
            Approved Pilot
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-sans font-medium bg-slate-900 text-slate-400 border border-slate-800">
            Declined
          </span>
        );
    }
  };

  const getConfidentialityBadge = (level: 'low' | 'medium' | 'high') => {
    switch (level) {
      case 'low':
        return <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950/30 text-emerald-400 border border-emerald-900/30 font-semibold uppercase">Low</span>;
      case 'medium':
        return <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-950/30 text-amber-400 border border-amber-900/30 font-semibold uppercase">Med</span>;
      case 'high':
        return <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-950/30 text-rose-400 border border-rose-900/30 font-bold uppercase">High</span>;
    }
  };

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!reviewComment.trim()) {
      setFormError('Governance review comments are mandatory before filing state shifts.');
      return;
    }
    if (reviewComment.length < 15) {
      setFormError('Audit logs require detailed governance remarks (minimum 15 characters).');
      return;
    }

    if (selectedSubmission) {
      onUpdateSubmissionStatus(selectedSubmission.id, newStatus, reviewComment.trim());
      // Refresh selected submission layout
      const updated = submissions.find(s => s.id === selectedSubmission.id);
      setSelectedSubmission(updated || null);
      setReviewComment('');
      setAiReport(null);
    }
  };

  // Automated Compliance evaluation based on inputs
  const runAiComplianceReview = () => {
    if (!selectedSubmission) return;
    setAiAnalyzing(true);
    setAiReport(null);

    fetch(`/api/submissions/${selectedSubmission.id}/prescreen`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to run AI compliance check');
        return res.json();
      })
      .then((data) => {
        setAiReport(data.report);
        let proposedStatus: SubmissionStatus = 'under_review';
        let proposedComment = `AI Compliance Pre-screening successfully completed. Please check compliance findings.`;
        
        if (data.report.toUpperCase().includes('HIGH RISK') || data.report.toUpperCase().includes('REVISIONS')) {
          proposedStatus = 'changes_requested';
          proposedComment = `AI Compliance Pre-screening flagged potential risks or requested revisions. Please address security/data privacy caveats before resubmitting.`;
        } else if (data.report.toUpperCase().includes('LOW RISK') || data.report.toUpperCase().includes('APPROVED')) {
          proposedStatus = 'approved';
          proposedComment = `AI Compliance Pre-screening indicates high viability and low compliance hazard. Approved for Sandbox testing.`;
        }
        
        setNewStatus(proposedStatus);
        setReviewComment(proposedComment);
      })
      .catch((err) => {
        console.error(err);
        setAiReport(`Error running compliance screening: ${err.message}`);
      })
      .finally(() => {
        setAiAnalyzing(false);
      });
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
    <div id="admin-dashboard-container" className="max-w-7xl mx-auto px-6 py-8">
      
      {/* Admin header banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono bg-emerald-950 text-emerald-400 border border-emerald-900/40 px-2 py-0.5 rounded-md font-bold tracking-wider">
              GOVERNANCE CONSOLE ACTIVE
            </span>
          </div>
          <h1 className="font-display font-bold text-3xl text-white mt-1.5">Enterprise AI Review Console</h1>
          <p className="text-slate-400 text-sm font-sans font-light mt-1">
            Logged in as Admin: <span className="text-white font-medium">{currentUser.name}</span> | Unit: <span className="text-emerald-400 font-medium">AI Governance Board</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="admin-btn-logout"
            onClick={onLogout}
            className="bg-[#0d1117] hover:bg-[#0d1117]/80 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 font-sans text-sm font-medium px-4 py-3 rounded-xl transition-all cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {/* ADMIN STATISTICS OVERALL */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#0d1117]/40 p-5 rounded-2xl border border-white/5">
          <span className="block text-xs font-mono text-slate-500 uppercase">Registered Initiatives</span>
          <span className="font-display font-bold text-3xl text-white block mt-1">{totalSubmissions}</span>
        </div>

        <div className="bg-[#0d1117]/40 p-5 rounded-2xl border border-white/5">
          <span className="block text-xs font-mono text-slate-500 uppercase">Pending Review</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display font-bold text-3xl text-indigo-400">{pendingCount}</span>
            <span className="text-xs text-slate-500 font-sans">Awaiting Pre-screen</span>
          </div>
        </div>

        <div className="bg-[#0d1117]/40 p-5 rounded-2xl border border-white/5">
          <span className="block text-xs font-mono text-slate-500 uppercase">Under Active Audit</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display font-bold text-3xl text-amber-400">{activeReviewCount}</span>
            <span className="text-xs text-slate-500 font-sans">Active Sandbox</span>
          </div>
        </div>

        <div className="bg-[#0d1117]/40 p-5 rounded-2xl border border-white/5">
          <span className="block text-xs font-mono text-slate-500 uppercase">Total Approved</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display font-bold text-3xl text-emerald-400">{approvedCount}</span>
            <span className="text-xs text-emerald-500 font-sans">Sandbox Approved</span>
          </div>
        </div>
      </div>

      {/* FILTER SEARCH AREA */}
      <div className="bg-[#0d1117]/60 p-4 rounded-xl border border-white/5 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            id="admin-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search proposals by title, author, or dept..."
            className="block w-full pl-9 pr-4 py-2.5 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans text-sm transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Filter className="h-4 w-4 text-slate-500 shrink-0" />
          <div className="flex flex-wrap gap-2 w-full">
            {['all', 'pending', 'under_review', 'changes_requested', 'approved', 'rejected'].map((status) => (
              <button
                id={`admin-filter-${status}`}
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`py-1.5 px-3 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer border ${
                  statusFilter === status
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/10'
                    : 'bg-[#0a0c10] border-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                {status === 'all' && 'All Proposals'}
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

      {/* GRID LAYOUT: PROPOSALS + ADMINISTRATIVE AUDITING CONTROLS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN - ALL REGISTERED PROPOSALS */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">
            Governance Review Queue ({filteredSubmissions.length})
          </h3>

          {filteredSubmissions.length === 0 ? (
            <div className="bg-[#0d1117]/20 rounded-2xl border border-white/5 py-12 text-center p-6">
              <ShieldCheck className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 font-sans text-sm font-medium font-semibold">Queue clean</p>
              <p className="text-slate-600 font-sans text-xs font-light mt-1 max-w-sm mx-auto">
                No active or historical AI resource proposals match your selected criteria.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((sub) => (
                <button
                  id={`admin-sub-item-${sub.id}`}
                  key={sub.id}
                  onClick={() => {
                    setSelectedSubmission(sub);
                    setReviewComment('');
                    setAiReport(null);
                    setNewStatus(sub.status === 'pending' ? 'under_review' : sub.status);
                  }}
                  className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    selectedSubmission?.id === sub.id
                      ? 'bg-emerald-950/20 border-emerald-500/60 shadow-lg shadow-emerald-500/5'
                      : 'bg-[#0d1117]/40 border-white/5 hover:bg-[#0d1117]/60 hover:border-white/10'
                  }`}
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono text-slate-500 font-medium">ID: {sub.id}</span>
                      <span className="text-[10px] font-mono text-slate-500">•</span>
                      <span className="text-[10px] font-mono text-emerald-400 font-medium">{sub.userName} ({sub.userDepartment})</span>
                      <span className="text-[10px] font-mono text-slate-500">•</span>
                      {getConfidentialityBadge(sub.confidentialityLevel)}
                    </div>
                    <h4 className="font-display font-semibold text-base text-white truncate">{sub.projectName}</h4>
                    <p className="text-xs text-slate-400 font-sans font-light line-clamp-1 leading-relaxed">
                      {sub.objective}
                    </p>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 pt-1">
                      <Calendar className="h-3 w-3" />
                      <span>Received on {formatDate(sub.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    {getStatusBadge(sub.status)}
                    <ChevronRight className={`h-5 w-5 text-slate-600 transition-transform ${
                      selectedSubmission?.id === sub.id ? 'translate-x-1 text-emerald-400' : ''
                    }`} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN - AUDIT PANEL AND REVIEWS */}
        <div className="lg:col-span-6">
          <AnimatePresence mode="wait">
            {selectedSubmission ? (
              <motion.div
                id="admin-details-panel"
                key={selectedSubmission.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-[#0d1117] border border-white/5 rounded-2xl p-6 shadow-xl space-y-6 sticky top-24"
              >
                
                {/* Header Details */}
                <div className="border-b border-white/5 pb-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                      Proposal Under Examination
                    </span>
                    <button
                      id="admin-btn-deselect"
                      onClick={() => setSelectedSubmission(null)}
                      className="text-[10px] font-mono text-slate-500 hover:text-white transition-colors"
                    >
                      Deselect
                    </button>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white leading-snug">
                    {selectedSubmission.projectName}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    {getStatusBadge(selectedSubmission.status)}
                    <span className="text-xs text-slate-400 font-sans">
                      By <span className="text-slate-200 font-medium">{selectedSubmission.userName}</span> ({selectedSubmission.userDepartment})
                    </span>
                  </div>
                </div>

                {/* Submited Information */}
                <div className="space-y-4 bg-[#0a0c10] p-4 rounded-xl border border-white/5">
                  <div className="grid grid-cols-2 gap-4 border-b border-white/5 pb-3">
                    <div>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase mb-0.5">GEMINI MODEL TARGET</span>
                      <p className="text-xs font-mono text-indigo-400 font-bold">{selectedSubmission.geminiModel}</p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase mb-0.5">ESTIMATED VOLUME</span>
                      <p className="text-xs text-slate-200 font-medium">{selectedSubmission.estimatedVolume}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-b border-white/5 pb-3">
                    <div>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase mb-0.5">DATA CONFIDENTIALITY</span>
                      <div className="mt-0.5">{getConfidentialityBadge(selectedSubmission.confidentialityLevel)}</div>
                    </div>
                    <div>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase mb-0.5">TARGET AUDIENCE</span>
                      <p className="text-xs text-slate-200 font-medium">{selectedSubmission.targetAudience}</p>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] font-mono text-slate-500 uppercase mb-1">PROPOSAL USE CASE DETAIL</span>
                    <p className="text-xs text-slate-300 font-light leading-relaxed whitespace-pre-wrap font-sans">
                      {selectedSubmission.objective}
                    </p>
                  </div>
                </div>

                {/* AI PRE-SCREEN COMPLIANCE ADVISOR */}
                <div className="border-t border-white/5 pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1">
                      <Cpu className="h-3.5 w-3.5 text-indigo-400" /> Compliance Advisory Tool
                    </span>
                    <button
                      id="btn-run-advisor"
                      type="button"
                      disabled={aiAnalyzing}
                      onClick={runAiComplianceReview}
                      className="text-[10px] font-sans font-medium text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer flex items-center gap-1 bg-indigo-950/40 hover:bg-indigo-950 border border-indigo-900/40 px-2.5 py-1 rounded-md"
                    >
                      {aiAnalyzing ? (
                        <>
                          <RefreshCw className="h-3 w-3 animate-spin" /> Evaluating...
                        </>
                      ) : (
                        <>
                          Run CAP AI Advisor
                        </>
                      )}
                    </button>
                  </div>

                  {aiReport && (
                    <motion.div 
                      id="ai-advisor-report"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="p-4 bg-[#0a0c10] border border-white/5 rounded-xl text-left"
                    >
                      <pre className="text-[11px] font-mono text-indigo-300 whitespace-pre-wrap leading-relaxed">
                        {aiReport}
                      </pre>
                    </motion.div>
                  )}
                </div>

                {/* ADMINISTRATIVE AUDITING & DECISION PANEL (STATUS UPDATE & COMMENTS) */}
                <div className="border-t border-white/5 pt-5 space-y-4">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase">
                    Governance Verdict & Logging Actions
                  </span>

                  <form id="admin-verdict-form" onSubmit={handleStatusSubmit} className="space-y-4">
                    
                    {formError && (
                      <p id="admin-form-error" className="text-xs text-rose-400 font-sans">{formError}</p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="verdict-status" className="block text-[10px] font-mono text-slate-400 mb-1.5">
                          TARGET STATUS VERDICT
                        </label>
                        <select
                          id="verdict-status"
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value as SubmissionStatus)}
                          className="block w-full px-3 py-2 bg-[#0a0c10] border border-white/5 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer appearance-none"
                        >
                          <option value="under_review" className="bg-[#0d1117] text-slate-200">Under Active Review</option>
                          <option value="changes_requested" className="bg-[#0d1117] text-slate-200">Changes Requested (Applicant Action)</option>
                          <option value="approved" className="bg-[#0d1117] text-slate-200 font-bold text-emerald-400">Approved for Sandbox Pilot</option>
                          <option value="rejected" className="bg-[#0d1117] text-slate-200 font-bold text-rose-400">Decline Proposal</option>
                        </select>
                      </div>

                      <div className="flex items-end">
                        <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                          * Submitting this form updates the live status tracker on the applicant's hub and logs the detailed review record.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="verdict-comment" className="block text-[10px] font-mono text-slate-400 mb-1.5">
                        GOVERNANCE REVIEWER COMMENTS & FEEDBACK <span className="text-rose-400">*</span>
                      </label>
                      <textarea
                        id="verdict-comment"
                        rows={3}
                        required
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="State clear reasons, engineering caveats, or data compliance requests..."
                        className="block w-full px-3 py-2 bg-[#0a0c10] border border-white/5 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-sans transition-colors resize-none leading-relaxed"
                      />
                    </div>

                    <button
                      id="btn-post-verdict"
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-semibold py-2.5 rounded-lg shadow-md shadow-emerald-600/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      Post Status Update & Record Audit Log
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>

                {/* CURRENT HISTORY FOR THIS DOCUMENT */}
                <div className="border-t border-white/5 pt-5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase mb-3">
                    Active Audit Log (Historical Reviews)
                  </span>
                  
                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {selectedSubmission.reviewHistory.map((log) => (
                      <div key={log.id} className="bg-[#0a0c10] p-3 rounded-lg border border-white/5 space-y-1 text-xs">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-emerald-400 font-bold">{log.reviewerName}</span>
                          <span className="text-slate-500">{formatDate(log.timestamp)}</span>
                        </div>
                        
                        {log.fromStatus !== 'none' && (
                          <div className="text-[10px] font-mono text-slate-500">
                            State transition: <span className="capitalize">{log.fromStatus.replace('_', ' ')}</span> → <span className="capitalize text-emerald-400">{log.toStatus.replace('_', ' ')}</span>
                          </div>
                        )}

                        <p className="text-slate-400 font-sans font-light leading-relaxed pl-2.5 border-l border-emerald-900/60 italic mt-1">
                          "{log.comments}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            ) : (
              /* PANEL IF NONE SELECTED */
              <div id="admin-panel-empty" className="bg-[#0d1117]/30 border border-white/5 rounded-2xl p-8 text-center text-slate-500 py-16 sticky top-24">
                <ShieldCheck className="h-8 w-8 text-slate-800 mx-auto mb-3" />
                <h4 className="font-display font-medium text-slate-400 text-sm">Governance Audit Panel</h4>
                <p className="text-xs text-slate-600 font-sans font-light mt-1.5 max-w-sm mx-auto leading-relaxed">
                  Select any registered corporate AI proposal from the queue to review its architecture, perform automatic advisor evaluations, adjust its lifecycle state, and submit authoritative audit logs.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
