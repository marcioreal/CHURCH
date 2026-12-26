"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./FondoTextoVivo.module.css";

/** Parámetros del efecto. Todos se pueden cambiar desde el panel "Efectos del texto". */
export type ConfigTextoVivo = {
  /** Radio de acción del cursor, como fracción del lado menor del fondo (0.08 a 0.5). */
  radio: number;
  /** Fuerza del imán que lleva cada letra a su lugar (0.01 a 0.12). */
  intensidad: number;
  /** Rebote al llegar: más alto = más rebote (0.70 a 0.95). */
  suavidad: number;
  /** Qué tan rápido se sueltan las letras al alejar el cursor (0.005 a 0.08). */
  liberacion: number;
  /** Cuántas palabras se ordenan juntas (1 a 10). */
  palabrasPorGrupo: number;
  /** Velocidad de giro de las letras desordenadas (0 a 2). */
  giro: number;
  /** Cuánto se mueven las letras en reposo, en píxeles aproximados (0 a 60). */
  movimiento: number;
  /** Qué tan lejos están las letras dispersas (0.1 a 0.6). */
  dispersion: number;
  /** Variación de tamaño entre letras desordenadas (0 a 2). */
  variacionTamano: number;
  /** Desenfoque de las letras desordenadas, en píxeles (0 = sin desenfoque). */
  desenfoque: number;
  /** Muestra un anillo tenue con el radio del cursor. */
  mostrarAnillo: boolean;
};

export const CONFIG_INICIAL: ConfigTextoVivo = {
  radio: 0.28,
  intensidad: 0.05,
  suavidad: 0.84,
  liberacion: 0.025,
  palabrasPorGrupo: 4,
  giro: 1,
  movimiento: 30,
  dispersion: 0.32,
  variacionTamano: 1,
  desenfoque: 0,
  mostrarAnillo: true,
};

export const TEXTO_INICIAL =
  "En el principio era el Verbo, y el Verbo era con Dios, y el Verbo era Dios. Este era en el principio con Dios. Todas las cosas por él fueron hechas, y sin él nada de lo que es hecho, fué hecho. En él estaba la vida, y la vida era la luz de los hombres. Y la luz en las tinieblas resplandece; mas las tinieblas no la comprendieron.";

type Control = {
  k: Exclude<keyof ConfigTextoVivo, "mostrarAnillo">;
  label: string;
  min: number;
  max: number;
  step: number;
};

const CONTROLES: Control[] = [
  { k: "radio", label: "Radio del cursor", min: 0.08, max: 0.5, step: 0.01 },
  { k: "intensidad", label: "Intensidad del imán", min: 0.01, max: 0.12, step: 0.005 },
  { k: "suavidad", label: "Rebote", min: 0.7, max: 0.95, step: 0.01 },
  { k: "liberacion", label: "Velocidad al soltar", min: 0.005, max: 0.08, step: 0.005 },
  { k: "palabrasPorGrupo", label: "Palabras por grupo", min: 1, max: 10, step: 1 },
  { k: "giro", label: "Giro de las letras", min: 0, max: 2, step: 0.1 },
  { k: "movimiento", label: "Movimiento en reposo", min: 0, max: 60, step: 1 },
  { k: "dispersion", label: "Dispersión", min: 0.1, max: 0.6, step: 0.02 },
  { k: "variacionTamano", label: "Variación de tamaño", min: 0, max: 2, step: 0.1 },
  { k: "desenfoque", label: "Desenfoque", min: 0, max: 12, step: 0.5 },
];

