"use client";
import { useRef, useState } from "react";

import { guideLogo } from "@/lib/blog/guideLogos";

interface GuideCoverProps {
  slug: string;
  title: string;
  /** Posición en la rejilla: retrasa la flotación y numera la portada */
  index?: number;
}

/**
 * Portada dinámica de una ruta: logo flotante con anillo punteado giratorio,
 * inclinación 3D que sigue al ratón y barrido de brillo al hover.
 * Sin librerías: CSS + pointer events. Con prefers-reduced-motion no
 * hay flotación ni tilt (ver globals.css y el guard de abajo).
 */
export default function GuideCover({ slug, title, index }: GuideCoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;

    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    setTilt({ x: px, y: py, active: true });
  };

  return (
    <div
      ref={ref}
      className="guide-cover-dots relative flex aspect-[16/7] items-center justify-center overflow-hidden border-b border-[var(--border-default)] bg-[var(--bg-surface)]"
      style={{ perspective: "640px" }}
      onMouseLeave={() => setTilt({ x: 0, y: 0, active: false })}
      onMouseMove={handleMove}
    >
      {/* Brillo que barre la portada al hover */}
      <span
        aria-hidden="true"
        className="guide-shine pointer-events-none absolute inset-y-0 z-10 w-1/2 -translate-x-[220%] bg-white/25 blur-md transition-transform duration-700 ease-out group-hover:translate-x-[320%]"
      />

      <div
        className="relative flex items-center justify-center transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: tilt.active
            ? `rotateX(${(-tilt.y * 14).toFixed(2)}deg) rotateY(${(tilt.x * 16).toFixed(2)}deg) scale(1.06)`
            : "rotateX(0deg) rotateY(0deg) scale(1)",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Anillo punteado giratorio tras el logo */}
        <span
          aria-hidden="true"
          className="guide-ring absolute h-24 w-24 rounded-full border-2 border-dashed border-[var(--accent)]/35"
        />
        {/* Halo suave */}
        <span
          aria-hidden="true"
          className="absolute h-20 w-20 rounded-full bg-[var(--accent)]/10 blur-xl transition-all duration-300 group-hover:bg-[var(--accent)]/20"
        />
        <img
          alt={`Logo de ${title}`}
          className="guide-logo-float relative h-16 w-16 object-contain drop-shadow-sm"
          loading="lazy"
          src={guideLogo(slug)}
          style={{ animationDelay: `${((index ?? 0) % 5) * 0.55}s` }}
        />
      </div>

      {typeof index === "number" && (
        <span className="absolute right-3 top-2 text-[10px] font-black tracking-widest text-[var(--text-muted)]">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
    </div>
  );
}
