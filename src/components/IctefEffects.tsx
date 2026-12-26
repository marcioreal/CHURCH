"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Radio } from "lucide-react";

export type EstiloMarqueeExt =
  | "marquee-infinito"
  | "cascada-letras"
  | "pulso-letras"
  | "rebote-suave"
  | "estatico";

export interface PaletaBase {
  primario: string;
  secundario: string;
  acento: string;
  fondoContraste: string;
  esOscura: boolean;
}

export function StaggerWordRotator({
  palabras,
  colorAcento,
  intervaloMs = 2600,
}: {
  palabras: string[];
  colorAcento: string;
  intervaloMs?: number;
}) {
  const lista = palabras?.filter(Boolean) ?? [];
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    if (lista.length <= 1) return;
    const id = window.setInterval(() => {
      setIndice((prev) => (prev + 1) % lista.length);
    }, intervaloMs);
    return () => window.clearInterval(id);
  }, [lista.length, intervaloMs]);

  if (lista.length === 0) return null;

  const palabraActual = lista[indice % lista.length];

  return (
    <span className="inline-grid align-baseline overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={`${palabraActual}-${indice}`}
          initial={{ y: "0.65em", opacity: 0 }}
          animate={{ y: "0em", opacity: 1 }}
          exit={{ y: "-0.65em", opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={{ color: colorAcento }}
          className="inline-block"
        >
          {palabraActual}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function KineticInfiniteMarquee({
  items,
  paleta,
  estilo = "marquee-infinito",
}: {
  items: string[];
  paleta: PaletaBase;
  estilo?: EstiloMarqueeExt;
}) {
  const lista = items?.length ? items : ["Bienvenidos", "Fe y Comunidad"];
  const repetidos = [...lista, ...lista, ...lista, ...lista];

  return (
    <div
      style={{
        backgroundColor: paleta.fondoContraste,
        color: "#FFFFFF",
      }}
      className="relative z-40 w-full overflow-hidden border-b border-white/10 py-2 text-xs font-semibold uppercase tracking-[0.18em]"
    >
      <style>{`
        @keyframes marqueeLoop {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marqueeBounce {
          0%, 100% { transform: translateX(0%); }
          50% { transform: translateX(-18%); }
        }
        @keyframes marqueePulse {
          0%, 100% { letter-spacing: 0.16em; opacity: 0.95; }
          50% { letter-spacing: 0.24em; opacity: 1; }
        }
      `}</style>
      <div
        style={{
          animation:
            estilo === "estatico"
              ? "none"
              : estilo === "rebote-suave"
              ? "marqueeBounce 9s ease-in-out infinite"
              : estilo === "pulso-letras"
              ? "marqueePulse 3.5s ease-in-out infinite"
              : "marqueeLoop 28s linear infinite",
        }}
        className="flex w-max items-center gap-8 whitespace-nowrap"
      >
        {repetidos.map((texto, i) => (
          <span key={`${texto}-${i}`} className="inline-flex items-center gap-3">
            <span style={{ color: paleta.secundario }}>✦</span>
            <span className={estilo === "cascada-letras" ? "animate-pulse" : ""}>{texto}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function NumberedScheduleCard({
  index,
  dia,
  hora,
  titulo,
  lugar,
  desc,
  paleta,
  claseEsquinas,
  estiloTarjeta,
}: {
  index: number;
  dia: string;
  hora: string;
  titulo: string;
  lugar: string;
  desc: string;
  paleta: PaletaBase;
  claseEsquinas: string;
  estiloTarjeta: React.CSSProperties;
}) {
  return (
    <div style={estiloTarjeta} className={`${claseEsquinas} border p-6 space-y-3`}>
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
        <span style={{ color: paleta.secundario }}>
          0{index + 1} · {dia}
        </span>
        <span style={{ color: paleta.acento }}>{hora}</span>
      </div>
      <h3 className="text-xl font-medium">{titulo}</h3>
      <p className="text-sm opacity-80 leading-relaxed">{desc}</p>
      <div className="text-xs opacity-70 pt-2 border-t border-current/15">{lugar}</div>
    </div>
  );
}

export function LiveBroadcastPulseBanner({
  activo,
  textoLive,
  paleta,
  onPlayClick,
}: {
  activo?: boolean;
  textoLive?: string;
  paleta: PaletaBase;
  onPlayClick: () => void;
}) {
  if (!activo) return null;
  return (
    <div
      style={{ borderColor: paleta.secundario }}
      className="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold"
    >
      <span className="inline-flex items-center gap-2">
        <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
        {textoLive || "Transmisión en vivo disponible"}
      </span>
      <button
        type="button"
        onClick={onPlayClick}
        style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF" }}
        className="px-4 py-1.5 rounded-full uppercase tracking-wider cursor-pointer"
      >
        Ver en vivo
      </button>
    </div>
  );
}