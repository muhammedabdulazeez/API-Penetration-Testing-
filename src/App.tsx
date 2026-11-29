import { useState } from 'react';
import { API_TESTING_LABS } from './data/labsData';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { LabCurriculumMatrix } from './components/LabCurriculumMatrix';
import { DossierPageId, LabDossier } from './components/LabDossier';
import { LightboxItem, ScreenshotLightbox } from './components/ScreenshotLightbox';
import { Footer } from './components/Footer';

export default function App() {
  const [selectedLabId, setSelectedLabId] = useState<string>('lab-04');
  const [activePage, setActivePage] = useState<DossierPageId>('brief');
  const [lightboxItem, setLightboxItem] = useState<LightboxItem | null>(null);
  const [lightboxStepIdx, setLightboxStepIdx] = useState<number | null>(null);

  const selectedLab =
    API_TESTING_LABS.find((lab) => lab.id === selectedLabId) ?? API_TESTING_LABS[0];

  const activeSolvedLabId = selectedLab.status === 'solved' ? selectedLab.id : 'lab-04';
  const activeSteps = selectedLab.evidenceSteps;

  const scrollToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTopNav = (sectionId: string) => {
    if (sectionId === 'sandbox') {
      setSelectedLabId(activeSolvedLabId);
      setActivePage('sandbox');
      setTimeout(() => scrollToElement('dossier'), 40);
      return;
    }
    if (sectionId === 'remediation') {
      setSelectedLabId(activeSolvedLabId);
      setActivePage('remediation');
      setTimeout(() => scrollToElement('dossier'), 40);
      return;
    }
    if (sectionId === 'dossier') {
      setSelectedLabId(activeSolvedLabId);
      setTimeout(() => scrollToElement('dossier'), 40);
      return;
    }
    scrollToElement(sectionId);
  };

  const handleExportReadme = () => {
    setSelectedLabId(activeSolvedLabId);
    setActivePage('export');
    setTimeout(() => scrollToElement('dossier'), 40);
  };

  const handleLaunchSandbox = () => {
    setSelectedLabId('lab-04');
    setActivePage('sandbox');
    setTimeout(() => scrollToElement('dossier'), 40);
  };

  const handleInspectWalkthrough = () => {
    setSelectedLabId('lab-04');
    setActivePage('walkthrough');
    setTimeout(() => scrollToElement('dossier'), 40);
  };

  const handleSelectLab = (labId: string) => {
    setSelectedLabId(labId);
    const target = API_TESTING_LABS.find((l) => l.id === labId);
    if (target?.status === 'solved') {
      setActivePage('brief');
    }
    setTimeout(() => scrollToElement('dossier'), 40);
  };

  const handleOpenLightbox = (
    url: string,
    title: string,
    caption: string,
    stepIndex?: number
  ) => {
    setLightboxItem({ url, title, caption });
    setLightboxStepIdx(typeof stepIndex === 'number' ? stepIndex : null);
  };

  const handlePrevLightbox = () => {
    if (lightboxStepIdx === null || lightboxStepIdx <= 0) return;
    const prevIdx = lightboxStepIdx - 1;
    const step = activeSteps[prevIdx];
    setLightboxStepIdx(prevIdx);
    setLightboxItem({
      url: step.screenshotUrl,
      title: `Step ${String(step.stepNumber).padStart(2, '0')} — ${step.title}`,
      caption: step.caption,
    });
  };

  const handleNextLightbox = () => {
    if (lightboxStepIdx === null || lightboxStepIdx >= activeSteps.length - 1) return;
    const nextIdx = lightboxStepIdx + 1;
    const step = activeSteps[nextIdx];
    setLightboxStepIdx(nextIdx);
    setLightboxItem({
      url: step.screenshotUrl,
      title: `Step ${String(step.stepNumber).padStart(2, '0')} — ${step.title}`,
      caption: step.caption,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#111827]">
      <TopBar onNavigateSection={handleTopNav} onExportReadme={handleExportReadme} />

      <main className="flex-1">
        <HeroSection
          onLaunchSandbox={handleLaunchSandbox}
          onInspectWalkthrough={handleInspectWalkthrough}
          onOpenLightbox={(url, title, caption) => handleOpenLightbox(url, title, caption)}
        />

        <LabCurriculumMatrix
          labs={API_TESTING_LABS}
          selectedLabId={selectedLabId}
          onSelectLab={handleSelectLab}
          onOpenLightbox={(url, title, caption) => handleOpenLightbox(url, title, caption)}
        />

        <LabDossier
          lab={selectedLab}
          activePage={activePage}
          onChangePage={setActivePage}
          onSelectLab={handleSelectLab}
          onOpenLightbox={handleOpenLightbox}
        />
      </main>

      <Footer onNavigateSection={handleTopNav} />

      <ScreenshotLightbox
        item={lightboxItem}
        onClose={() => {
          setLightboxItem(null);
          setLightboxStepIdx(null);
        }}
        onPrev={lightboxStepIdx !== null ? handlePrevLightbox : undefined}
        onNext={lightboxStepIdx !== null ? handleNextLightbox : undefined}
        hasPrev={lightboxStepIdx !== null && lightboxStepIdx > 0}
        hasNext={lightboxStepIdx !== null && lightboxStepIdx < activeSteps.length - 1}
      />
    </div>
  );
}
