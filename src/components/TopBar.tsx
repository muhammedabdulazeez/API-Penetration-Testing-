import React from 'react';
import { Download } from 'lucide-react';

interface TopBarProps {
  onNavigateSection: (sectionId: string) => void;
  onExportReadme: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onNavigateSection, onExportReadme }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAFAFA]/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element brand wordmark */}
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('overview');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded"
        >
          API Security Lab
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Primary navigation">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('overview');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            Overview
          </a>
          <a
            href="#curriculum"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('curriculum');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            All 4 Labs
          </a>
          <a
            href="#dossier"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('dossier');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            Active Dossier
          </a>
          <a
            href="#sandbox"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('sandbox');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            Live Sandbox
          </a>
          <a
            href="#remediation"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('remediation');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            Payloads & Fix
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportReadme}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-orange-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export README</span>
          </button>
        </div>
      </div>
    </header>
  );
};
