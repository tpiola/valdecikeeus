"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Scroll suave (Lenis) só em desktop com ponteiro fino e sem motion reduzido.
 * Pausa sozinho quando algum modal trava o body (overflow: hidden).
 * Também alimenta a barra de progresso de leitura (.progress-bar).
 */
export default function SmoothScroll() {
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".progress-bar");
    const setProgress = () => {
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let lenis: Lenis | null = null;
    let raf = 0;
    let observer: MutationObserver | null = null;

    if (!reduce && fine) {
      lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -80 } });
      const loop = (t: number) => {
        lenis?.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      observer = new MutationObserver(() => {
        if (!lenis) return;
        if (document.body.style.overflow === "hidden") lenis.stop();
        else lenis.start();
      });
      observer.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    }

    setProgress();
    window.addEventListener("scroll", setProgress, { passive: true });
    window.addEventListener("resize", setProgress, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      lenis?.destroy();
      window.removeEventListener("scroll", setProgress);
      window.removeEventListener("resize", setProgress);
    };
  }, []);

  return null;
}
