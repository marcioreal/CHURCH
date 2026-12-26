"use client";

import React, { useEffect, useRef } from "react";

export type TipoAnimacionHero =
  | "cruz-particulas"
  | "paloma-brillos"
  | "rayos-gracia"
  | "ninguna";

function normalizarHex(color?: string, fallback = "#D4AF37"): string {
  if (typeof color !== "string") return fallback;
  const limpio = color.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(limpio)) {
    return limpio;
  }
  return fallback;
}

export default function HeroCanvasAnimation({
  tipo = "cruz-particulas",
  colorPrincipal = "#D4AF37",
}: {
  tipo?: TipoAnimacionHero;
  colorPrincipal?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (tipo === "ninguna") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hex = normalizarHex(colorPrincipal, "#D4AF37");

    const sprite = document.createElement("canvas");
    sprite.width = 32;
    sprite.height = 32;
    const octx = sprite.getContext("2d");
    if (octx) {
      const grad = octx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.35, hex);
      grad.addColorStop(1, "transparent");
      octx.fillStyle = grad;
      octx.fillRect(0, 0, 32, 32);
    }

    const total = tipo === "rayos-gracia" ? 28 : 42;
    const particulas = Array.from({ length: total }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 8 + (i % 5) * 4,
      vel: 0.00025 + (i % 4) * 0.00012,
      fase: i * 0.7,
    }));

    let rafId = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const render = (now: number) => {
      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || 1;
      ctx.clearRect(0, 0, w, h);

      for (const p of particulas) {
        const yNorm = (p.y + now * p.vel) % 1;
        const x = p.x * w + Math.sin(now * 0.0008 + p.fase) * 18;
        const y = (1 - yNorm) * h;
        const alpha = 0.25 + 0.35 * Math.sin(now * 0.002 + p.fase);

        ctx.save();
        ctx.globalAlpha = Math.max(0.05, alpha);
        ctx.drawImage(sprite, x - p.r / 2, y - p.r / 2, p.r, p.r);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [tipo, colorPrincipal]);

  if (tipo === "ninguna") return null;

  return <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />;
}