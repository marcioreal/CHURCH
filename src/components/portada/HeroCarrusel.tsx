"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Carrusel de fotos con desplazamiento con inercia (momentum): al soltar, la foto
// sigue el impulso del dedo y se detiene en la siguiente. Respeta "reducir movimiento".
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
  const contenedor = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(0);
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const x = useMotionValue(0);
  const total = imagenes.length;

  useEffect(() => {
    const el = contenedor.current;
    if (!el) return;
    const medir = () => setAncho(el.offsetWidth);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const irA = useCallback(
    (n: number) => {
      const destino = ((n % total) + total) % total;
      setIndice(destino);
      animate(x, -destino * ancho, { type: "spring", stiffness: 240, damping: 32 });
    },
    [total, ancho, x]
  );

  // Recoloca la foto actual cuando cambia el ancho de la pantalla.
  useEffect(() => {
    x.set(-indice * ancho);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ancho]);

  useEffect(() => {
    if (pausado || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => irA(indice + 1), Math.max(3, segundos) * 1000);
    return () => clearInterval(t);
  }, [pausado, total, segundos, irA, indice]);

  const alSoltar = (_: unknown, info: PanInfo) => {
    if (!ancho) return;
    // La velocidad se proyecta en distancia: un gesto rápido avanza varias fotos.
    const proyeccion = info.offset.x + info.velocity.x * 0.25;
    const saltos = Math.round(-proyeccion / ancho);
    const limite = Math.min(total, 3);
    irA(indice + Math.max(-limite, Math.min(limite, saltos)));
  };

  const actual = Math.min(indice, total - 1);

  return (
    <div
      ref={contenedor}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Fotos de portada"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      className="absolute inset-0 overflow-hidden touch-pan-y"
    >
      <motion.div
        drag="x"
        dragMomentum={false}
        dragElastic={0.08}
        dragConstraints={{ left: -(total - 1) * ancho, right: 0 }}
        onDragEnd={alSoltar}
        style={{ x, width: `${total * 100}%` }}
        className="absolute inset-y-0 left-0 flex cursor-grab active:cursor-grabbing"
      >
        {imagenes.map((src, i) => (
          <img
            key={src + i}
            src={src}
            alt={i === 0 ? alt : ""}
            draggable={false}
            decoding="async"
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : undefined}
            style={{ ...estilo, width: `${100 / total}%` }}
            className="h-full shrink-0 object-cover select-none"
          />
        ))}
      </motion.div>

      <div className="absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => irA(actual - 1)}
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
              onClick={() => irA(i)}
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
          onClick={() => irA(actual + 1)}
          aria-label="Foto siguiente"
          className="p-2 rounded-full bg-black/35 text-white hover:bg-black/55 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
