import { useEffect, useState } from 'react';

/** `flag`, but only turns on after it stays true for `delayMs` (avoids loader flashes). */
export function useDelayedFlag(flag: boolean, delayMs = 250): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!flag) {
      setVisible(false);
      return undefined;
    }
    const timer = setTimeout(() => setVisible(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs, flag]);

  return flag && visible;
}
