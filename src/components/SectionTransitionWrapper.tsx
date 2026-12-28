"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { IntensidadAnimacionBloque, TransicionBloqueTipo } from "@/data/comunidadData";
import FondoEfectos, { type ConfigEfecto, type EfectoFondo } from "@/components/fondos-tech/FondoEfectos";

export type ModoFondoSeccion =
  | "color"
  | "gradiente-animado"
  | "foto-estatica"
  | "video-fondo"
  | "efecto-tecnologico";

interface SectionTransitionWrapperProps {
  children: React.ReactNode;
  diagramacion?: "clasica" | "editorial";
  tipoGlobal?: TransicionBloqueTipo;
  tipoIndividual?: TransicionBloqueTipo;
  intensidadGlobal?: Exclude<IntensidadAnimacionBloque, "heredar-global">;
  intensidadIndividual?: IntensidadAnimacionBloque;
  index: number;
  idHtml: string;
  style: React.CSSProperties;
  fondoModo?: ModoFondoSeccion;
  fondoImagenUrl?: string;
  fondoVideoUrl?: string;
  fondoOverlayOpacidad?: number;
  coloresMovimiento?: [string, string, string];
  fondoEfecto?: EfectoFondo;
  configEfecto?: Partial<ConfigEfecto>;
  /** Gradient mesh de esta sección (si está marcada en el admin). */
  meshCss?: string;
}

const INTENSIDAD_FACTORES: Record<
  Exclude<IntensidadAnimacionBloque, "heredar-global">,
  { y: number; x: number; scaleFrom: number; clipPct: number; duration: number }
> = {
  sutil: { y: 20, x: 28, scaleFrom: 0.99, clipPct: 6, duration: 0.45 },
  moderada: { y: 45, x: 65, scaleFrom: 0.97, clipPct: 14, duration: 0.65 },
  intensa: { y: 85, x: 120, scaleFrom: 0.93, clipPct: 24, duration: 0.85 },
  dramatica: { y: 130, x: 180, scaleFrom: 0.86, clipPct: 38, duration: 1.05 },
};

