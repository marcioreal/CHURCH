"use client";

import { useEffect, useRef } from "react";
import styles from "./FondoEfectos.module.css";

export type EfectoFondo =
  | "particulas"
  | "constelacion"
  | "matriz"
  | "ondas"
  | "orbital"
  | "texto-digital";

export type ConfigEfecto = {
  color: string;
  colorSecundario: string;
  densidad: number;
  velocidad: number;
  interactividad: number;
  brillo: number;
  texto: string;
  mostrarCursor: boolean;
};

export const CONFIG_EFECTO: ConfigEfecto = {
  color: "#70d6ff",
  colorSecundario: "#a78bfa",
  densidad: 1,
  velocidad: 1,
  interactividad: 0.55,
  brillo: 0.65,
  texto: "IDEAS QUE CONECTAN",
  mostrarCursor: true,
};

/** Nombres de cada efecto, para los selectores del panel de administración. */
export const EFECTOS_FONDO: { valor: EfectoFondo; nombre: string }[] = [
  { valor: "particulas", nombre: "Partículas conectadas" },
  { valor: "constelacion", nombre: "Constelación" },
  { valor: "matriz", nombre: "Lluvia de caracteres" },
  { valor: "ondas", nombre: "Ondas" },
  { valor: "orbital", nombre: "Órbitas" },
  { valor: "texto-digital", nombre: "Texto digital" },
];

/** Controles numéricos con su rango, para el panel de administración. */
export const CONTROLES_NUMERICOS: {
  k: "densidad" | "velocidad" | "interactividad" | "brillo";
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  { k: "densidad", label: "Densidad", min: 0.35, max: 2.2, step: 0.05 },
  { k: "velocidad", label: "Velocidad", min: 0, max: 2, step: 0.05 },
  { k: "interactividad", label: "Respuesta al cursor", min: 0, max: 1, step: 0.05 },
  { k: "brillo", label: "Brillo", min: 0, max: 1, step: 0.05 },
];

type Props = {
  efecto: EfectoFondo;
  config?: Partial<ConfigEfecto>;
  className?: string;
};

type Punto = { x: number; y: number; vx: number; vy: number; r: number; phase: number };

const TAU = Math.PI * 2;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const random = (min: number, max: number) => min + Math.random() * (max - min);

