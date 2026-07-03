import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Database, X, CheckCircle2, AlertTriangle, Key, ArrowRight, Info, Copy, Check } from 'lucide-react';

interface SupabaseModalProps {
  onClose: () => void;
  status: {
    enabled: boolean;
    connected: boolean;
    tables_exist: boolean;
    error_message: string | null;
    url: string | null;
    schema: string;
  } | null;
  onRefresh: () => void;
}

export default function SupabaseModal({ onClose, status, onRefresh }: SupabaseModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopySchema = () => {
    if (!status?.schema) return;
    navigator.clipboard.writeText(status.schema);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="supabase-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#06080c]/80 backdrop-blur-sm"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="bg-[#0d1117] border border-white/10 w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden relative z-10 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-emerald-950/20 to-indigo-950/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-sans font-semibold text-lg text-white">Supabase Integration</h2>
              <p className="text-xs text-slate-400 font-mono">Persistent Database Connectivity State</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Status Alert Badge */}
          {status?.enabled && status?.connected && status?.tables_exist ? (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-emerald-400 text-sm">Supabase Database Fully Active</h3>
                <p className="text-xs text-emerald-200/80 mt-1 leading-relaxed">
                  Your Python backend is successfully connected and authenticating to your Supabase project. All users and proposal registries are persistently synchronized with live PostgreSQL tables.
                </p>
              </div>
            </div>
          ) : status?.enabled && status?.connected && !status?.tables_exist ? (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3 animate-pulse">
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-400 text-sm">Database Connected (No Tables Found)</h3>
                <p className="text-xs text-amber-200/80 mt-1 leading-relaxed">
                  Connection established to {status.url}, but the required tables (<span className="font-mono text-white text-[11px]">users</span> and <span className="font-mono text-white text-[11px]">submissions</span>) were not found. Please run the SQL migration schema below in your Supabase SQL Editor to activate.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-900 border border-white/5 rounded-xl flex items-start gap-3">
              <Info className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-indigo-300 text-sm">Offline Sandbox Fallback Enabled</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  The application is running in fully interactive in-memory sandbox mode. All modifications are persisted to local storage so you can test features seamlessly before connecting your database.
                </p>
              </div>
            </div>
          )}

          {/* Setup Instructions */}
          <div className="space-y-4">
            <h3 className="font-sans font-semibold text-sm text-white flex items-center gap-2">
              <Key className="h-4 w-4 text-indigo-400" />
              Step 1: Set Environment Variables
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Add your Supabase credentials through the AI Studio **Settings &gt; Secrets** menu or define them directly inside your <span className="font-mono text-indigo-300 bg-white/5 px-1 py-0.5 rounded">.env</span> file:
            </p>
            <div className="bg-[#06080c] rounded-lg p-3.5 border border-white/5 font-mono text-xs text-indigo-200 space-y-1">
              <div>SUPABASE_URL=<span className="text-emerald-400">"https://your-project-id.supabase.co"</span></div>
              <div>SUPABASE_KEY=<span className="text-emerald-400">"your-service-role-or-anon-key"</span></div>
            </div>
          </div>

          {/* Database SQL Editor Action */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-sans font-semibold text-sm text-white flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-400" />
                Step 2: Initialize SQL Schema
              </h3>
              <button
                onClick={handleCopySchema}
                className="flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy SQL'}
              </button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Open your **Supabase Dashboard &gt; SQL Editor**, create a new query, paste the schema script below, and click **Run**. This will create the required relational structures and Row Level Security permissions.
            </p>
            <div className="relative">
              <pre className="bg-[#06080c] rounded-lg p-4 border border-white/5 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-60 leading-relaxed select-all">
                {status?.schema || `-- SQL Schema is being generated...`}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/5 bg-[#0a0c10] flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
            <span>Status checks run in real-time</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onRefresh}
              className="px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Test Connection
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Close Panel
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
