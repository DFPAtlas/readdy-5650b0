import { useState, useCallback, useEffect, useRef } from 'react';
import type { TourStep } from '@/types/help';

interface GuidedTourProps {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
  steps: TourStep[];
  tourTitle: string;
}

export default function GuidedTour({ open, onClose, onComplete, steps, tourTitle }: GuidedTourProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [placement, setPlacement] = useState<'top' | 'bottom'>('bottom');
  const tooltipRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);

  const totalSteps = steps.length;
  const currentStep = steps[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === totalSteps - 1;

  const updatePosition = useCallback(() => {
    if (!currentStep || !open) return;

    const target = document.querySelector(currentStep.targetSelector);
    if (!target) {
      setPlacement('bottom');
      setPosition({ top: 120, left: window.innerWidth / 2 - 180 });
      return;
    }

    const rect = target.getBoundingClientRect();
    const tooltipWidth = 360;
    const tooltipHeight = 200;
    const gap = 12;

    let top: number;
    let left: number;
    let newPlacement: 'top' | 'bottom' = 'bottom';

    // Calculate horizontal position
    left = Math.max(16, rect.left + rect.width / 2 - tooltipWidth / 2);
    left = Math.min(left, window.innerWidth - tooltipWidth - 16);

    // Decide vertical placement
    if (rect.bottom + tooltipHeight + gap > window.innerHeight) {
      // Place above
      top = rect.top - tooltipHeight - gap;
      newPlacement = 'top';
    } else {
      // Place below
      top = rect.bottom + gap;
      newPlacement = 'bottom';
    }

    // Ensure tooltip isn't off-screen vertically
    top = Math.max(16, Math.min(top, window.innerHeight - tooltipHeight - 16));

    setPosition({ top, left });
    setPlacement(newPlacement);
  }, [currentStep, open]);

  useEffect(() => {
    if (!open) return;

    // Initial position after DOM settles
    const timeout = setTimeout(updatePosition, 150);

    const handleScroll = () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(updatePosition);
    };

    const handleResize = () => updatePosition();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [open, updatePosition]);

  // Scroll target into view when step changes
  useEffect(() => {
    if (!open || !currentStep) return;
    const target = document.querySelector(currentStep.targetSelector);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(updatePosition, 200);
  }, [currentStepIndex, open, currentStep, updatePosition]);

  const handleNext = useCallback(() => {
    if (isLast) {
      onComplete();
    } else {
      setCurrentStepIndex(prev => prev + 1);
    }
  }, [isLast, onComplete]);

  const handleBack = useCallback(() => {
    setCurrentStepIndex(prev => Math.max(0, prev - 1));
  }, []);

  const handleSkip = useCallback(() => {
    onClose();
  }, [onClose]);

  // Keyboard
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { handleSkip(); return; }
      if (e.key === 'ArrowRight') { handleNext(); return; }
      if (e.key === 'ArrowLeft' && !isFirst) { handleBack(); return; }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, handleSkip, handleNext, handleBack, isFirst]);

  if (!open || !currentStep) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/30 z-40" onClick={handleSkip} />

      {/* Target highlight ring */}
      <div
        className="fixed z-50 pointer-events-none transition-all duration-300"
        style={{
          top: position.top,
          left: position.left,
        }}
      >
        <div
          ref={tooltipRef}
          className="relative bg-background-50 rounded-xl shadow-lg border border-background-200 p-0 overflow-hidden pointer-events-auto w-[360px]"
          style={{ animation: 'tourSlideIn 0.3s ease-out' }}
        >
          {/* Step indicator bar */}
          <div className="flex h-1 bg-background-200">
            {steps.map((_, idx) => (
              <div
                key={idx}
                className={`flex-1 transition-colors duration-300 ${
                  idx < currentStepIndex ? 'bg-accent-500' :
                  idx === currentStepIndex ? 'bg-accent-500' :
                  'bg-transparent'
                }`}
              />
            ))}
          </div>

          {/* Content */}
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-foreground-400 uppercase tracking-wider">
                Step {currentStep.step} of {totalSteps}
              </p>
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs text-foreground-400 hover:text-foreground-600 cursor-pointer whitespace-nowrap"
              >
                Exit
              </button>
            </div>

            <h3 className="font-heading text-base font-semibold text-foreground-950 mb-2">{currentStep.title}</h3>
            <p className="text-sm text-foreground-600 leading-relaxed">{currentStep.description}</p>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-background-100 bg-background-50">
            <button
              type="button"
              onClick={handleBack}
              disabled={isFirst}
              className={`text-sm font-medium cursor-pointer whitespace-nowrap transition-colors ${
                isFirst ? 'text-foreground-300 cursor-not-allowed' : 'text-foreground-600 hover:text-foreground-800'
              }`}
            >
              <i className="ri-arrow-left-line mr-1" /> Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1 px-4 py-1.5 bg-accent-500 text-background-50 text-sm font-medium rounded-lg hover:bg-accent-600 cursor-pointer whitespace-nowrap transition-colors"
            >
              {isLast ? 'Done' : 'Next'} {!isLast && <i className="ri-arrow-right-line" />}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes tourSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}