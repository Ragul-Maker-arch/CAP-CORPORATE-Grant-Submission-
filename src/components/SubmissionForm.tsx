import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Submission, User } from '../types';
import { Sparkles, Cpu, Send, ShieldAlert, ArrowLeft, Info, HelpCircle } from 'lucide-react';

interface SubmissionFormProps {
  currentUser: User;
  onSubmit: (formData: {
    projectName: string;
    objective: string;
    geminiModel: string;
    estimatedVolume: string;
    targetAudience: string;
    confidentialityLevel: 'low' | 'medium' | 'high';
  }) => void;
  onCancel: () => void;
}

export default function SubmissionForm({ currentUser, onSubmit, onCancel }: SubmissionFormProps) {
  const [projectName, setProjectName] = useState('');
  const [objective, setObjective] = useState('');
  const [geminiModel, setGeminiModel] = useState('Gemini 2.5 Flash');
  const [estimatedVolume, setEstimatedVolume] = useState('');
  const [targetAudience, setTargetAudience] = useState('Internal Staff Only');
  const [confidentialityLevel, setConfidentialityLevel] = useState<'low' | 'medium' | 'high'>('medium');
  
  // Compliance confirmations
  const [confirmNoPii, setConfirmNoPii] = useState(false);
  const [confirmHumanLoop, setConfirmHumanLoop] = useState(false);
  const [error, setError] = useState('');

  const modelOptions = [
    { name: 'Gemini 2.5 Flash', desc: 'Optimized for high-frequency, low-latency text & vision tasks.' },
    { name: 'Gemini 2.5 Pro', desc: 'Superior reasoning, complex coding, and deeply nested documents.' },
    { name: 'Gemini 1.5 Pro', desc: 'Legacy choice with stable, massive context window operations.' },
    { name: 'Gemini Live API', desc: 'Ultra-low latency audio streaming and real-time conversational agents.' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!projectName.trim()) {
      setError('Project Name is required.');
      return;
    }
    if (projectName.length < 3) {
      setError('Project Name must be at least 3 characters.');
      return;
    }
    if (!objective.trim()) {
      setError('Core Business Objective & Use Case description is required.');
      return;
    }
    if (objective.length < 30) {
      setError('Please provide a more descriptive objective (minimum 30 characters) to help the Governance Admin assess your use case.');
      return;
    }
    if (!estimatedVolume.trim()) {
      setError('Please specify estimated monthly volumetrics.');
      return;
    }
    if (!confirmNoPii || !confirmHumanLoop) {
      setError('You must read and agree to all corporate data privacy and system compliance covenants.');
      return;
    }

    onSubmit({
      projectName: projectName.trim(),
      objective: objective.trim(),
      geminiModel,
      estimatedVolume: estimatedVolume.trim(),
      targetAudience,
      confidentialityLevel
    });
  };

  return (
    <div id="submission-form-container" className="max-w-4xl mx-auto px-4 py-8">
      {/* Back navigation */}
      <button
        id="btn-form-back"
        onClick={onCancel}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors cursor-pointer group mb-6 font-sans font-medium"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </button>

      <div className="bg-[#0d1117] border border-white/5 rounded-2xl p-6 md:p-8 shadow-xl">
        {/* Form Header */}
        <div className="border-b border-white/5 pb-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[#0a0c10] border border-white/5 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl text-white">Register Corporate AI Initiative</h1>
              <p className="text-slate-400 text-sm font-sans font-light mt-0.5">
                Submitted by <span className="text-indigo-400 font-medium">{currentUser.name}</span> ({currentUser.department})
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div id="form-error-alert" className="mb-6 p-4 rounded-xl bg-rose-950/40 border border-rose-900/30 text-rose-300 text-xs font-sans flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-rose-400 mt-0.5 shrink-0" />
            <div>
              <span className="font-semibold block mb-0.5">Application Error</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        <form id="initiative-registration-form" onSubmit={handleSubmit} className="space-y-8">
          
          {/* SECTION 1: GENERAL DETAILS */}
          <div className="space-y-5">
            <h3 className="text-xs font-mono text-indigo-400 uppercase tracking-wider border-b border-white/5 pb-2">
              01. General Initiative Details
            </h3>
            
            <div>
              <label htmlFor="form-project-name" className="block text-xs font-mono text-slate-400 mb-2">
                PROJECT TITLE <span className="text-rose-400">*</span>
              </label>
              <input
                id="form-project-name"
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Enterprise Knowledge Ingestion & Querying Engine"
                className="block w-full px-4 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="form-objective" className="block text-xs font-mono text-slate-400">
                  BUSINESS OBJECTIVE & DETAIL USE CASE <span className="text-rose-400">*</span>
                </label>
                <span className="text-[10px] font-mono text-slate-500">Min 30 characters</span>
              </div>
              <textarea
                id="form-objective"
                required
                rows={5}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Describe what problem this project addresses, how the Gemini model will be integrated, and what department outputs will look like. E.g. Deploying Gemini 2.5 Flash to synthesize client email inquiries..."
                className="block w-full px-4 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* SECTION 2: RESOURCES & SPECIFICATION */}
          <div className="space-y-6">
            <h3 className="text-xs font-mono text-indigo-400 uppercase tracking-wider border-b border-white/5 pb-2">
              02. Technical & Resource Requirements
            </h3>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-3">
                PRIMARY MODEL SELECTION <span className="text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {modelOptions.map((opt) => (
                  <button
                    id={`model-opt-${opt.name.replace(/\s+/g, '-').toLowerCase()}`}
                    key={opt.name}
                    type="button"
                    onClick={() => setGeminiModel(opt.name)}
                    className={`p-4 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                      geminiModel === opt.name
                        ? 'bg-indigo-950/40 border-indigo-500/80 shadow-md shadow-indigo-500/5'
                        : 'bg-[#0a0c10] border-white/5 hover:bg-[#0d1117]/50 hover:border-white/10'
                    }`}
                  >
                    <span className="font-display font-medium text-sm text-white block">{opt.name}</span>
                    <span className="text-xs text-slate-400 mt-1 font-sans font-light leading-relaxed">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="form-volume" className="block text-xs font-mono text-slate-400 mb-2">
                  ESTIMATED MONTHLY VOLUME <span className="text-rose-400">*</span>
                </label>
                <input
                  id="form-volume"
                  type="text"
                  required
                  value={estimatedVolume}
                  onChange={(e) => setEstimatedVolume(e.target.value)}
                  placeholder="e.g., 50,000 requests, ~10M tokens"
                  className="block w-full px-4 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors"
                />
              </div>

              <div>
                <label htmlFor="form-audience" className="block text-xs font-mono text-slate-400 mb-2">
                  TARGET AUDIENCE <span className="text-rose-400">*</span>
                </label>
                <select
                  id="form-audience"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="block w-full px-4 py-3 bg-[#0a0c10] border border-white/5 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans text-sm transition-colors cursor-pointer appearance-none"
                >
                  <option value="Internal Staff Only" className="bg-[#0d1117] text-slate-200">Internal Staff Only (Employees/Contractors)</option>
                  <option value="External Enterprise Clients" className="bg-[#0d1117] text-slate-200">External Enterprise Clients</option>
                  <option value="Consumer-Facing App" className="bg-[#0d1117] text-slate-200">Public Consumer-Facing Users</option>
                  <option value="Hybrid (Both internal and external)" className="bg-[#0d1117] text-slate-200">Hybrid (Both Internal and External)</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 3: DATA GOVERNANCE & COMPLIANCE */}
          <div className="space-y-6">
            <h3 className="text-xs font-mono text-indigo-400 uppercase tracking-wider border-b border-white/5 pb-2">
              03. Data Governance & Security Compliance
            </h3>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-3">
                DATA CONFIDENTIALITY LEVEL <span className="text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['low', 'medium', 'high'] as const).map((lvl) => (
                  <button
                    id={`conf-lvl-${lvl}`}
                    key={lvl}
                    type="button"
                    onClick={() => setConfidentialityLevel(lvl)}
                    className={`py-3 px-4 rounded-xl border text-center transition-all cursor-pointer font-sans font-medium text-xs capitalize ${
                      confidentialityLevel === lvl
                        ? lvl === 'low'
                          ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-400'
                          : lvl === 'medium'
                          ? 'bg-amber-950/40 border-amber-500/80 text-amber-400'
                          : 'bg-rose-950/40 border-rose-500/80 text-rose-400 font-bold'
                        : 'bg-[#0a0c10] border-white/5 text-slate-400 hover:bg-[#0d1117]/50 hover:border-white/10'
                    }`}
                  >
                    {lvl} Confidentiality
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-2 font-sans font-light leading-relaxed flex items-start gap-1.5">
                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  {confidentialityLevel === 'low' && 'Publicly available materials. Does not contain any business sensitive data or individual identifiers.'}
                  {confidentialityLevel === 'medium' && 'Internal corporate documentation, operating guidelines, or non-PII operational records.'}
                  {confidentialityLevel === 'high' && 'Strictly restricted or customer PII, commercial contracts, financial sheets, or proprietary trade secrets.'}
                </span>
              </p>
            </div>

            {/* Compliance Checklist */}
            <div className="bg-[#0a0c10] p-5 rounded-xl border border-white/5 space-y-4">
              <span className="block text-xs font-mono text-slate-400">COMPLIANCE COVENANTS</span>
              
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  id="chk-compliance-pii"
                  type="checkbox"
                  checked={confirmNoPii}
                  onChange={(e) => setConfirmNoPii(e.target.checked)}
                  className="mt-1 h-4 w-4 bg-[#0d1117] border border-white/5 rounded focus:ring-0 focus:ring-offset-0 text-indigo-600 cursor-pointer"
                />
                <span className="text-xs text-slate-400 group-hover:text-slate-300 font-sans font-light leading-relaxed transition-colors">
                  I covenant that no un-encrypted client Personally Identifiable Information (PII) or regulatory HIPAA/GDPR-sensitive metrics will be dispatched to the Gemini endpoint without prior tokenization or data mask procedures.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  id="chk-compliance-human"
                  type="checkbox"
                  checked={confirmHumanLoop}
                  onChange={(e) => setConfirmHumanLoop(e.target.checked)}
                  className="mt-1 h-4 w-4 bg-[#0d1117] border border-white/5 rounded focus:ring-0 focus:ring-offset-0 text-indigo-600 cursor-pointer"
                />
                <span className="text-xs text-slate-400 group-hover:text-slate-300 font-sans font-light leading-relaxed transition-colors">
                  I agree that all generative outcomes and models in pipeline operations will operate with a designated "Human-in-the-Loop" review framework before publication or delivery to external users.
                </span>
              </label>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-4 border-t border-white/5 pt-6">
            <button
              id="btn-form-cancel"
              type="button"
              onClick={onCancel}
              className="w-full sm:w-auto bg-[#0d1117] hover:bg-[#0d1117]/80 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 font-sans text-sm font-medium px-6 py-3 rounded-xl transition-all cursor-pointer"
            >
              Cancel Initiative
            </button>
            <button
              id="btn-form-submit"
              type="submit"
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-sm font-medium px-8 py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Submit Proposal
              <Send className="h-4 w-4" />
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
