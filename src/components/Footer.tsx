import React from 'react';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateSection }) => {
  return (
    <footer className="bg-[#FAFAFA] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
        <div>
          <span className="font-display font-semibold text-slate-900">API Security Lab</span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span>Muhammed Abdulazeez · Personal Security Research Portfolio · PortSwigger API Testing Track</span>
        </div>

        <div className="flex items-center gap-5">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('overview');
            }}
            className="hover:text-slate-900 transition-colors"
          >
            Overview
          </a>
          <a
            href="#curriculum"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('curriculum');
            }}
            className="hover:text-slate-900 transition-colors"
          >
            All 4 Labs
          </a>
          <a
            href="#dossier"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('dossier');
            }}
            className="hover:text-slate-900 transition-colors"
          >
            Active Dossier
          </a>
        </div>
      </div>
    </footer>
  );
};
