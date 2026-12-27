"use client";

import { useEffect, useRef } from "react";
import styles from "./FondoEfectos.module.css";

/** Variantes de la constelación: misma red de nodos y líneas, distinto movimiento. */
export type EfectoFondo =
  | "constelacion"
  | "constelacion-orbita"
  | "constelacion-lluvia"
  | "constelacion-ondas"
  | "constelacion-palabras";

/** Nombres de efectos anteriores, para que lo ya guardado siga funcionando. */
const EFECTOS_ANTIGUOS: Record<string, EfectoFondo> = {
  particulas: "constelacion",
  constelacion: "constelacion",
  matriz: "constelacion-lluvia",
  ondas: "constelacion-ondas",
  orbital: "constelacion-orbita",
  "texto-digital": "constelacion-palabras",
  "constelacion-orbita": "constelacion-orbita",
  "constelacion-lluvia": "constelacion-lluvia",
  "constelacion-ondas": "constelacion-ondas",
  "constelacion-palabras": "constelacion-palabras",
};

export const normalizarEfecto = (valor: string | undefined): EfectoFondo =>
  (valor && EFECTOS_ANTIGUOS[valor]) || "constelacion";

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
  colorSecundario: "#e8c07d",
  densidad: 1,
  velocidad: 1,
  interactividad: 0.55,
  brillo: 0.65,
  texto: "IDEAS QUE CONECTAN",
  mostrarCursor: true,
};

/** Nombres de cada variante, para los selectores del panel de administración. */
export const EFECTOS_FONDO: { valor: EfectoFondo; nombre: string }[] = [
  { valor: "constelacion", nombre: "Red de nodos" },
  { valor: "constelacion-orbita", nombre: "Nodos en órbita" },
  { valor: "constelacion-lluvia", nombre: "Lluvia de nodos" },
  { valor: "constelacion-ondas", nombre: "Nodos en ondas" },
  { valor: "constelacion-palabras", nombre: "Nodos que forman palabras" },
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

/** Palabras separadas por "|". Si no hay ninguna, se usa una por defecto. */
export const palabrasDe = (texto: string): string[] => {
  const lista = texto.split("|").map((w) => w.trim()).filter(Boolean);
  return lista.length ? lista : ["IDEAS"];
};

type Props = {
  efecto: EfectoFondo;
  config?: Partial<ConfigEfecto>;
  className?: string;
};

type Nodo = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  angulo: number;
  radio: number;
  velAngular: number;
  base: number;
  tx: number;
  ty: number;
  // Desplazamiento que provoca el cursor; se suma a la posición de cada variante.
  ox: number;
  oy: number;
};

const TAU = Math.PI * 2;
// Distancia (px) a la que el cursor atrae a los nodos.
const RADIO_CURSOR = 230;
const CAMBIO_PALABRA_MS = 3500;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const random = (min: number, max: number) => min + Math.random() * (max - min);