type Props = {
  /** Texto que se ordena. Puede venir de tu CMS o de una constante. */
  texto?: string;
  /** Parámetros iniciales (los que no pongas usan CONFIG_INICIAL). */
  config?: Partial<ConfigTextoVivo>;
  /** Muestra el botón "Efectos del texto" con el desplegable para editar texto y parámetros. */
  editable?: boolean;
  /** Si lo pones (junto con editable), el navegador recuerda lo que cambies en el panel. */
  storageKey?: string;
  /** Se llama cada vez que cambian el texto o los parámetros desde el panel. */
  onCambio?: (valor: { texto: string; config: ConfigTextoVivo }) => void;
  className?: string;
  /** Úsalo cuando el componente va dentro de un contenedor con posición propia (por ejemplo el hero): ocupa todo el contenedor. */
  relleno?: boolean;
  /** Contenido que va encima del fondo (título, botones, etc.). */
  children?: ReactNode;
};

type Letra = {
  ch: string; gi: number; k: number;
  tx: number; ty: number; hx: number; hy: number;
  x: number; y: number; vx: number; vy: number;
  s0: number; a0: number; w: number; ph: number; sp: number; amp: number; e: number;
};
type Grupo = { g: number; minD: number; n: number };

const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function FondoTextoVivo({
  texto: textoProp = TEXTO_INICIAL,
  config: configProp,
  editable = false,
  storageKey,
  onCambio,
  className,
  relleno = false,
  children,
}: Props) {
  const [texto, setTexto] = useState(textoProp);
  const [config, setConfig] = useState<ConfigTextoVivo>({ ...CONFIG_INICIAL, ...configProp });
  const [abierto, setAbierto] = useState(false);
  const [cargado, setCargado] = useState(false);

  const hostRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cfgRef = useRef(config);
  cfgRef.current = config;

  const onCambioRef = useRef(onCambio);
  onCambioRef.current = onCambio;
  const ultimoEmitido = useRef<string>("");
  const textoEmitido = useRef<string | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);

  // Si el texto cambia desde fuera (por ejemplo desde un CMS), se actualiza.
  // Se ignora el eco del texto que este mismo componente acaba de avisar.
  useEffect(() => {
    if (textoProp === textoEmitido.current) return;
    setTexto(textoProp);
  }, [textoProp]);

  // Recuerda lo que se edite en el panel (solo en modo editable y con storageKey).
  useEffect(() => {
    if (editable && storageKey) {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const v = JSON.parse(raw);
          if (typeof v.texto === "string") setTexto(v.texto);
          if (v.config) setConfig((c) => ({ ...c, ...v.config }));
        }
      } catch {}
    }
    setCargado(true);
  }, [editable, storageKey]);

  // Avisa los cambios hechos desde el panel: nunca al montar, y esperando 600 ms
  // sin cambios nuevos (así mover un control no dispara decenas de guardados).
  useEffect(() => {
    if (!cargado) return;
    const json = JSON.stringify({ texto, config });
    if (ultimoEmitido.current === "") { ultimoEmitido.current = json; return; }
    if (json === ultimoEmitido.current) return;
    if (editable && storageKey) {
      try { localStorage.setItem(storageKey, json); } catch {}
    }
    const id = window.setTimeout(() => {
      ultimoEmitido.current = json;
      textoEmitido.current = texto;
      onCambioRef.current?.({ texto, config });
    }, 600);
    return () => window.clearTimeout(id);
  }, [texto, config, cargado, editable, storageKey]);

  // El panel solo se muestra mientras el fondo está a la vista.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const io = new IntersectionObserver(([en]) => setHeroVisible(en.isIntersecting));
    io.observe(host);
    return () => io.disconnect();
  }, []);

  // Motor del efecto. Se reconstruye solo cuando cambia algo que altera la distribución de las letras.
  useEffect(() => {
    const host = hostRef.current, cv = cvRef.current, ring = ringRef.current;
    if (!host || !cv || !ring) return;
    const ctx = cv.getContext("2d");
    const capa = document.createElement("canvas"), capa2 = document.createElement("canvas");
    const cx1 = capa.getContext("2d"), cx2 = capa2.getContext("2d");
    if (!ctx || !cx1 || !cx2) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SC = 0.5;
    const t0 = texto.replace(/\s+/g, " ").trim();
    let W = 0, H = 0, fs = 20, R = 200, ringR = 0, dpr = 1;
    let fam = "sans-serif", color = "#000", raf = 0, visible = true, last = 0, hxp = 0, hyp = 0;
    let letras: Letra[] = [], grupos: Grupo[] = [];
    const mouse = { x: 0, y: 0, active: false, touch: false, last: 0 };
    const canFilter = "filter" in cx2;

    const envolver = (maxW: number) => {
      const lines: string[] = [];
      let cur = "";
      for (const w of t0.split(" ")) {
        const s = cur ? cur + " " + w : w;
        if (ctx.measureText(s).width > maxW && cur) { lines.push(cur); cur = w; } else cur = s;
      }
      lines.push(cur);
      return lines;
    };

    const layout = () => {
      const r = host.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      capa.width = capa2.width = Math.round(W * dpr * SC);
      capa.height = capa2.height = Math.round(H * dpr * SC);
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!t0) { letras = []; grupos = []; return; }
      const cs = getComputedStyle(host);
      fam = cs.fontFamily || "sans-serif";
      color = cs.getPropertyValue("--fondo-tinta").trim() || cs.color;
      const cfg = cfgRef.current;
      const porGrupo = Math.max(1, Math.round(cfg.palabrasPorGrupo));
      const padX = Math.max(18, W * 0.05), maxW = W - padX * 2;
      let size = 72, lines: string[] = [];
      for (; size > 11; size--) {
        ctx.font = `500 ${size}px ${fam}`;
        lines = envolver(maxW);
        if (lines.length * size * 1.32 <= H * 0.86) break;
      }
      fs = size;
      ctx.font = `500 ${fs}px ${fam}`;
      const lh = fs * 1.32, y0 = (H - lines.length * lh) / 2 + lh * 0.78;
      const spread = Math.min(W, H) * cfg.dispersion;
      letras = []; grupos = [];
      let wi = 0;
      lines.forEach((ln, li) => {
        const x0 = (W - ctx.measureText(ln).width) / 2, ty = y0 + li * lh;
        let pos = 0;
        ln.split(" ").forEach((word) => {
          const gx = Math.floor(wi++ / porGrupo);
          const gr = grupos[gx] ?? (grupos[gx] = { g: reduce ? 1 : 0, minD: 1e9, n: 0 });
          for (let i = 0; i < word.length; i++) {
            const tx = x0 + ctx.measureText(ln.slice(0, pos + i)).width;
            const a = Math.random() * TAU, d = spread * (0.25 + Math.random() * 0.75);
            const hx = clamp(tx + Math.cos(a) * d, 10, W - 10), hy = clamp(ty + Math.sin(a) * d, fs, H - 10);
            letras.push({
              ch: word[i], gi: gx, k: gr.n++, tx, ty, hx, hy,
              x: reduce ? tx : hx, y: reduce ? ty : hy, vx: 0, vy: 0,
              s0: 0.6 + Math.random() * 1.3, a0: Math.random() * TAU,
              w: (Math.random() < 0.5 ? -1 : 1) * (0.3 + Math.random() * 0.9),
              ph: Math.random() * TAU, sp: 0.6 + Math.random() * 0.9, amp: 12 + Math.random() * 30,
              e: reduce ? 1 : 0,
            });
          }
          pos += word.length + 1;
        });
      });
      if (reduce) draw(0, 1);
    };

    const dibujar = (c: Letra, cx: CanvasRenderingContext2D, k: number, t: number, cfg: ConfigTextoVivo) => {
      const e = c.e;
      const A = c.a0 + t * 0.001 * c.w * cfg.giro;
      const rot = ((((A + Math.PI) % TAU) + TAU) % TAU - Math.PI) * (1 - e);
      const s = Math.max(0.25, 1 + (c.s0 - 1) * cfg.variacionTamano);
      const sc = (s + (1 - s) * e) * k;
      const cs = Math.cos(rot) * sc, sn = Math.sin(rot) * sc;
      cx.globalAlpha = reduce ? 0.9 : 0.35 + 0.65 * e;
      cx.setTransform(cs, sn, -sn, cs, c.x * k, c.y * k);
      cx.fillText(c.ch, 0, 0);
    };

    const draw = (t: number, dt: number) => {
      const cfg = cfgRef.current;
      R = Math.max(100, Math.min(W, H) * cfg.radio);
      let mx = mouse.x, my = mouse.y;
      if (!mouse.active) { mx = -9999; my = -9999; }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      const font = `500 ${fs}px ${fam}`;
      ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = "alphabetic";

      if (!reduce) {
        for (const g of grupos) g.minD = 1e9;
        for (const c of letras) {
          const d = Math.hypot(mx - c.tx, my - (c.ty - fs * 0.3)), g = grupos[c.gi];
          if (d < g.minD) g.minD = d;
        }
        for (const g of grupos) {
          const l = Math.max(0, 1 - g.minD / R), tg = l * l * l * (l * (l * 6 - 15) + 10);
          g.g += (tg - g.g) * (tg > g.g ? 0.09 : cfg.liberacion) * dt;
        }
      }

      const damp = Math.pow(cfg.suavidad, dt), amp = cfg.movimiento / 30;
      const usarBlur = !reduce && cfg.desenfoque > 0 && canFilter;
      const lejos: Letra[] = [], cerca: Letra[] = [];
      for (const c of letras) {
        let e = 1;
        if (!reduce) {
          const g = grupos[c.gi];
          e = clamp(g.g * 1.5 - (c.k / g.n) * 0.5, 0, 1);
          e = e * e * (3 - 2 * e);
          const wx = c.hx + Math.sin(t * 0.00035 * c.sp + c.ph) * c.amp * amp;
          const wy = c.hy + Math.cos(t * 0.00025 * c.sp + c.ph) * c.amp * amp;
          const ex = wx + (c.tx - wx) * e, ey = wy + (c.ty - wy) * e;
          c.vx = (c.vx + (ex - c.x) * cfg.intensidad * dt) * damp;
          c.vy = (c.vy + (ey - c.y) * cfg.intensidad * dt) * damp;
          c.x += c.vx * dt; c.y += c.vy * dt;
        } else { c.x = c.tx; c.y = c.ty; }
        c.e = e;
        (usarBlur && e < 0.55 ? lejos : cerca).push(c);
      }

      if (lejos.length) {
        const k = dpr * SC;
        cx1.setTransform(1, 0, 0, 1, 0, 0);
        cx1.clearRect(0, 0, capa.width, capa.height);
        cx1.font = font; cx1.fillStyle = color; cx1.textBaseline = "alphabetic";
        for (const c of lejos) dibujar(c, cx1, k, t, cfg);
        cx2.setTransform(1, 0, 0, 1, 0, 0);
        cx2.clearRect(0, 0, capa2.width, capa2.height);
        cx2.filter = `blur(${cfg.desenfoque * k}px)`;
        cx2.drawImage(capa, 0, 0);
        cx2.filter = "none";
        ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(capa2, 0, 0, cv.width, cv.height);
      }
      for (const c of cerca) dibujar(c, ctx, dpr, t, cfg);
      ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);

      if (!reduce) {
        if (mouse.active) { hxp += (mx - hxp) * 0.08; hyp += (my - hyp) * 0.08; }
        if (Math.abs(R - ringR) > 0.5) { ringR = R; ring.style.width = ring.style.height = R * 2 + "px"; }
        ring.style.transform = `translate(${hxp - R}px,${hyp - R}px)`;
        ring.dataset.on = mouse.active && cfg.mostrarAnillo ? "1" : "0";
      }
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(3, Math.max(0.2, (t - last) / 16.667));
      last = t;
      if (mouse.active && mouse.touch && performance.now() - mouse.last > 2500) mouse.active = false;
      draw(t, dt);
    };
    const start = () => { if (!raf && !reduce && visible && letras.length) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    // Se escucha en window porque el título y los botones del hero quedan encima del fondo
    // y, si no, taparían el cursor justo donde está el texto.
    const mover = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const dentro = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!dentro || (e.target as HTMLElement | null)?.closest?.("[data-panel]")) { mouse.active = false; return; }
      if (!mouse.active) { hxp = e.clientX - r.left; hyp = e.clientY - r.top; }
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      mouse.active = true; mouse.touch = e.pointerType !== "mouse"; mouse.last = performance.now();
    };
    const salir = () => { mouse.active = false; };
    window.addEventListener("pointermove", mover, { passive: true });
    window.addEventListener("pointerdown", mover, { passive: true });
    document.documentElement.addEventListener("pointerleave", salir);
    window.addEventListener("blur", salir);

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); else stop(); });
    io.observe(host);
    const ro = new ResizeObserver(() => { stop(); layout(); start(); });
    ro.observe(host);
    document.fonts?.ready.then(() => { stop(); layout(); start(); });
    layout(); start();

    return () => {
      stop(); io.disconnect(); ro.disconnect();
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerdown", mover);
      document.documentElement.removeEventListener("pointerleave", salir);
      window.removeEventListener("blur", salir);
    };
    // Los demás parámetros se leen en cada cuadro desde cfgRef, sin reconstruir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto, config.palabrasPorGrupo, config.dispersion]);

  const cambiar = (k: keyof ConfigTextoVivo, v: number | boolean) => setConfig((c) => ({ ...c, [k]: v }));

  return (
    <div ref={hostRef} className={`${styles.host} ${relleno ? styles.relleno : ""} ${className ?? ""}`}>
      <canvas ref={cvRef} className={styles.canvas} aria-hidden="true" />
      <div ref={ringRef} className={styles.anillo} data-on="0" aria-hidden="true" />
      <p className={styles.soloLectores}>{texto}</p>
      <div className={styles.contenido}>{children}</div>

      {editable && cargado && heroVisible && createPortal(
        <div className={styles.panelWrap} data-panel>
          <button type="button" className={styles.boton} aria-expanded={abierto} onClick={() => setAbierto((v) => !v)}>
            Efectos del texto <span aria-hidden="true">{abierto ? "▴" : "▾"}</span>
          </button>
          {abierto && (
            <div className={styles.panel}>
              <label className={styles.campo}>
                <span>Texto del fondo</span>
                <textarea rows={5} value={texto} onChange={(e) => setTexto(e.target.value)} />
              </label>
              {CONTROLES.map((c) => (
                <label key={c.k} className={styles.campo}>
                  <span>
                    {c.label}
                    <output>{Number(config[c.k]).toFixed(c.step < 0.01 ? 3 : c.step < 1 ? 2 : 0)}</output>
                  </span>
                  <input
                    type="range" min={c.min} max={c.max} step={c.step} value={config[c.k]}
                    onChange={(e) => cambiar(c.k, Number(e.target.value))}
                  />
                </label>
              ))}
              <label className={styles.check}>
                <input type="checkbox" checked={config.mostrarAnillo} onChange={(e) => cambiar("mostrarAnillo", e.target.checked)} />
                Mostrar anillo del cursor
              </label>
              <div className={styles.acciones}>
                <button type="button" onClick={() => setConfig({ ...CONFIG_INICIAL, ...configProp })}>Restablecer</button>
                <button type="button" onClick={() => navigator.clipboard?.writeText(JSON.stringify({ texto, config }, null, 2))}>
                  Copiar configuración
                </button>
              </div>
            </div>
          )}
        </div>
      ,
        document.body
      )}
    </div>
  );
}
