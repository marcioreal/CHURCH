"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// Instancia de Lenis expuesta para que los enlaces internos usen su scrollTo.
declare global {
  interface Window {
    lenisScroll?: Lenis;
  }
}

// Scroll suave con Lenis. Si el visitante tiene activado "reducir movimiento",
// no se activa y el scroll queda nativo.
export default function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let frame = 0;

    const loop = (time: number) => {
      lenis?.raf(time);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (lenis) return;
      lenis = new Lenis({ duration: 1.2 });
      window.lenisScroll = lenis;
      frame = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      lenis?.destroy();
      lenis = null;
      window.lenisScroll = undefined;
    };

    const sync = () => (media.matches ? stop() : start());

    sync();
    media.addEventListener("change", sync);

    return () => {
      media.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return null;
}