export default function FondoEfectos({ efecto, config: configProp, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Las props se leen en cada cuadro desde esta referencia: cambiar un parámetro no reinicia la animación.
  const config: ConfigEfecto = { ...CONFIG_EFECTO, ...configProp };
  const configRef = useRef(config);
  configRef.current = config;

  const variante = normalizarEfecto(efecto);
  // La densidad decide cuántos nodos se crean, así que el motor se reconstruye al cambiarla.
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
    let nodos: Nodo[] = [];
    let claveActiva = "";
    const pointer = { x: -1000, y: -1000, active: false };

    const cfg = () => configRef.current;

    const makeNodes = () => {
      // Formar letras necesita más nodos que la red libre.
      const minimo = variante === "constelacion-palabras" ? 320 : 28;
      const count = Math.round(clamp((width * height) / 11500 * clamp(cfg().densidad, 0.35, 2.2), minimo, 190));
      const menor = Math.min(width, height);
      nodos = Array.from({ length: count }, () => ({
        x: random(0, width),
        y: random(0, height),
        vx: random(-0.22, 0.22),
        vy: random(-0.22, 0.22),
        r: random(0.7, 2.1),
        phase: random(0, TAU),
        angulo: random(0, TAU),
        radio: random(0.08, 0.5) * menor,
        velAngular: (Math.random() < 0.5 ? -1 : 1) * random(0.0004, 0.0012),
        base: random(0.12, 0.88) * height,
        tx: 0,
        ty: 0,
        ox: 0,
        oy: 0,
      }));
      claveActiva = "";
    };

    // Puntos de las letras de una palabra: cada nodo irá a uno de ellos.
    const puntosDePalabra = (palabra: string): [number, number][] => {
      const W = Math.round(width), H = Math.round(height);
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return [];
      const size = clamp(Math.min(width * 0.16, height * 0.42), 24, 200);
      o.font = `700 ${size}px system-ui, sans-serif`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#000";
      o.fillText(palabra.toUpperCase(), width / 2, height / 2, width * 0.92);
      const data = o.getImageData(0, 0, W, H).data;
      const paso = Math.max(3, Math.round(size / 14));
      const puntos: [number, number][] = [];
      for (let y = 0; y < H; y += paso) {
        for (let x = 0; x < W; x += paso) {
          if (data[(y * W + x) * 4 + 3] > 128) puntos.push([x, y]);
        }
      }
      return puntos;
    };

    // Lleva los nodos a la palabra que toca. Con movimiento reducido aparecen ya colocados.
    const asignarPalabra = (palabra: string, instantaneo: boolean) => {
      const pts = puntosDePalabra(palabra);
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      nodos.forEach((n, i) => {
        const p = pts.length ? pts[i % pts.length] : [random(0, width), random(0, height)];
        n.tx = p[0] + random(-1.5, 1.5);
        n.ty = p[1] + random(-1.5, 1.5);
        if (instantaneo) {
          n.x = n.tx;
          n.y = n.ty;
        }
      });
    };

    const actualizarPalabra = (instantaneo: boolean) => {
      const lista = palabrasDe(cfg().texto);
      const indice = reduceMotion ? 0 : Math.floor(time / CAMBIO_PALABRA_MS) % lista.length;
      const clave = `${cfg().texto}#${indice}`;
      if (clave === claveActiva) return;
      claveActiva = clave;
      asignarPalabra(lista[indice], instantaneo);
    };

    const mover = (dt: number) => {
      const c = cfg();
      const speed = reduceMotion ? 0 : c.velocidad;
      const cx = width / 2;
      const cy = height / 2;
      for (const p of nodos) {
        switch (variante) {
          case "constelacion-orbita": {
            p.angulo += p.velAngular * speed * dt * 16;
            p.x = cx + Math.cos(p.angulo) * Math.min(p.radio * 1.6, width * 0.5);
            p.y = cy + Math.sin(p.angulo) * Math.min(p.radio * 0.6, height * 0.48);
            break;
          }
          case "constelacion-lluvia": {
            p.y += (0.9 + Math.abs(p.vy) * 3) * speed * dt;
            p.x += p.vx * speed * dt * 0.3;
            if (p.y > height + 10) {
              p.y = -10;
              p.x = random(0, width);
            }
            if (p.x < 0) p.x += width;
            if (p.x > width) p.x -= width;
            break;
          }
          case "constelacion-ondas": {
            p.x += (0.25 + Math.abs(p.vx) * 2) * speed * dt;
            if (p.x > width + 10) p.x = -10;
            p.y = p.base + Math.sin(p.x * 0.008 + time * 0.0006 * speed + p.phase) * 26;
            break;
          }
          case "constelacion-palabras": {
            const k = Math.min(1, 0.045 * dt);
            p.x += (p.tx - p.x) * k + Math.sin(time * 0.002 + p.phase) * 0.15 * speed * dt;
            p.y += (p.ty - p.y) * k + Math.cos(time * 0.002 + p.phase) * 0.15 * speed * dt;
            break;
          }
          default: {
            // Red de nodos: rebotan dentro del contenedor.
            p.x += p.vx * speed * dt * 0.7;
            p.y += p.vy * speed * dt * 0.7;
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;
          }
        }
        // El cursor atrae el nodo como desplazamiento aparte: así funciona en todas las variantes.
        const suave = Math.min(1, 0.12 * dt);
        const x = p.x + p.ox, y = p.y + p.oy;
        let gx = 0, gy = 0;
        if (pointer.active) {
          const d = Math.hypot(pointer.x - x, pointer.y - y);
          if (d < RADIO_CURSOR) {
            const fuerza = (1 - d / RADIO_CURSOR) * 0.8 * c.interactividad;
            gx = (pointer.x - x) * fuerza;
            gy = (pointer.y - y) * fuerza;
          }
        }
        p.ox += (gx - p.ox) * suave;
        p.oy += (gy - p.oy) * suave;
      }
    };

    const dibujarConexiones = () => {
      const c = cfg();
      const reach = 175;
      ctx.lineWidth = 0.65;
      ctx.strokeStyle = c.color;
      for (let i = 0; i < nodos.length; i++) {
        for (let j = i + 1; j < nodos.length; j++) {
          const a = nodos[i], b = nodos[j];
          const ax = a.x + a.ox, ay = a.y + a.oy, bx = b.x + b.ox, by = b.y + b.oy;
          const d = Math.hypot(ax - bx, ay - by);
          if (d < reach) {
            ctx.globalAlpha = (1 - d / reach) * 0.38 * c.brillo;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }
      }
    };

    const draw = (dt: number) => {
      const c = cfg();
      ctx.clearRect(0, 0, width, height);
      if (variante === "constelacion-palabras") actualizarPalabra(reduceMotion);
      mover(dt);
      nodos.forEach((p, i) => {
        ctx.globalAlpha = (0.35 + Math.sin(time * 0.001 + p.phase) * 0.18) * c.brillo;
        ctx.fillStyle = i % 5 === 0 ? c.colorSecundario : c.color;
        ctx.beginPath();
        ctx.arc(p.x + p.ox, p.y + p.oy, p.r + 0.25, 0, TAU);
        ctx.fill();
      });
      // En la variante de palabras solo se dibujan los puntos: las líneas taparían las letras.
      if (variante !== "constelacion-palabras") dibujarConexiones();
      ctx.globalAlpha = 1;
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
      makeNodes();
      if (reduceMotion) draw(0);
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
    // "densidad" no se usa dentro: está para reconstruir los nodos al cambiarla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variante, densidad]);

  return (
    <div ref={hostRef} className={`${styles.capa} ${className ?? ""}`} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
