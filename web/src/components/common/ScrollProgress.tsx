import { useEffect, useState, type RefObject } from 'react';

export interface ScrollProgressProps {
  targetRef?: RefObject<HTMLElement | null>;
}

export function ScrollProgress({ targetRef }: ScrollProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const target = targetRef?.current;
      if (target) {
        const rect = target.getBoundingClientRect();
        const total = Math.max(1, target.offsetHeight - window.innerHeight);
        const scrolled = Math.min(Math.max(0, -rect.top), total);
        setProgress(Math.round((scrolled / total) * 100));
        return;
      }

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const ratio = Math.min(Math.max(0, window.scrollY / docHeight), 1);
      setProgress(Math.round(ratio * 100));
    };

    const handleScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [targetRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3px] bg-transparent"
    >
      <div
        className="h-full bg-lime transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export default ScrollProgress;