export default function FondoEfectos({ efecto, config: configProp, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Las props se leen en cada cuadro desde esta referencia: cambiar un parámetro no reinicia la animación.
  const config: ConfigEfecto = { ...CONFIG_EFECTO, ...configProp };
  const configRef = useRef(config);
  configRef.current = config;

  // La densidad decide cuántos puntos se generan, así que el motor se reconstruye al cambiarla.
  const densidad = config.densidad;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !host || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = true;
    let points: Punto[] = [];
    let columns: number[] = [];
    let offsets: number[] = [];
    const pointer = { x: -1000, y: -1000, active: false };

    const cfg = () => configRef.current;

    const makePoints = () => {
      const count = Math.round(clamp((width * height) / 11500 * clamp(cfg().densidad, 0.35, 2.2), 28, 190));
      points = Array.from({ length: count }, () => ({
        x: random(0, width),
        y: random(0, height),
        vx: random(-0.22, 0.22),
        vy: random(-0.22, 0.22),
        r: random(0.7, 2.1),
        phase: random(0, TAU),
      }));
      columns = Array.from({ length: Math.max(1, Math.ceil(width / 18)) }, () => random(-height, 0));
      offsets = columns.map(() => Math.floor(random(0, 1e6)));
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makePoints();
      if (reduceMotion) draw(0);
    };

    // Dibuja las líneas entre puntos cercanos. Lo usan partículas y constelación.
    const dibujarConexiones = (reach: number, opacidad: number, grosor: number) => {
      const c = cfg();
      ctx.lineWidth = grosor;
      ctx.strokeStyle = c.color;
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i], b = points[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < reach) {
            ctx.globalAlpha = (1 - d / reach) * opacidad * c.brillo;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    };

    // Empuja un punto alejándolo del cursor, con fuerza proporcional a la cercanía.
    const empujarDesdeCursor = (p: Punto, radio: number, fuerza: number, dt: number) => {
      const dx = p.x - pointer.x, dy = p.y - pointer.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < radio) {
        const f = (1 - d / radio) * fuerza;
        p.x += (dx / d) * f * dt;
        p.y += (dy / d) * f * dt;
      }
    };

    const drawParticles = (dt: number) => {
      const c = cfg();
      const speed = c.velocidad * (reduceMotion ? 0 : 1);
      for (const p of points) {
        p.x += p.vx * speed * dt;
        p.y += p.vy * speed * dt;
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8;
        if (p.y > height + 8) p.y = -8;
        if (pointer.active) empujarDesdeCursor(p, 145, c.interactividad * 0.75, dt);

        ctx.globalAlpha = (0.72 + Math.sin(time * 0.0012 + p.phase) * 0.2) * c.brillo;
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fill();
      }
      dibujarConexiones(125, 0.23, 0.7);
      ctx.globalAlpha = 1;
    };

    const drawConstellation = (dt: number) => {
      const c = cfg();
      const speed = reduceMotion ? 0 : c.velocidad;
      points.forEach((p, i) => {
        p.x += p.vx * speed * dt * 0.7;
        p.y += p.vy * speed * dt * 0.7;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        if (pointer.active && Math.hypot(pointer.x - p.x, pointer.y - p.y) < 190) {
          p.x += (pointer.x - p.x) * 0.0007 * c.interactividad * dt;
          p.y += (pointer.y - p.y) * 0.0007 * c.interactividad * dt;
        }
        ctx.globalAlpha = (0.35 + Math.sin(time * 0.001 + p.phase) * 0.18) * c.brillo;
        ctx.fillStyle = i % 5 === 0 ? c.colorSecundario : c.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 0.25, 0, TAU);
        ctx.fill();
      });
      dibujarConexiones(175, 0.38, 0.65);
      ctx.globalAlpha = 1;
    };

    // Lluvia de letras: cada columna dibuja un tramo del texto, leído de arriba hacia abajo.
    const drawMatrix = (dt: number) => {
      const c = cfg();
      const pool = (c.texto || "").replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñÜü]/g, "").toUpperCase() || "01アイウエオカキクケコ<>/{}[]";
      const step = 18;
      const trail = 10;
      ctx.font = "13px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textBaseline = "top";
      const cols = Math.ceil(width / step);
      if (columns.length !== cols) columns = Array.from({ length: cols }, () => random(-height, 0));
      if (offsets.length !== cols) offsets = columns.map(() => Math.floor(random(0, 1e6)));
      for (let i = 0; i < cols; i++) {
        const x = i * step;
        ctx.fillStyle = i % 7 === 0 ? c.colorSecundario : c.color;
        for (let k = 0; k < trail; k++) {
          // La letra más reciente queda abajo y es la más brillante.
          ctx.globalAlpha = ((k + 1) / trail) * 0.9 * c.brillo;
          ctx.fillText(pool[(offsets[i] + k) % pool.length], x, columns[i] + k * 15);
        }
        if (!reduceMotion) columns[i] += (0.65 + (i % 4) * 0.18) * c.velocidad * dt;
        if (columns[i] > height + random(20, 180)) {
          columns[i] = random(-220, -20);
          offsets[i] = (offsets[i] + trail) % pool.length;
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawWaves = () => {
      const c = cfg();
      const lines = 12;
      for (let row = 0; row < lines; row++) {
        const baseY = height * (0.2 + row * 0.055);
        ctx.beginPath();
        for (let x = 0; x <= width + 8; x += 8) {
          const wave = Math.sin(x * 0.008 + time * 0.00055 * c.velocidad + row * 0.45);
          const wave2 = Math.cos(x * 0.0035 - time * 0.00032 * c.velocidad + row * 0.2);
          const y = baseY + wave * (10 + row * 0.65) + wave2 * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = (0.12 + (row / lines) * 0.18) * c.brillo;
        ctx.strokeStyle = row % 3 === 0 ? c.colorSecundario : c.color;
        ctx.lineWidth = row % 3 === 0 ? 1.1 : 0.7;
        ctx.stroke();
      }

      // Destello suave que sigue al cursor. globalAlpha en vez de alfa hex: funciona con cualquier color CSS.
      const gx = pointer.active ? pointer.x : width * 0.5;
      const gy = pointer.active ? pointer.y : height * 0.5;
      const gradient = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(width, height) * 0.45);
      gradient.addColorStop(0, c.color);
      gradient.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.07 * c.brillo;
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    };

    const drawOrbital = () => {
      const c = cfg();
      const radius = Math.min(width, height) * 0.27;
      const count = 5;
      ctx.save();
      ctx.translate(width * 0.5, height * 0.5);
      for (let i = 0; i < count; i++) {
        const rx = radius * (0.7 + i * 0.12);
        const ry = radius * (0.22 + i * 0.035);
        const angle = (i / count) * Math.PI + time * 0.00016 * c.velocidad * (i % 2 ? -1 : 1);
        const color = i % 2 ? c.colorSecundario : c.color;
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.16 * c.brillo;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        const t = time * 0.0007 * c.velocidad + i * 1.3;
        ctx.globalAlpha = 0.85 * c.brillo;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(Math.cos(t) * rx, Math.sin(t) * ry, 2.2 + (i % 2), 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, TAU);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.8 * c.brillo;
      ctx.shadowBlur = 18;
      ctx.shadowColor = c.color;
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const drawDigitalText = () => {
      const c = cfg();
      // Varias palabras separadas por "|" se alternan cada 3,5 s (como el texto giratorio del hero).
      const palabras = (c.texto || "").split("|").map((w) => w.trim()).filter(Boolean);
      const lista = palabras.length ? palabras : ["DIGITAL EXPERIENCE"];
      const palabra = lista[Math.floor(time / 3500) % lista.length].toUpperCase();
      const fontSize = clamp(Math.min(width * 0.075, height * 0.18), 24, 92);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.globalAlpha = 0.26 * c.brillo;
      ctx.fillStyle = c.color;
      ctx.fillText(palabra, width / 2, height / 2, width * 0.88);

      const grid = 34;
      ctx.lineWidth = 0.55;
      ctx.strokeStyle = c.color;
      ctx.globalAlpha = 0.14 * c.brillo;
      for (let x = 0; x < width; x += grid) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += grid) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }

      const scanY = reduceMotion ? height * 0.5 : (time * 0.08 * c.velocidad) % (height + 80) - 40;
      const grad = ctx.createLinearGradient(0, scanY - 28, 0, scanY + 28);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(0.5, c.color);
      grad.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.22 * c.brillo;
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 28, width, 56);

      ctx.globalAlpha = 0.4 * c.brillo;
      ctx.fillStyle = c.colorSecundario;
      ctx.beginPath();
      ctx.arc(pointer.active ? pointer.x : width * 0.78, pointer.active ? pointer.y : height * 0.28, 2.2, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      switch (efecto) {
        case "particulas": drawParticles(dt); break;
        case "constelacion": drawConstellation(dt); break;
        case "matriz": drawMatrix(dt); break;
        case "ondas": drawWaves(); break;
        case "orbital": drawOrbital(); break;
        case "texto-digital": drawDigitalText(); break;
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? clamp((now - last) / 16.667, 0.2, 2.5) : 1;
      last = now;
      time = now;
      draw(dt);
    };
    const start = () => {
      if (!raf && visible && !reduceMotion) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    // Se escucha en window: la capa tiene pointer-events: none y no recibiría el puntero.
    const onPointer = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const dentro =
        event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!dentro || !cfg().mostrarCursor || event.pointerType === "touch") {
        pointer.active = false;
        return;
      }
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => { pointer.active = false; };

    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    });
    io.observe(host);
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
    // "densidad" no se usa dentro del efecto: está para reconstruir los puntos al cambiarla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [efecto, densidad]);

  return (
    <div ref={hostRef} className={`${styles.capa} ${className ?? ""}`} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
