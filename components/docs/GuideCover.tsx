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
 * Portada dinámica de una ruta: fondo oscuro con franjas diagonales en
 * movimiento, logo en diagonal alterna sobre medallón claro, doble anillo
 * contrarrotante, flotación marcada, tilt 3D que sigue al ratón y barrido
 * de brillo al hover. Sin librerías: CSS + pointer events. Con
 * prefers-reduced-motion no hay flotación ni tilt.
 */
export default function GuideCover({ slug, title, index }: GuideCoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });
  const hash = [...slug].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const angle = hash % 2 === 0 ? -8 : 7;
  const floatDelay = `${(((index ?? hash) % 5) * 0.5).toFixed(2)}s`;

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
      className="relative flex aspect-[16/7] items-center justify-center overflow-hidden border-b border-[var(--border-default)] bg-[#12162e]"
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
        <div
          className="relative flex items-center justify-center"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          {/* Anillo exterior contrarrotante */}
          <span
            aria-hidden="true"
            className="guide-ring-rev absolute h-28 w-28 rounded-full border border-white/15"
          />
          {/* Anillo punteado giratorio */}
          <span
            aria-hidden="true"
            className="guide-ring absolute h-24 w-24 rounded-full border-2 border-dashed border-[var(--color-brand-via)]/70"
          />
          {/* Medallón claro con padding: el logo nunca toca el borde del círculo.
              Flota el medallón completo, no el logo suelto. */}
          <div
            className="guide-logo-float relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-white p-4 shadow-[0_10px_30px_rgba(124,58,237,0.45)]"
            style={{ animationDelay: floatDelay }}
          >
            <img
              alt={`Logo de ${title}`}
              className="h-full w-full object-contain"
              loading="lazy"
              src={guideLogo(slug)}
            />
          </div>
        </div>
      </div>

      {typeof index === "number" && (
        <span className="absolute right-3 top-2 text-[10px] font-black tracking-widest text-white/50">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
    </div>
  );
}
