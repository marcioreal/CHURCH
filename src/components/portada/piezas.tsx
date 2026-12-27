"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useInView } from "framer-motion";
import { X } from "lucide-react";
import { obtenerPaletaActiva, type TamanoTituloSeccion } from "@/data/comunidadData";

export function obtenerEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0` : null;
}

export function KineticCounter({
  target,
  suffix = "",
  label,
  sub,
  colorNumero,
  colorSub,
}: {
  target: number;
  suffix?: string;
  label: string;
  sub: string;
  colorNumero: string;
  colorSub: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1100, 1);
      setCount(Math.floor(p * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <div ref={ref} className="text-center space-y-2 py-2">
      <div style={{ color: colorNumero }} className="text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums">
        {count}
        {suffix}
      </div>
      <div className="text-sm uppercase tracking-wider font-semibold">{label}</div>
      <p style={{ color: colorSub }} className="text-xs leading-relaxed max-w-xs mx-auto">
        {sub}
      </p>
    </div>
  );
}

export function WordToken({
  word,
  progress,
  range,
}: {
  word: string;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.3, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}
    </motion.span>
  );
}

export function ScrubVerse({ text, colorTexto }: { text: string; colorTexto: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.4"] });
  const words = text.trim().split(/\s+/).filter(Boolean);

  return (
    <div ref={ref} className="py-2 max-w-4xl mx-auto text-center">
      <p
        style={{ color: colorTexto }}
        className="text-2xl sm:text-3xl lg:text-[34px] font-medium leading-relaxed tracking-tight flex flex-wrap justify-center gap-x-2.5 gap-y-1.5"
      >
        {words.map((word, i) => (
          <WordToken
            key={`${i}-${word}`}
            word={word}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
          />
        ))}
      </p>
    </div>
  );
}

export const clasesTamanoTitulo: Record<TamanoTituloSeccion, string> = {
  sm: "text-2xl sm:text-3xl",
  md: "text-3xl sm:text-4xl",
  lg: "text-4xl sm:text-5xl",
  xl: "text-5xl sm:text-6xl",
};

export function EditorialSectionHeader({
  eyebrow,
  title,
  subtitle,
  accentColor,
  colorTitulo,
  tamano = "md",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  accentColor: string;
  colorTitulo?: string;
  tamano?: TamanoTituloSeccion;
}) {
  return (
    <div className="text-center max-w-2xl mx-auto space-y-2.5">
      <span style={{ color: accentColor }} className="text-xs font-semibold tracking-[0.18em] uppercase block">
        {eyebrow}
      </span>
      <h2 style={colorTitulo ? { color: colorTitulo } : undefined} className={`${clasesTamanoTitulo[tamano]} font-medium tracking-tight`}>{title}</h2>
      <div style={{ backgroundColor: accentColor }} className="w-12 h-0.5 mx-auto rounded-full opacity-80" />
      {subtitle && <p className="text-sm opacity-80 leading-relaxed pt-1">{subtitle}</p>}
    </div>
  );
}

export function DetalleModal({
  abierto,
  onClose,
  imagen,
  titulo,
  eyebrow,
  meta,
  detalle,
  paleta,
  claseEsquinas,
}: {
  abierto: boolean;
  onClose: () => void;
  imagen: string;
  titulo: string;
  eyebrow: string;
  meta: string;
  detalle: string;
  paleta: ReturnType<typeof obtenerPaletaActiva>;
  claseEsquinas: string;
}) {
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto, onClose]);

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={titulo}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: paleta.esOscura ? paleta.fondoAlterno : "#FFFFFF", color: paleta.primario }}
            className={`${claseEsquinas} max-w-lg w-full overflow-hidden shadow-2xl border border-current/15`}
          >
            <div className="relative h-52">
              <img src={imagen} alt={titulo} loading="lazy" decoding="async" className="w-full h-full object-cover" />
              <button
                type="button"
                aria-label="Cerrar ventana"
                onClick={onClose}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <span style={{ color: paleta.acento }} className="text-xs font-semibold uppercase block">
                {eyebrow}
              </span>
              <h3 className="text-2xl font-medium">{titulo}</h3>
              <p className="text-xs font-semibold opacity-75">{meta}</p>
              <p className="text-sm opacity-90 leading-relaxed">{detalle}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
