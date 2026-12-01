import { useCallback, useEffect, useRef, useState } from 'react';

export function useCountdown(onFinish: () => void) {
  const [count, setCount] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cancelCountdown = useCallback(() => {
    clearTimer();
    setCount(null);
  }, [clearTimer]);

  const startCountdown = useCallback(
    (seconds: number = 3) => {
      clearTimer();
      setCount(seconds);
    },
    [clearTimer]
  );

  useEffect(() => {
    if (count === null) return;

    if (count <= 0) {
      setCount(null);
      onFinishRef.current();
      return;
    }

    timerRef.current = window.setTimeout(() => {
      setCount((prev) => (prev !== null ? prev - 1 : null));
    }, 950);

    return () => clearTimer();
  }, [count, clearTimer]);

  return {
    count: count !== null && count > 0 ? count : null,
    isCounting: count !== null && count > 0,
    startCountdown,
    cancelCountdown,
  };
}
