import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Terminal, Maximize2 } from 'lucide-react';
import { API_TESTING_LABS } from '../data/labsData';

interface HeroSectionProps {
  onLaunchSandbox: () => void;
  onInspectWalkthrough: () => void;
  onOpenLightbox: (url: string, title: string, caption: string) => void;
}

const HERO_FRAMES = [
  {
    id: 'lab4-solved',
    label: '01 · Lab 04 Solved',
    url: '/assets/aistudio/Screenshot_From_2026-11-29_19-34-28_08a354f3.png',
    title: 'Lab 04 Solved — Administrator Panel User Deletion',
    caption: 'Extracted administrator reset_token via %26field=reset_token, signed in, and deleted carlos.',
  },
  {
    id: 'lab4-token',
    label: '02 · %26field=reset_token',
    url: '/assets/aistudio/Screenshot_From_2026-11-29_19-30-11_1c4fe707.png',
    title: 'Server-Side Query Pollution in Repeater',
    caption: 'POST /forgot-password with username=administrator%26field=reset_token returned live reset token JSON.',
  },
  {
    id: 'lab3-solved',
    label: '03 · Lab 03 Solved',
    url: '/assets/aistudio/Screenshot_From_2026-11-29_17-34-30_7417567a.png',
    title: 'Lab 03 Solved — Mass Assignment Confirmation',
    caption: 'Bound chosen_discount.percentage = 100 in POST /api/checkout to complete $0.00 jacket order.',
  },
  {
    id: 'lab2-solved',
    label: '04 · Lab 02 Solved',
    url: '/assets/aistudio/Screenshot_From_2026-11-29_17-11-07_8b4f6d51.png',
    title: 'Lab 02 Solved — $0.00 Order Confirmation',
    caption: 'Purchased Lightweight "l33t" Leather Jacket for $0.00 via unused PATCH /api/products/1/price endpoint.',
  },
  {
    id: 'lab1-solved',
    label: '05 · Lab 01 Solved',
    url: '/assets/aistudio/Screenshot_From_2026-11-29_05-45-06_cdb6f0b9.png',
    title: 'Lab 01 Solved — /my-account Confirmation',
    caption: 'Deleted carlos using exposed REST API documentation at /api/.',
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onLaunchSandbox,
  onInspectWalkthrough,
  onOpenLightbox,
}) => {
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const currentFrame = HERO_FRAMES[activeFrameIdx];

  const totalLabs = API_TESTING_LABS.length;
  const solvedLabs = API_TESTING_LABS.filter((l) => l.status === 'solved').length;
  const totalCaptures = API_TESTING_LABS.reduce((sum, l) => sum + l.evidenceSteps.length, 0);
  const totalEndpoints = API_TESTING_LABS.reduce((sum, l) => sum + l.discoveredEndpoints.length, 0);
  const lab4Steps = API_TESTING_LABS.find((l) => l.id === 'lab-04')?.evidenceSteps.length ?? 24;

  return (
    <section id="overview" className="pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 2-Column Split Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Typography & CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-4">
                <span className="font-semibold text-slate-900">Muhammed Abdulazeez</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{solvedLabs} of {totalLabs} Labs Solved</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>PortSwigger API Testing Track</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] max-w-xl">
                API Penetration Testing & Interactive Lab Repository
              </h1>

              <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                My personal security research portfolio documenting all four completed PortSwigger API Testing labs on a single interactive page—combining my first-hand Burp Suite HTTP/2 walkthroughs, deduplicated request captures, and playable lab sandboxes.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onLaunchSandbox}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
              >
                <Terminal className="w-4 h-4" aria-hidden="true" />
                <span>Launch Lab 04 Sandbox</span>
              </button>

              <button
                type="button"
                onClick={onInspectWalkthrough}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              >
                <span>Read {lab4Steps}-Step Walkthrough</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Proof Frame */}
          <div className="lg:col-span-6 flex flex-col bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {HERO_FRAMES.map((frame, idx) => (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setActiveFrameIdx(idx)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeFrameIdx === idx
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {frame.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(currentFrame.url, currentFrame.title, currentFrame.caption)
                }
                aria-label="Expand screenshot"
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            <div className="relative flex-1 min-h-[260px] sm:min-h-[310px] bg-slate-900 overflow-hidden group">
              <img
                src={currentFrame.url}
                alt={currentFrame.title}
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(currentFrame.url, currentFrame.title, currentFrame.caption)
                }
                className="w-full h-full object-cover object-top cursor-zoom-in transition-transform duration-200 group-hover:scale-[1.01]"
              />
            </div>

            <div className="px-4 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-600 line-clamp-1">{currentFrame.caption}</p>
              <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                {activeFrameIdx + 1} / {HERO_FRAMES.length}
              </span>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Metric Strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="text-xs font-medium text-slate-500">Curriculum Progress</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {solvedLabs} of {totalLabs} Labs Solved
            </div>
            <div className="mt-0.5 text-xs text-slate-500">100% complete · Labs 01–04</div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Documented Evidence</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {totalCaptures} Unique Captures
            </div>
            <div className="mt-0.5 text-xs text-slate-500">Deduplicated Browser + Burp Pro</div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Attack Surface Mapped</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {totalEndpoints} REST Endpoints
            </div>
            <div className="mt-0.5 text-xs text-slate-500 font-mono">/api/user · /api/checkout · /forgot-password</div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Primary Classification</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              CWE-284 · 915 · 20
            </div>
            <div className="mt-0.5 text-xs text-slate-500">Access Control, Mass Assignment &amp; SSPP</div>
          </div>
        </div>
      </div>
    </section>
  );
};
