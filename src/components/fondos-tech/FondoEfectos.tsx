"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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

type ControlNumerico = {
  k: "densidad" | "velocidad" | "interactividad" | "brillo";
  label: string;
  min: number;
  max: number;
  step: number;
};

const CONTROLES: ControlNumerico[] = [
  { k: "densidad", label: "Densidad", min: 0.35, max: 2.2, step: 0.05 },
  { k: "velocidad", label: "Velocidad", min: 0, max: 2, step: 0.05 },
  { k: "interactividad", label: "Respuesta al cursor", min: 0, max: 1, step: 0.05 },
  { k: "brillo", label: "Brillo", min: 0, max: 1, step: 0.05 },
];

const HEX = /^#[0-9a-f]{6}$/i;
/** El selector de color solo acepta #rrggbb; otros formatos muestran el valor de respaldo. */
const hexOrDefault = (v: string, respaldo: string) => (HEX.test(v) ? v : respaldo);

type Props = {
  efecto: EfectoFondo;
  config?: Partial<ConfigEfecto>;
  className?: string;
  /** En true, el efecto ocupa todo el contenedor padre con position: relative. */
  relleno?: boolean;
  /** Desactiva la interacción con el puntero. */
  estatico?: boolean;
  /** Muestra el botón "Parámetros del fondo" con los controles editables. */
  editable?: boolean;
  /** Con editable, guarda los cambios del panel en localStorage bajo esta clave. */
  storageKey?: string;
  /** Se llama (tras 600 ms sin cambios) cuando el panel modifica la configuración. */
  onCambio?: (valor: { config: ConfigEfecto }) => void;
};

type Punto = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
};

