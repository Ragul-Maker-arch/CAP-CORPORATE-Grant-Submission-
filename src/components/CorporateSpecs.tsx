import React from 'react';
import { motion } from 'motion/react';
import { XCircle, ShieldCheck, HelpCircle, Key, FileText, Scale } from 'lucide-react';

interface CorporateSpecsProps {
  onClose: () => void;
}

export default function CorporateSpecs({ onClose }: CorporateSpecsProps) {
  return (
    <div id="specs-modal-overlay" className="fixed inset-0 bg-[#0a0c10]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div
        id="specs-modal-content"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[#0d1117] border border-white/5 rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-2xl relative max-h-[90vh] overflow-y-auto"
      >
        <button
          id="btn-close-specs"
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors cursor-pointer"
        >
          <XCircle className="h-6 w-6" />
        </button>

        <div className="flex items-center gap-3 border-b border-white/5 pb-5 mb-6">
          <div className="h-10 w-10 rounded-lg bg-[#0a0c10] border border-white/5 flex items-center justify-center">
            <Scale className="h-5 w-5 text-indigo-400" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-white">Corporate AI Governance Guidelines</h2>
            <span className="block text-[10px] font-mono text-slate-500">VERSION 3.4 // COMPLIANCE MANDATE FY26</span>
          </div>
        </div>

        <div className="space-y-6 font-sans text-xs md:text-sm text-slate-300 leading-relaxed">
          
          <div className="space-y-2">
            <h3 className="font-display font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-indigo-400" /> 1. Data Sanitization & Ingestion Policies
            </h3>
            <p className="font-light text-slate-400">
              Any workspace initiative utilizing the Google Gemini API must guarantee that data containing corporate secrets, consumer banking sheets, or confidential credentials are never leaked. 
            </p>
            <ul className="list-disc pl-5 font-light text-slate-400 space-y-1">
              <li>High-confidentiality records (patient metadata, commercial logs, payrolls) must operate strictly with a pre-sanitization middleware.</li>
              <li>Data caching is disabled by default on all sandboxed Gemini endpoints.</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-display font-semibold text-white flex items-center gap-2">
              <Key className="h-4.5 w-4.5 text-indigo-400" /> 2. Model Allocation and Budget Sizing
            </h3>
            <p className="font-light text-slate-400">
              Compute quotas are tiered based on department budgets and the business value density of the initiative:
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="bg-[#0a0c10] p-3 rounded-xl border border-white/5">
                <span className="block font-mono text-[10px] text-indigo-400 font-bold uppercase">Gemini 2.5 Flash</span>
                <span className="block text-[11px] text-slate-400 mt-1">High throughput. Tier 1 SLA. Assigned to chat, summaries, and vision.</span>
              </div>
              <div className="bg-[#0a0c10] p-3 rounded-xl border border-white/5">
                <span className="block font-mono text-[10px] text-emerald-400 font-bold uppercase">Gemini 2.5 Pro</span>
                <span className="block text-[11px] text-slate-400 mt-1">Advanced reasoning. High cost. Assigned to analytics, coding, and large doc trees.</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display font-semibold text-white flex items-center gap-2">
              <FileText className="h-4.5 w-4.5 text-indigo-400" /> 3. Review Lifecycle Phases
            </h3>
            <p className="font-light text-slate-400">
              Every submitted project is systematically tracked using our 4-phase governance pipeline:
            </p>
            <ol className="list-decimal pl-5 font-light text-slate-400 space-y-1">
              <li><strong className="text-slate-200">Pre-screening:</strong> Automatic compliance triggers verify credentials, baseline safety flags, and complete details.</li>
              <li><strong className="text-slate-200">Governance Review:</strong> Manual audit by the Corporate Board to evaluate volume, token consumption, and budget constraints.</li>
              <li><strong className="text-slate-200">Security Verification:</strong> Validation that no un-encrypted PII is processed.</li>
              <li><strong className="text-slate-200">Board Verdict:</strong> Final state transitions to either Approved (sandbox ready), changes_requested, or Rejected.</li>
            </ol>
          </div>

        </div>

        <div className="mt-8 pt-4 border-t border-white/5 flex justify-end">
          <button
            id="btn-close-specs-cta"
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-xs font-semibold px-6 py-2.5 rounded-xl transition-all cursor-pointer"
          >
            Acknowledge Guidelines
          </button>
        </div>
      </motion.div>
    </div>
  );
}