export function SectionTransitionWrapper({
  children,
  diagramacion = "clasica",
  tipoGlobal = "editorial-rise",
  tipoIndividual = "heredar-global",
  intensidadGlobal = "moderada",
  intensidadIndividual = "heredar-global",
  index,
  idHtml,
  style,
  fondoModo = "color",
  fondoImagenUrl,
  fondoVideoUrl,
  fondoOverlayOpacidad = 70,
  coloresMovimiento = ["#1e293b", "#8A6A23", "#0f172a"],
  fondoEfecto = "constelacion",
  configEfecto,
  meshCss,
}: SectionTransitionWrapperProps) {
  const tipoEfectivo =
    tipoIndividual && tipoIndividual !== "heredar-global" ? tipoIndividual : tipoGlobal;
  const intensidadEfectiva =
    intensidadIndividual && intensidadIndividual !== "heredar-global"
      ? intensidadIndividual
      : intensidadGlobal;
  const factor = INTENSIDAD_FACTORES[intensidadEfectiva] || INTENSIDAD_FACTORES.moderada;
  const isStack = tipoEfectivo === "sticky-stack";

  // Estado de la foto de fondo: se muestra un indicador mientras carga.
  const [estadoFoto, setEstadoFoto] = useState<"cargando" | "lista" | "error">("cargando");
  useEffect(() => {
    if (fondoModo !== "foto-estatica" || !fondoImagenUrl) return;
    let vigente = true;
    setEstadoFoto("cargando");
    const img = new Image();
    img.onload = () => vigente && setEstadoFoto("lista");
    img.onerror = () => vigente && setEstadoFoto("error");
    img.src = fondoImagenUrl;
    return () => {
      vigente = false;
    };
  }, [fondoModo, fondoImagenUrl]);

  const motionCfg = (() => {
    switch (tipoEfectivo) {
      case "curtain-wipe":
        return {
          initial: { opacity: 0, clipPath: `inset(${factor.clipPct}% 0% ${factor.clipPct}% 0%)`, y: factor.y * 0.6 },
          whileInView: { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", y: 0 },
          transition: { duration: factor.duration + 0.1, ease: [0.22, 1, 0.36, 1] as const },
        };
      case "depth-zoom":
        return {
          initial: { opacity: 0, scale: factor.scaleFrom, y: factor.y },
          whileInView: { opacity: 1, scale: 1, y: 0 },
          transition: { duration: factor.duration, ease: [0.16, 1, 0.3, 1] as const },
        };
      case "slide-alternating": {
        const fromLeft = index % 2 === 0;
        return {
          initial: { opacity: 0, x: fromLeft ? -factor.x : factor.x, y: factor.y * 0.2 },
          whileInView: { opacity: 1, x: 0, y: 0 },
          transition: { duration: factor.duration, ease: [0.22, 1, 0.36, 1] as const },
        };
      }
      case "ninguna":
        return null;
      default:
        return {
          initial: { opacity: 0, y: factor.y, scale: factor.scaleFrom },
          whileInView: { opacity: 1, y: 0, scale: 1 },
          transition: { duration: factor.duration, ease: [0.22, 1, 0.36, 1] as const },
        };
    }
  })();

  const innerClass = diagramacion === "editorial"
    ? "relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-20 lg:py-[104px] space-y-8"
    : "relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-12 lg:py-14 space-y-8";

  return (
    <section
      id={idHtml}
      style={isStack ? { ...style, zIndex: 10 + index } : style}
      className={`relative w-full transition-colors duration-300 overflow-x-clip ${
        isStack
          ? "shadow-[0_-20px_40px_-12px_rgba(0,0,0,0.2)] rounded-t-[2rem] -mt-4"
          : ""
      }`}
    >
      {fondoModo === "gradiente-animado" && (
        <motion.div
          aria-hidden="true"
          animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          style={{
            backgroundImage: `linear-gradient(125deg, ${coloresMovimiento[0]}, ${coloresMovimiento[1]}, ${coloresMovimiento[2]})`,
            backgroundSize: "240% 240%",
            opacity: Math.max(0.22, (100 - fondoOverlayOpacidad) / 100 + 0.25),
          }}
          className="absolute inset-0 pointer-events-none"
        />
      )}

      {meshCss && <div aria-hidden="true" style={{ backgroundImage: meshCss }} className="absolute inset-0 z-0 pointer-events-none" />}

      {fondoModo === "efecto-tecnologico" && (
        <FondoEfectos efecto={fondoEfecto} config={configEfecto} />
      )}

      {fondoModo === "foto-estatica" && fondoImagenUrl && (
        <>
          <div
            aria-hidden="true"
            style={{
              backgroundImage: `url("${fondoImagenUrl}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              // Foto estática: queda fija mientras se hace scroll.
              backgroundAttachment: "fixed",
            }}
            className="absolute inset-0 pointer-events-none"
          />
          <div
            aria-hidden="true"
            style={{
              backgroundColor: (style.backgroundColor as string) || "#090D16",
              opacity: fondoOverlayOpacidad / 100,
            }}
            className="absolute inset-0 pointer-events-none"
          />
          {estadoFoto !== "lista" && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 flex items-center justify-center gap-3 text-sm font-semibold pointer-events-none"
            >
              {estadoFoto === "cargando" ? (
                <>
                  <span className="w-5 h-5 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden="true" />
                  Cargando foto…
                </>
              ) : (
                "No se pudo cargar la foto. Revisa la dirección en el panel."
              )}
            </div>
          )}
        </>
      )}

      {fondoModo === "video-fondo" && fondoVideoUrl && (
        <>
          <video aria-hidden="true" src={fondoVideoUrl} autoPlay muted loop playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover pointer-events-none motion-reduce:hidden" />
          <div aria-hidden="true" style={{ backgroundColor: (style.backgroundColor as string) || "#090D16", opacity: fondoOverlayOpacidad / 100 }} className="absolute inset-0 pointer-events-none" />
        </>
      )}

      {motionCfg ? (
        <motion.div
          initial={motionCfg.initial}
          whileInView={motionCfg.whileInView}
          viewport={{ once: true, amount: "some" }}
          transition={motionCfg.transition}
          className={innerClass}
        >
          {children}
        </motion.div>
      ) : (
        <div className={innerClass}>{children}</div>
      )}
    </section>
  );
}