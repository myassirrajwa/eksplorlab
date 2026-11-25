import { useEffect, useRef } from 'react';

/** Memanggil callback tiap frame (≈60fps) dengan delta waktu dalam detik. */
export function useAnimationFrame(callback: (dt: number, t: number) => void, running = true) {
  const cb = useRef(callback);
  cb.current = callback;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const start = last;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cb.current(dt, (now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}
