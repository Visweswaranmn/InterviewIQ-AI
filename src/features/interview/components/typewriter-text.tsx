import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface TypewriterTextProps {
  text: string;
  /** When false (or reduced-motion), the full text renders immediately. */
  animate?: boolean;
  /** Called once the reveal finishes (used to keep the view scrolled). */
  onTick?: () => void;
}

/**
 * Reveals text one chunk at a time for a "typing" effect. Honors
 * `prefers-reduced-motion` and only animates when asked, so completed
 * transcripts render instantly.
 */
export function TypewriterText({ text, animate = true, onTick }: TypewriterTextProps) {
  const reduceMotion = useReducedMotion();
  const shouldAnimate = animate && !reduceMotion;
  const [count, setCount] = useState(shouldAnimate ? 0 : text.length);

  useEffect(() => {
    if (!shouldAnimate) {
      setCount(text.length);
      return;
    }
    setCount(0);
    // Reveal a few characters per tick so long replies don't drag.
    const step = Math.max(1, Math.round(text.length / 90));
    const interval = setInterval(() => {
      setCount((current) => {
        const next = Math.min(current + step, text.length);
        if (next >= text.length) clearInterval(interval);
        return next;
      });
      onTick?.();
    }, 18);
    return () => clearInterval(interval);
    // Re-run only when the text identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, shouldAnimate]);

  return <span className="whitespace-pre-wrap">{text.slice(0, count)}</span>;
}
