import { useEffect, useRef } from 'react';

/**
 * A custom hook to detect user inactivity.
 * @param onIdle - Callback function to call when the user is idle.
 * @param timeout - The inactivity timeout in milliseconds.
 */
export const useIdleTimer = (onIdle: () => void, timeout: number) => {
  const timeoutIdRef = useRef<number | null>(null);

  const resetTimer = () => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }
    timeoutIdRef.current = window.setTimeout(onIdle, timeout);
  };

  const handleEvent = () => {
    resetTimer();
  };

  useEffect(() => {
    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];
    
    // Start the timer on mount
    resetTimer();

    events.forEach(event => {
      window.addEventListener(event, handleEvent, { passive: true });
    });

    // Cleanup function
    return () => {
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, handleEvent);
      });
    };
  }, [onIdle, timeout]); // Re-run effect if onIdle or timeout changes
  
  return { resetTimer };
};
