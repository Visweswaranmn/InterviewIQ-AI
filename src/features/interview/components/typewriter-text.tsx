import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface TypewriterTextProps {
  text: string;
  animate?: boolean; // false or reduced-motion → whole thing shows at once
  onTick?: () => void; // fires as it reveals, so the view can stay scrolled
}

// Reveals text a chunk at a time for that "typing" feel. Respects
// prefers-reduced-motion and only runs when asked, so an already-finished
// transcript just appears.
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
