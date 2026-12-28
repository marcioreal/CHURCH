"use client";

import type React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import type { CapaHero } from "@/data/comunidadData";

/** Capas PNG con parallax 3D: se mueven y se inclinan según el cursor, a distinta profundidad. */
export function HeroCapasProfundidad({ capas, intensidad = 50 }: { capas: CapaHero[]; intensidad?: number }) {
  const reducir = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 120, damping: 20, mass: 0.6 });
  const inclinY = useTransform(sx, [-1, 1], [-7, 7]);
  const inclinX = useTransform(sy, [-1, 1], [5, -5]);
  const k = Math.min(100, Math.max(0, intensidad)) / 100;

  function alMover(e: React.PointerEvent<HTMLDivElement>) {
    if (reducir) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  }
  function alSalir() {
    mx.set(0);
    my.set(0);
  }

  return (
    <div onPointerMove={alMover} onPointerLeave={alSalir} style={{ perspective: 1200 }} className="absolute inset-0 z-[1] overflow-hidden">
      <motion.div style={{ rotateX: inclinX, rotateY: inclinY, transformStyle: "preserve-3d" }} className="absolute inset-0">
        {capas.map((capa) => (
          <CapaProfundidad key={capa.id} capa={capa} sx={sx} sy={sy} k={k} reducir={!!reducir} />
        ))}
      </motion.div>
    </div>
  );
}

function CapaProfundidad({ capa, sx, sy, k, reducir }: { capa: CapaHero; sx: MotionValue<number>; sy: MotionValue<number>; k: number; reducir: boolean }) {
  const f = Math.min(100, Math.max(0, capa.profundidad)) / 100;
  const amplitud = reducir ? 0 : f * k * 90;
  const x = useTransform(sx, [-1, 1], [-amplitud, amplitud]);
  const y = useTransform(sy, [-1, 1], [-amplitud * 0.6, amplitud * 0.6]);
  const cubrir = capa.ajuste === "cubrir";
  // Al cubrir, la imagen se agranda un poco para que el movimiento no deje bordes vacíos.
  const estiloImagen = { x, y, translateZ: f * k * 160, scale: cubrir ? 1.12 : 1, transformStyle: "preserve-3d" as const };
  if (cubrir) {
    return (
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.img src={capa.imagen} alt="" draggable={false} decoding="async" style={estiloImagen} className="block w-full h-full object-cover select-none" />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      style={{ left: `${capa.posX}%`, top: `${capa.posY}%`, width: `${capa.ancho}%`, transform: "translate(-50%, -50%)" }}
      className="absolute pointer-events-none"
    >
      <motion.img
        src={capa.imagen}
        alt=""
        draggable={false}
        decoding="async"
        style={estiloImagen}
        className="block w-full h-auto select-none drop-shadow-[0_18px_30px_rgba(0,0,0,0.25)]"
      />
    </div>
  );
}
