import { useState, useEffect } from 'react';

/**
 * Tracks the scroll percentage of the current page / article
 * @returns {number} progress percentage from 0 to 100
 */
export function useReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const currentScroll = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (scrollHeight > 0) {
        const percentage = Math.min(100, Math.max(0, (currentScroll / scrollHeight) * 100));
        setProgress(percentage);
      }
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return progress;
}
