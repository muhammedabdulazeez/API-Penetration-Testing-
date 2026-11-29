import React from 'react';
import { CheckCircle2, Clock, ArrowUpRight, Maximize2 } from 'lucide-react';
import { LabEntry } from '../data/labsData';

interface LabCurriculumMatrixProps {
  labs: LabEntry[];
  selectedLabId: string;
  onSelectLab: (labId: string) => void;
  onOpenLightbox: (url: string, title: string, caption: string) => void;
}

export const LabCurriculumMatrix: React.FC<LabCurriculumMatrixProps> = ({
  labs,
  selectedLabId,
  onSelectLab,
  onOpenLightbox,
}) => {
  return (
    <section id="curriculum" className="py-12 sm:py-16 border-b border-slate-200 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-orange-600 mb-1.5">
              01. API Testing Curriculum
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              All Four PortSwigger Labs on One Page
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl">
              Labs 01 through 04 are all complete with deduplicated Burp Suite captures, clear first-person walkthroughs, and interactive sandboxes.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenLightbox(
                '/assets/aistudio/Screenshot_From_2026-11-29_05-45-32_cbe1a129.png',
                'PortSwigger API Testing Learning Path',
                'PortSwigger Web Security Academy API Testing track overview covering the four documented labs.'
              )
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            <Maximize2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>View Academy Path Capture</span>
          </button>
        </div>

        {/* 4-Lab Unified Index Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {labs.map((lab) => {
            const isSelected = lab.id === selectedLabId;
            const isSolved = lab.status === 'solved';

            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => onSelectLab(lab.id)}
                className={`text-left p-5 rounded-xl border transition-all flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
                  isSelected
                    ? 'bg-white border-slate-900 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center justify-between gap-2 text-xs mb-3">
                    <span className="font-mono font-semibold text-slate-500 tabular-nums">
                      Lab {lab.number}
                    </span>
                    {isSolved ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Solved</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Queued</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-base font-semibold text-slate-900 leading-snug">
                    {lab.title}
                  </h3>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    <span>{lab.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{lab.category}</span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                  <span className={isSelected ? 'text-orange-600 font-semibold' : 'text-slate-600'}>
                    {isSelected ? 'Active View' : isSolved ? 'Inspect Dossier' : 'Preview Scope'}
                  </span>
                  <ArrowUpRight
                    className={`w-3.5 h-3.5 ${isSelected ? 'text-orange-600' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
