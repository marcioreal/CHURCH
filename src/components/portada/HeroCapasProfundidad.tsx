"use client";

import type React from "react";
import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import type { CapaHero, EfectoCapasHero } from "@/data/comunidadData";

const TAU = Math.PI * 2;
const clamp01 = (n: number) => Math.min(100, Math.max(0, n)) / 100;

/** Capas PNG del hero con distintos movimientos: cursor, scroll o flotante. */
export function HeroCapasProfundidad({ capas, intensidad = 50, efecto = "profundidad" }: { capas: CapaHero[]; intensidad?: number; efecto?: EfectoCapasHero }) {
  const reducir = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const muelle = efecto === "elastico" ? { stiffness: 90, damping: 7, mass: 0.7 } : { stiffness: 120, damping: 20, mass: 0.6 };
  const sx = useSpring(mx, muelle);
  const sy = useSpring(my, muelle);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fase = useMotionValue(0);
  useEffect(() => {
    if (reducir) return;
    const control = animate(fase, 1, { duration: 8, repeat: Infinity, ease: "linear" });
    return () => control.stop();
  }, [fase, reducir]);

  const inclinY = useTransform(sx, [-1, 1], [-7, 7]);
  const inclinX = useTransform(sy, [-1, 1], [5, -5]);
  const conInclinacion = efecto === "profundidad" || efecto === "elastico";
  const k = clamp01(intensidad);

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
    <div ref={ref} onPointerMove={alMover} onPointerLeave={alSalir} style={{ perspective: 1200 }} className="absolute inset-0 z-[1] overflow-hidden">
      <motion.div
        style={{ rotateX: conInclinacion ? inclinX : 0, rotateY: conInclinacion ? inclinY : 0, transformStyle: "preserve-3d" }}
        className="absolute inset-0"
      >
        {capas.map((capa, i) => (
          <CapaProfundidad key={capa.id} capa={capa} indice={i} efecto={efecto} sx={sx} sy={sy} progreso={scrollYProgress} fase={fase} k={k} reducir={!!reducir} />
        ))}
      </motion.div>
    </div>
  );
}

function CapaProfundidad({
  capa,
  indice,
  efecto,
  sx,
  sy,
  progreso,
  fase,
  k,
  reducir,
}: {
  capa: CapaHero;
  indice: number;
  efecto: EfectoCapasHero;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  progreso: MotionValue<number>;
  fase: MotionValue<number>;
  k: number;
  reducir: boolean;
}) {
  const f = clamp01(capa.profundidad);
  const cubrir = capa.ajuste === "cubrir";
  const base = cubrir ? 1.12 : 1; // al cubrir, se agranda un poco para que el movimiento no deje bordes
  const amp = reducir ? 0 : f * k * 90;
  const signo = indice % 2 === 0 ? 1 : -1;

  const x = useTransform(sx, [-1, 1], [-amp, amp]);
  const y = useTransform(sy, [-1, 1], [-amp * 0.6, amp * 0.6]);
  const xH = useTransform(sx, [-1, 1], [-amp * 1.4, amp * 1.4]);
  const yV = useTransform(sy, [-1, 1], [-amp * 1.4, amp * 1.4]);
  const xAlt = useTransform(sx, [-1, 1], [-amp * signo, amp * signo]);
  const yAlt = useTransform(sy, [-1, 1], [-amp * 0.6 * signo, amp * 0.6 * signo]);
  const escala = useTransform([sx, sy], ([a, b]: number[]) => base * (1 + f * k * 0.35 * Math.min(1, Math.hypot(a, b))));
  const rotX = useTransform(sy, [-1, 1], [-f * k * 40, f * k * 40]);
  const rotY = useTransform(sx, [-1, 1], [-f * k * 40, f * k * 40]);
  const rotAbanico = useTransform(sx, [-1, 1], [-f * k * 30 * signo, f * k * 30 * signo]);
  const seno = useTransform(fase, (v) => Math.sin(v * TAU) * signo);
  const coseno = useTransform(fase, (v) => Math.cos(v * TAU));
  const flotY = useTransform(seno, (v) => v * f * k * 45);
  const flotX = useTransform(coseno, (v) => v * f * k * 18);
  const alScroll = useTransform(progreso, [0, 1], [reducir ? 0 : f * k * 260, reducir ? 0 : -f * k * 260]);
  // Velocidad propia de cada capa: las más cercanas (profundidad alta) recorren más distancia.
  const velocidad = 0.2 + f * 1.2;
  const alScrollVelocidad = useTransform(progreso, [0, 1], [reducir ? 0 : velocidad * k * 420, reducir ? 0 : -velocidad * k * 420]);
  const alScrollEscena = useTransform(progreso, [0, 1], [reducir ? 0 : f * k * 220, reducir ? 0 : -f * k * 320]);
  const escalaEscena = useTransform(progreso, [0, 1], [base, base * (1 + f * k * 0.3)]);

  let movimiento: MotionStyle;
  switch (efecto) {
    case "direccion-horizontal":
      movimiento = { x: xH };
      break;
    case "direccion-vertical":
      movimiento = { y: yV };
      break;
    case "alternar":
      movimiento = { x: xAlt, y: yAlt };
      break;
    case "zoom":
      movimiento = { scale: escala, x, y };
      break;
    case "flip-3d":
      movimiento = { rotateX: rotX, rotateY: rotY, translateZ: f * k * 160 };
      break;
    case "despliegue-3d":
      movimiento = { rotateY: rotAbanico, translateZ: f * k * 120 };
      break;
    case "scroll":
      movimiento = { y: alScroll };
      break;
    case "velocidades-scroll":
      movimiento = { y: alScrollVelocidad };
      break;
    case "escena-profundidad":
      movimiento = { y: alScrollEscena, scale: escalaEscena };
      break;
    case "flotar":
      movimiento = { x: flotX, y: flotY };
      break;
    case "elastico":
    case "profundidad":
    default:
      movimiento = { x, y, translateZ: f * k * 160 };
  }
  const estilo: MotionStyle = { scale: base, transformStyle: "preserve-3d", ...movimiento };

  if (cubrir) {
    return (
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.img src={capa.imagen} alt="" draggable={false} decoding="async" style={estilo} className="block w-full h-full object-cover select-none" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" style={{ left: `${capa.posX}%`, top: `${capa.posY}%`, width: `${capa.ancho}%`, transform: "translate(-50%, -50%)" }} className="absolute pointer-events-none">
      <motion.img src={capa.imagen} alt="" draggable={false} decoding="async" style={estilo} className="block w-full h-auto select-none drop-shadow-[0_18px_30px_rgba(0,0,0,0.25)]" />
    </div>
  );
}
