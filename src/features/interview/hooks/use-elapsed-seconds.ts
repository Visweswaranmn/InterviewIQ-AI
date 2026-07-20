import { useEffect, useState } from 'react';

/**
 * Ticks once per second, returning seconds elapsed since `startedAt` (epoch ms).
 * Pass `running=false` to freeze the value (e.g. once the interview ends).
 */
export function useElapsedSeconds(
  startedAt: number | null,
  running = true,
): number {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (startedAt == null) {
      setElapsed(0);
      return;
    }
    const tick = () => setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    tick();
    if (!running) return;
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startedAt, running]);

  return elapsed;
}