const TAU = Math.PI * 2;
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export default function FondoEfectos({
  efecto,
  config: configProp,
  className,
  relleno = false,
  estatico = false,
  editable = false,
  storageKey,
  onCambio,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [ajustes, setAjustes] = useState<Partial<ConfigEfecto>>({});
  const [cargado, setCargado] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const [enVista, setEnVista] = useState(false);

  // Orden de prioridad: valores por defecto < props de la sección < cambios del panel.
  const config: ConfigEfecto = { ...CONFIG_EFECTO, ...configProp, ...ajustes };
  const configRef = useRef(config);
  configRef.current = config;

  const onCambioRef = useRef(onCambio);
  onCambioRef.current = onCambio;
  const ultimoEmitido = useRef("");

  // Recupera los cambios guardados (solo en modo editable con storageKey).
  useEffect(() => {
    if (editable && storageKey) {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) setAjustes(JSON.parse(raw));
      } catch {}
    }
    setCargado(true);
  }, [editable, storageKey]);

  // Guarda y avisa los cambios del panel, esperando 600 ms sin nuevos cambios.
  useEffect(() => {
    if (!cargado) return;
    const json = JSON.stringify(ajustes);
    if (ultimoEmitido.current === "") {
      ultimoEmitido.current = json;
      return;
    }
    if (json === ultimoEmitido.current) return;
    if (editable && storageKey) {
      try { localStorage.setItem(storageKey, json); } catch {}
    }
    const id = window.setTimeout(() => {
      ultimoEmitido.current = json;
      onCambioRef.current?.({ config: configRef.current });
    }, 600);
    return () => window.clearTimeout(id);
  }, [ajustes, cargado, editable, storageKey]);

  // El panel solo aparece mientras la sección está a la vista.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const io = new IntersectionObserver(([en]) => setEnVista(en.isIntersecting));
    io.observe(host);
    return () => io.disconnect();
  }, []);

  // Motor del efecto. Se reconstruye al cambiar el tipo, el modo estático o la
  // densidad, porque esos valores determinan cuántos puntos se generan.
  // El resto de parámetros se leen en cada cuadro desde configRef.
  const densidad = config.densidad;
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !host || !ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let visible = true;
    let points: Punto[] = [];
    let columns: number[] = [];
    let pointer = { x: -1000, y: -1000, active: false };
    let time = 0;

    const cfg = () => configRef.current;
    const density = () => clamp(cfg().densidad, 0.35, 2.2);

    const makePoints = () => {
      const count = Math.round(
        clamp((width * height) / 11500 * density(), 28, 190)
      );
      points = Array.from({ length: count }, () => ({
        x: random(0, width),
        y: random(0, height),
        vx: random(-0.22, 0.22),
        vy: random(-0.22, 0.22),
        r: random(0.7, 2.1),
        phase: random(0, TAU),
      }));
      const colCount = Math.max(1, Math.ceil(width / 18));
      columns = Array.from({ length: colCount }, () => random(-height, 0));
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makePoints();
      if (reduceMotion) draw(0);
    };

    const clear = () => {
      ctx.clearRect(0, 0, width, height);
    };

    const drawParticles = (dt: number) => {
      const c = cfg();
      const speed = c.velocidad * (reduceMotion ? 0 : 1);
      const reach = 125;
      for (const p of points) {
        p.x += p.vx * speed * dt;
        p.y += p.vy * speed * dt;
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8;
        if (p.y > height + 8) p.y = -8;

        if (pointer.active && !estatico) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 145) {
            const force = (1 - d / 145) * c.interactividad * 0.75;
            p.x += (dx / d) * force * dt;
            p.y += (dy / d) * force * dt;
          }
        }

        const pulse = 0.72 + Math.sin(time * 0.0012 + p.phase) * 0.2;
        ctx.globalAlpha = pulse * c.brillo;
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fill();
      }

      ctx.lineWidth = 0.7;
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i], b = points[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < reach) {
            ctx.globalAlpha = (1 - d / reach) * 0.23 * c.brillo;
            ctx.strokeStyle = c.color;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawConstellation = (dt: number) => {
      const c = cfg();
      const speed = reduceMotion ? 0 : c.velocidad;
      const reach = 175;
      points.forEach((p, i) => {
        p.x += p.vx * speed * dt * 0.7;
        p.y += p.vy * speed * dt * 0.7;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        if (pointer.active && !estatico) {
          const dx = pointer.x - p.x, dy = pointer.y - p.y;
          const d = Math.hypot(dx, dy);
          if (d < 190) {
            p.x += dx * 0.0007 * c.interactividad * dt;
            p.y += dy * 0.0007 * c.interactividad * dt;
          }
        }
        ctx.globalAlpha = (0.35 + Math.sin(time * 0.001 + p.phase) * 0.18) * c.brillo;
        ctx.fillStyle = i % 5 === 0 ? c.colorSecundario : c.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 0.25, 0, TAU);
        ctx.fill();
      });

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i], b = points[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < reach) {
            ctx.globalAlpha = (1 - d / reach) * 0.38 * c.brillo;
            ctx.strokeStyle = c.color;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawMatrix = (dt: number) => {
      const c = cfg();
      const fontSize = 12;
      ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "top";
      const chars = "01アイウエオカキクケコ<>/{}[]";
      const step = 18;
      const cols = Math.ceil(width / step);
      if (columns.length !== cols) {
        columns = Array.from({ length: cols }, () => random(-height, 0));
      }
      for (let i = 0; i < cols; i++) {
        const x = i * step;
        const y = columns[i];
        const ch = chars[Math.floor(random(0, chars.length))];
        ctx.globalAlpha = random(0.16, 0.5) * c.brillo;
        ctx.fillStyle = i % 7 === 0 ? c.colorSecundario : c.color;
        ctx.fillText(ch, x, y);
        if (!reduceMotion) columns[i] += (0.65 + (i % 4) * 0.18) * c.velocidad * dt;
        if (columns[i] > height + random(20, 180)) columns[i] = random(-220, -20);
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
      ctx.globalAlpha = 1;

      // Destello suave que sigue al cursor. Se usa globalAlpha en vez de añadir
      // alfa hexadecimal al color: así funcionan también rgb(), nombres CSS o #rgb.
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
      const cx = width * 0.5;
      const cy = height * 0.5;
      const radius = Math.min(width, height) * 0.27;
      const count = 5;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI + time * 0.00016 * c.velocidad * (i % 2 ? -1 : 1);
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * (0.7 + i * 0.12), radius * (0.22 + i * 0.035), 0, 0, TAU);
        ctx.strokeStyle = i % 2 ? c.colorSecundario : c.color;
        ctx.globalAlpha = 0.16 * c.brillo;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        const px = Math.cos(time * 0.0007 * c.velocidad + i * 1.3) * radius * (0.7 + i * 0.12);
        const py = Math.sin(time * 0.0007 * c.velocidad + i * 1.3) * radius * (0.22 + i * 0.035);
        ctx.globalAlpha = 0.85 * c.brillo;
        ctx.fillStyle = i % 2 ? c.colorSecundario : c.color;
        ctx.beginPath();
        ctx.arc(px, py, 2.2 + (i % 2), 0, TAU);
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
      const words = (c.texto || "DIGITAL EXPERIENCE").trim();
      const fontSize = clamp(Math.min(width * 0.075, height * 0.18), 24, 92);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.globalAlpha = 0.075 * c.brillo;
      ctx.fillStyle = c.color;
      ctx.fillText(words.toUpperCase(), width / 2, height / 2, width * 0.88);
      ctx.globalAlpha = 1;

      const grid = 34;
      ctx.lineWidth = 0.55;
      for (let x = 0; x < width; x += grid) {
        ctx.globalAlpha = 0.08 * c.brillo;
        ctx.strokeStyle = c.color;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += grid) {
        ctx.globalAlpha = 0.08 * c.brillo;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }

      const scanY = reduceMotion ? height * 0.5 : (time * 0.08 * c.velocidad) % (height + 80) - 40;
      const grad = ctx.createLinearGradient(0, scanY - 28, 0, scanY + 28);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(0.5, c.color);
      grad.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.13 * c.brillo;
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
      clear();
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

    // Se escucha en window: la capa del efecto tiene pointer-events: none,
    // así que no recibiría ningún evento del puntero.
    const onPointer = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const dentro =
        event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
      const enPanel = (event.target as Element | null)?.closest?.("[data-panel]");
      if (!dentro || enPanel || estatico || !cfg().mostrarCursor || event.pointerType === "touch") {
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
    // "densidad" no se usa dentro: está en la lista para reconstruir los puntos al cambiarla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [efecto, estatico, densidad]);

  const cambiar = <K extends keyof ConfigEfecto>(k: K, v: ConfigEfecto[K]) =>
    setAjustes((a) => ({ ...a, [k]: v }));

  const restablecer = () => setAjustes({});

  return (
    <>
      <div
        ref={hostRef}
        className={`${styles.layer} ${relleno ? styles.fill : ""} ${className ?? ""}`}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>

      {editable && cargado && enVista && createPortal(
        <div className={styles.panelWrap} data-panel>
          <button
            type="button"
            className={styles.boton}
            aria-expanded={abierto}
            onClick={() => setAbierto((v) => !v)}
          >
            Parámetros del fondo <span aria-hidden="true">{abierto ? "▴" : "▾"}</span>
          </button>
          {abierto && (
            <div className={styles.panel}>
              {efecto === "texto-digital" && (
                <label className={styles.campo}>
                  <span>Texto</span>
                  <textarea
                    rows={3}
                    value={config.texto}
                    onChange={(e) => cambiar("texto", e.target.value)}
                  />
                </label>
              )}
              {CONTROLES.map((c) => (
                <label key={c.k} className={styles.campo}>
                  <span>
                    {c.label}
                    <output>{config[c.k].toFixed(2)}</output>
                  </span>
                  <input
                    type="range"
                    min={c.min}
                    max={c.max}
                    step={c.step}
                    value={config[c.k]}
                    onChange={(e) => cambiar(c.k, Number(e.target.value))}
                  />
                </label>
              ))}
              <label className={styles.campo}>
                <span>Color principal</span>
                <input
                  type="color"
                  value={hexOrDefault(config.color, CONFIG_EFECTO.color)}
                  onChange={(e) => cambiar("color", e.target.value)}
                />
              </label>
              <label className={styles.campo}>
                <span>Color de acento</span>
                <input
                  type="color"
                  value={hexOrDefault(config.colorSecundario, CONFIG_EFECTO.colorSecundario)}
                  onChange={(e) => cambiar("colorSecundario", e.target.value)}
                />
              </label>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={config.mostrarCursor}
                  onChange={(e) => cambiar("mostrarCursor", e.target.checked)}
                />
                Responder al cursor
              </label>
              <div className={styles.acciones}>
                <button type="button" onClick={restablecer}>Restablecer</button>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(JSON.stringify(config, null, 2))}
                >
                  Copiar configuración
                </button>
              </div>
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
