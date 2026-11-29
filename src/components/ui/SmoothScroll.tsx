"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";

/**
 * Camada de movimento global (desktop com ponteiro fino, sem motion reduzido):
 * - Lenis (scroll suave), pausado quando um modal trava o body
 * - Cursor seguidor com rótulo em áreas [data-cursor]
 * - Botões magnéticos [data-magnetic]
 * - Marquees inclinam conforme a velocidade do scroll
 * Em qualquer dispositivo: barra de progresso de leitura.
 * Tudo em um único rAF, escrevendo só transform/translate.
 */
export default function SmoothScroll() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".progress-bar");
    const setProgress = () => {
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    setProgress();
    window.addEventListener("scroll", setProgress, { passive: true });
    window.addEventListener("resize", setProgress, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !fine) {
      return () => {
        window.removeEventListener("scroll", setProgress);
        window.removeEventListener("resize", setProgress);
      };
    }

    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -80 } });
    const observer = new MutationObserver(() => {
      if (document.body.style.overflow === "hidden") lenis.stop();
      else lenis.start();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["style"] });

    const cursor = cursorRef.current;
    const label = labelRef.current;
    const pos = { x: -100, y: -100, tx: -100, ty: -100 };
    let mag: HTMLElement | null = null;
    const magState = new Map<HTMLElement, { x: number; y: number; tx: number; ty: number }>();
    let velocity = 0;
    let lastY = window.scrollY;
    let marquees: HTMLElement[] = [];
    let marqueeScan = 0;
    let shown = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (!shown && cursor) {
        shown = true;
        pos.x = pos.tx;
        pos.y = pos.ty;
        cursor.classList.add("is-visible");
      }
      if (mag) {
        const r = mag.getBoundingClientRect();
        let st = magState.get(mag);
        if (!st) {
          st = { x: 0, y: 0, tx: 0, ty: 0 };
          magState.set(mag, st);
        }
        st.tx = (e.clientX - (r.left + r.width / 2)) * 0.28;
        st.ty = (e.clientY - (r.top + r.height / 2)) * 0.28;
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t || !cursor || !label) return;
      const labelled = t.closest<HTMLElement>("[data-cursor]");
      const interactive = t.closest("a,button,[role=tab],select,input,textarea,label");
      const text = labelled && !interactive ? labelled.dataset.cursor || "" : "";
      label.textContent = text;
      cursor.classList.toggle("has-label", Boolean(text));
      cursor.classList.toggle("is-link", Boolean(interactive) && !text);

      const m = t.closest<HTMLElement>("[data-magnetic]");
      if (m !== mag) {
        if (mag) {
          const st = magState.get(mag);
          if (st) {
            st.tx = 0;
            st.ty = 0;
          }
        }
        mag = m;
        if (m && !magState.has(m)) magState.set(m, { x: 0, y: 0, tx: 0, ty: 0 });
      }
    };

    const onLeaveWindow = () => {
      shown = false;
      cursor?.classList.remove("is-visible");
    };
    const onDown = () => cursor?.classList.add("is-down");
    const onUp = () => cursor?.classList.remove("is-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerleave", onLeaveWindow);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);

      // cursor
      if (cursor && shown) {
        pos.x += (pos.tx - pos.x) * 0.2;
        pos.y += (pos.ty - pos.y) * 0.2;
        cursor.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
      }

      // magnéticos
      magState.forEach((st, el) => {
        st.x += (st.tx - st.x) * 0.16;
        st.y += (st.ty - st.y) * 0.16;
        if (Math.abs(st.x) < 0.05 && Math.abs(st.y) < 0.05 && st.tx === 0 && st.ty === 0) {
          el.style.translate = "";
          magState.delete(el);
          return;
        }
        el.style.translate = `${st.x.toFixed(2)}px ${st.y.toFixed(2)}px`;
      });

      // velocidade → marquees
      const y = window.scrollY;
      const v = Math.max(-1, Math.min(1, (y - lastY) / 45));
      lastY = y;
      velocity += (v - velocity) * 0.12;
      if (t - marqueeScan > 1000) {
        marquees = Array.from(document.querySelectorAll<HTMLElement>(".marquee"));
        marqueeScan = t;
      }
      if (Math.abs(velocity) > 0.002) {
        const skew = (velocity * -7).toFixed(2);
        for (const m of marquees) m.style.transform = `skewX(${skew}deg)`;
      } else if (velocity !== 0) {
        velocity = 0;
        for (const m of marquees) m.style.transform = "";
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      lenis.destroy();
      window.removeEventListener("scroll", setProgress);
      window.removeEventListener("resize", setProgress);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeaveWindow);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div ref={cursorRef} className="cursor-follower" aria-hidden>
      <span className="cursor-dot">
        <span ref={labelRef} className="cursor-label" />
      </span>
    </div>
  );
}
