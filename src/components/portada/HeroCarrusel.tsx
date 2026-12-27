"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Fotos de portada que se pasan con el dedo, con flechas y cambio automático.
// Se pausa al pasar el mouse y respeta "reducir movimiento" (sin cambio automático).
export function HeroCarrusel({
  imagenes,
  segundos = 6,
  alt,
  estilo,
}: {
  imagenes: string[];
  segundos?: number;
  alt: string;
  estilo?: React.CSSProperties;
}) {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const total = imagenes.length;
  const actual = Math.min(indice, total - 1);

  const ir = useCallback(
    (n: number) => setIndice(((n % total) + total) % total),
    [total]
  );

  useEffect(() => {
    if (pausado || total < 2) return;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducir) return;
    const t = setInterval(() => setIndice((i) => (i + 1) % total), Math.max(3, segundos) * 1000);
    return () => clearInterval(t);
  }, [pausado, total, segundos]);

  const alSoltar = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50) ir(actual + 1);
    else if (info.offset.x > 50) ir(actual - 1);
  };

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Fotos de portada"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      className="absolute inset-0 overflow-hidden touch-pan-y"
    >
      <AnimatePresence initial={false}>
        <motion.img
          key={imagenes[actual] + actual}
          src={imagenes[actual]}
          alt={alt}
          draggable={false}
          fetchPriority="high"
          decoding="async"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          onDragEnd={alSoltar}
          style={estilo}
          className="absolute inset-0 w-full h-full object-cover cursor-grab active:cursor-grabbing"
        />
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => ir(actual - 1)}
          aria-label="Foto anterior"
          className="p-2 rounded-full bg-black/35 text-white hover:bg-black/55 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          {imagenes.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => ir(i)}
              aria-label={`Ir a la foto ${i + 1}`}
              aria-current={i === actual}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                i === actual ? "w-6 bg-white" : "w-2.5 bg-white/50"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => ir(actual + 1)}
          aria-label="Foto siguiente"
          className="p-2 rounded-full bg-black/35 text-white hover:bg-black/55 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
