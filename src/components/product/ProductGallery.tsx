"use client";

import { useRef, useState, ViewTransition } from "react";
import Image from "next/image";

function ZoomImage({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  return (
    <div
      className="relative h-full w-full cursor-zoom-in overflow-hidden"
      onPointerEnter={(e) => e.pointerType === "mouse" && setZoom(true)}
      onPointerLeave={() => setZoom(false)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 60vw"
        className="object-contain p-8 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:p-12"
        style={{ transformOrigin: origin, transform: zoom ? "scale(1.9)" : "scale(1)" }}
      />
    </div>
  );
}

/**
 * Desktop: grade editorial (1ª foto grande + pares) com zoom que segue o mouse.
 * Mobile: carrossel com snap e contador.
 */
export default function ProductGallery({
  slug,
  gallery,
  alt,
}: {
  slug: string;
  gallery?: string[];
  alt: string;
}) {
  const images = gallery && gallery.length > 0 ? gallery : [`/products/${slug}/angles/angle-01.png`];
  const [active, setActive] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);

  function goTo(i: number) {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollTo({ left: rail.clientWidth * i, behavior: "smooth" });
  }

  return (
    <div>
      {/* Mobile */}
      <div className="relative -mx-5 md:hidden">
        <div
          ref={railRef}
          className="rail !auto-cols-[100%] !gap-0"
          onScroll={(e) => {
            const el = e.currentTarget;
            setActive(Math.round(el.scrollLeft / el.clientWidth));
          }}
          aria-label="Fotos do produto"
        >
          {images.map((src, i) => (
            <div key={src + i} className="relative aspect-square bg-sand">
              {i === 0 ? (
                <ViewTransition name={`product-${slug}`} share="morph" default="none">
                  <Image
                    src={src}
                    alt={`${alt} — foto 1 de ${images.length}`}
                    fill
                    priority
                    sizes="100vw"
                    className="object-contain p-8"
                  />
                </ViewTransition>
              ) : (
                <Image
                  src={src}
                  alt={`${alt} — foto ${i + 1} de ${images.length}`}
                  fill
                  sizes="100vw"
                  className="object-contain p-8"
                />
              )}
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={active === i}
              className="flex h-6 min-w-6 items-center justify-center"
            >
              <span
                className={`h-1.5 rounded-full transition-all duration-500 ${active === i ? "w-6 bg-ink" : "w-1.5 bg-ink/25"}`}
              />
            </button>
          ))}
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-paper/80 px-2.5 py-1 font-mono text-[11px] backdrop-blur">
          {String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
      </div>

      {/* Desktop */}
      <div className="hidden grid-cols-2 gap-3 md:grid">
        {images.map((src, i) => {
          const lastAlone = i > 0 && i === images.length - 1 && (images.length - 1) % 2 === 1;
          return (
          <figure
            key={src + i}
            className={`relative overflow-hidden rounded-[22px] bg-sand ${
              i === 0 ? "col-span-2 aspect-[5/4]" : lastAlone ? "col-span-2 aspect-[2/1]" : "aspect-square"
            }`}
          >
            {i === 0 ? (
              <ViewTransition name={`product-${slug}`} share="morph" default="none">
                <div className="absolute inset-0" data-cursor="Zoom">
                  <ZoomImage src={src} alt={`${alt} — foto 1 de ${images.length}`} priority />
                </div>
              </ViewTransition>
            ) : (
              <div className="absolute inset-0" data-cursor="Zoom">
                <ZoomImage src={src} alt={`${alt} — foto ${i + 1} de ${images.length}`} />
              </div>
            )}
            <figcaption className="pointer-events-none absolute left-4 top-4 font-mono text-[11px] text-stone-500">
              {String(i + 1).padStart(2, "0")}
            </figcaption>
          </figure>
          );
        })}
      </div>
    </div>
  );
}
