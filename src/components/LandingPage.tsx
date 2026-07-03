import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Cpu, ShieldCheck, ArrowRight, Activity, Clock, CheckCircle2 } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onOpenSpecs: () => void;
}

export default function LandingPage({ onGetStarted, onOpenSpecs }: LandingPageProps) {
  return (
    <div id="landing-container" className="min-h-screen bg-[#0a0c10] text-slate-200 relative overflow-hidden flex flex-col">
      {/* Background radial gradients for ambient glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header id="landing-header" className="border-b border-white/5 bg-[#0d1117]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center shadow-lg">
              <Cpu className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-xl tracking-tight text-white">CAP <span className="text-indigo-400">CORPORATE AI</span></span>
              <span className="block text-[10px] font-mono text-slate-500 tracking-wider">SUBMISSION PORTAL</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              id="btn-specs-header"
              onClick={onOpenSpecs}
              className="text-slate-400 hover:text-white font-sans text-sm font-medium transition-colors cursor-pointer"
            >
              Governance Guidelines
            </button>
            <button
              id="btn-login-header"
              onClick={onGetStarted}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-sm font-medium px-5 py-2.5 rounded-lg shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
            >
              Access Portal
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main id="landing-main" className="flex-1 flex flex-col justify-center max-w-7xl mx-auto px-6 py-12 md:py-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column - Content */}
          <div className="lg:col-span-7 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-900/40 text-indigo-400 text-xs font-mono"
            >
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>FY26 ENTERPRISE GOVERNANCE ENGINE ACTIVE</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display font-bold text-4xl md:text-5xl lg:text-6xl tracking-tight text-white leading-tight"
            >
              Accelerate Innovation with Verified <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400">Enterprise AI</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-slate-400 text-base md:text-lg max-w-xl font-sans font-light leading-relaxed"
            >
              The unified internal pipeline for registering corporate AI projects, securing authorized Gemini API resource quotas, and tracking governance reviews through transparent timelines.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 pt-4"
            >
              <button
                id="landing-cta-get-started"
                onClick={onGetStarted}
                className="group bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-medium px-8 py-4 rounded-xl shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 text-base cursor-pointer"
              >
                Enter Portal 
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                id="landing-cta-specs"
                onClick={onOpenSpecs}
                className="bg-[#0d1117] hover:bg-[#0d1117]/80 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 font-sans font-medium px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-base cursor-pointer"
              >
                Governance Standards
              </button>
            </motion.div>
          </div>

          {/* Right Column - Tech/Visual Card Grid */}
          <div className="lg:col-span-5 relative">
            <div className="absolute inset-0 bg-indigo-500/5 rounded-3xl filter blur-xl pointer-events-none" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="bg-[#0d1117]/60 backdrop-blur-sm border border-white/5 p-8 rounded-3xl shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-6">
                <div>
                  <span className="text-xs font-mono text-indigo-400 uppercase tracking-wider">Corporate Audit Stat</span>
                  <h3 className="font-display font-semibold text-lg text-white">System Health & Throughput</h3>
                </div>
                <Activity className="h-5 w-5 text-indigo-400 animate-pulse" />
              </div>

              {/* Grid Indicators */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0a0c10]/80 p-4 rounded-xl border border-white/5">
                  <span className="block text-xs font-mono text-slate-500 mb-1">PROPOSALS SUBMITTED</span>
                  <span className="font-display font-bold text-2xl text-white">142</span>
                  <span className="block text-[10px] text-emerald-400 mt-1 font-sans">Active Sandbox Trials</span>
                </div>

                <div className="bg-[#0a0c10]/80 p-4 rounded-xl border border-white/5">
                  <span className="block text-xs font-mono text-slate-500 mb-1">AVG. REVIEW CYCLE</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span className="font-display font-bold text-2xl text-white">48h</span>
                  </div>
                  <span className="block text-[10px] text-indigo-400 mt-1 font-sans">SLA Commitment</span>
                </div>

                <div className="bg-[#0a0c10]/80 p-4 rounded-xl border border-white/5 col-span-2 flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-mono text-slate-500 mb-1">GOVERNANCE RATE</span>
                    <span className="font-display font-bold text-2xl text-emerald-400">98.4%</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-emerald-950/40 px-2.5 py-1.5 rounded-lg border border-emerald-900/40">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs font-sans text-emerald-400 font-medium">Compliance Approved</span>
                  </div>
                </div>
              </div>

              {/* Mini Workflow Status Track */}
              <div className="mt-6 pt-6 border-t border-white/5 space-y-3">
                <span className="block text-xs font-mono text-slate-500">INITIATIVE LIFECYCLE TIMELINE</span>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-5 w-5 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                    <div className="h-6 w-[2px] bg-emerald-500" />
                    <div className="h-5 w-5 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                    <div className="h-6 w-[2px] bg-slate-700" />
                    <div className="h-5 w-5 rounded-full bg-indigo-950 border border-indigo-500 flex items-center justify-center animate-pulse">
                      <div className="h-2 w-2 rounded-full bg-indigo-400" />
                    </div>
                  </div>
                  <div className="space-y-4 text-xs font-sans">
                    <div className="pt-0.5">
                      <p className="font-medium text-slate-300">Phase 1: Project Submitted</p>
                      <p className="text-slate-500">Proposal recorded and department authenticated.</p>
                    </div>
                    <div className="pt-1.5">
                      <p className="font-medium text-slate-300">Phase 2: Pre-Screening Passed</p>
                      <p className="text-slate-500">Security checks completed. Budget alignment validated.</p>
                    </div>
                    <div className="pt-1.5">
                      <p className="font-medium text-slate-200">Phase 3: Active Governance Review</p>
                      <p className="text-slate-400 font-medium"> Sarah Jenkins reviewing API quota allocation.</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer id="landing-footer" className="border-t border-white/5 bg-[#0d1117] py-8 text-center text-slate-500 text-xs font-sans mt-auto">
        <p>© 2026 CAP Global Inc. Corporate AI Governance Board. All rights reserved.</p>
        <p className="mt-1 text-slate-600 font-mono">Confidential System // For Authorized Personnel Only</p>
      </footer>
    </div>
  );
}
