"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AnimacionModuloConfig,
  IntensidadAnimacionBloque,
  PaletaConfig,
} from "@/data/comunidadData";

interface InteractiveEffectCardProps {
  children: React.ReactNode;
  anim: AnimacionModuloConfig;
  index: number;
  paleta: PaletaConfig;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  intensidad?: Exclude<IntensidadAnimacionBloque, "heredar-global">;
}

const MULTIPLICADOR_INTENSIDAD: Record<
  Exclude<IntensidadAnimacionBloque, "heredar-global">,
  { move: number; tilt: number; lift: number; scale: number; dur: number }
> = {
  sutil: { move: 0.45, tilt: 0.45, lift: -3, scale: 1.01, dur: 0.35 },
  moderada: { move: 1, tilt: 1, lift: -6, scale: 1.025, dur: 0.55 },
  intensa: { move: 1.65, tilt: 1.5, lift: -11, scale: 1.045, dur: 0.72 },
  dramatica: { move: 2.3, tilt: 2, lift: -16, scale: 1.065, dur: 0.9 },
};

export function InteractiveEffectCard({
  children,
  anim,
  index,
  paleta,
  className = "",
  style = {},
  onClick,
  intensidad = "moderada",
}: InteractiveEffectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  const mult = MULTIPLICADOR_INTENSIDAD[intensidad] || MULTIPLICADOR_INTENSIDAD.moderada;

  const getInitial = () => {
    const d = Math.round(32 * mult.move);
    switch (anim.entrada) {
      case "ninguna":
        return { opacity: 1 };
      case "fade":
        return { opacity: 0 };
      case "izquierda":
        return { opacity: 0, x: -d };
      case "derecha":
        return { opacity: 0, x: d };
      case "alternar":
        return { opacity: 0, x: index % 2 === 0 ? -d : d };
      case "zoom":
        return { opacity: 0, scale: Math.max(0.75, 1 - 0.1 * mult.move) };
      case "flip":
        return { opacity: 0, rotateX: Math.min(45, 18 * mult.move), y: Math.round(16 * mult.move) };
      case "elastico":
        return { opacity: 0, y: Math.round(40 * mult.move), scale: Math.max(0.8, 1 - 0.08 * mult.move) };
      case "despliegue-3d":
        return { opacity: 0, rotateY: index % 2 === 0 ? -16 * mult.move : 16 * mult.move, scale: 0.94 };
      case "subir":
      default:
        return { opacity: 0, y: d };
    }
  };

  const getDelay = () => {
    switch (anim.cascada) {
      case "simultaneo":
        return 0;
      case "pausado":
        return index * 0.14;
      case "onda":
        return (index % 2) * 0.08 + Math.floor(index / 2) * 0.1;
      case "rapido":
      default:
        return index * 0.07;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const maxDeg =
      anim.hover === "holo-tilt-glare" || anim.hover === "poster-pop-3d"
        ? 11 * mult.tilt
        : anim.hover === "inclinacion-3d"
        ? 7 * mult.tilt
        : 0;

    setTilt({
      rotateX: maxDeg ? (0.5 - py) * maxDeg * 2 : 0,
      rotateY: maxDeg ? (px - 0.5) * maxDeg * 2 : 0,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt((prev) => ({ ...prev, rotateX: 0, rotateY: 0, active: false }));
  };

  const getHoverMotion = () => {
    switch (anim.hover) {
      case "ninguno":
        return {};
      case "escalar":
        return { scale: mult.scale };
      case "brillo-neon":
        return {
          y: mult.lift * 0.7,
          boxShadow: `0 12px 32px -4px ${paleta.secundario}55, 0 0 0 1px ${paleta.secundario}`,
        };
      case "poster-pop-3d":
        return { y: mult.lift * 1.2, scale: mult.scale };
      case "elevar":
      default:
        return { y: mult.lift };
    }
  };

  const usaTilt3D =
    anim.hover === "holo-tilt-glare" ||
    anim.hover === "inclinacion-3d" ||
    anim.hover === "poster-pop-3d";

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={getInitial()}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0 }}
      viewport={{ once: false, amount: "some" }}
      transition={
        anim.entrada === "elastico"
          ? { type: "spring", stiffness: 260, damping: 18, delay: getDelay() }
          : { duration: mult.dur, delay: getDelay(), ease: [0.22, 1, 0.36, 1] }
      }
      whileHover={getHoverMotion()}
      animate={
        usaTilt3D && tilt.active
          ? {
              rotateX: tilt.rotateX,
              rotateY: tilt.rotateY,
              transformPerspective: 900,
            }
          : undefined
      }
      style={style}
      className={`relative group transition-shadow duration-300 ${className}`}
    >
      {/* Destello de luz siguiendo el cursor */}
      {(anim.hover === "holo-tilt-glare" || anim.hover === "spotlight-cursor") && tilt.active && (
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle 220px at ${tilt.glareX}% ${tilt.glareY}%, ${paleta.secundario}28, transparent 75%)`,
          }}
        />
      )}

      {/* Barrido satinado (Foil Shimmer) */}
      {anim.hover === "foil-shimmer" && (
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `linear-gradient(115deg, transparent 30%, ${paleta.secundario}22 50%, transparent 70%)`,
          }}
        />
      )}

      {children}
    </motion.div>
  );
}