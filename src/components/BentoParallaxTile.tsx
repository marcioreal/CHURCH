"use client";

import React, { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { AnimacionModuloConfig, PaletaConfig } from "@/data/comunidadData";

interface BentoParallaxTileProps {
  imagen: string;
  tag: string;
  titulo: string;
  meta: string;
  resumen?: string;
  paleta: PaletaConfig;
  anim: AnimacionModuloConfig;
  index: number;
  className?: string;
  onClick?: () => void;
  tiltDeg?: number;
  slidePx?: number;
  liftPx?: number;
}

export function BentoParallaxTile({
  imagen,
  tag,
  titulo,
  meta,
  resumen,
  paleta,
  anim,
  index,
  className = "",
  onClick,
  tiltDeg = 10,
  slidePx = 20,
  liftPx = 34,
}: BentoParallaxTileProps) {
  const cellRef = useRef<HTMLDivElement>(null);
  const tileRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLImageElement>(null);
  const fgLayerRef = useRef<HTMLImageElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cell = cellRef.current;
    const tile = tileRef.current;
    if (!cell || !tile) return;

    const FOLLOW = 9;
    const REST = 0.0015;
    let frameId = 0;
    let lastStamp = 0;

    const state = {
      aimX: 0,
      aimY: 0,
      aimOn: 0,
      x: 0,
      y: 0,
      on: 0,
      hover: false,
      finger: null as number | null,
      keyed: false,
    };

    function aimAt(clientX: number, clientY: number) {
      if (!cell) return;
      const box = cell.getBoundingClientRect();
      if (!box.width || !box.height) return;
      state.aimX = Math.max(-1, Math.min(1, ((clientX - box.left) / box.width) * 2 - 1));
      state.aimY = Math.max(-1, Math.min(1, ((clientY - box.top) / box.height) * 2 - 1));
    }

    function draw() {
      if (!tile) return;
      const t = tiltDeg;
      const s = slidePx;

      tile.style.transform = t
        ? `rotateX(${(-state.y * t * state.on).toFixed(2)}deg) rotateY(${(
            state.x *
            t *
            state.on
          ).toFixed(2)}deg)`
        : "";

      if (bgLayerRef.current) {
        const k1 = s * 0.45 * state.on;
        bgLayerRef.current.style.transform = k1
          ? `translate3d(${(-state.x * k1).toFixed(2)}px, ${(-state.y * k1).toFixed(2)}px, 0) scale(1.16)`
          : "scale(1.16)";
      }

      if (fgLayerRef.current) {
        const k2 = s * 1.15 * state.on;
        fgLayerRef.current.style.transform = k2
          ? `translate3d(${(-state.x * k2).toFixed(2)}px, ${(-state.y * k2).toFixed(2)}px, 0) scale(1.18)`
          : "scale(1.18)";
      }

      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle at ${(
          50 +
          state.x * 50
        ).toFixed(1)}% ${(50 + state.y * 50).toFixed(
          1
        )}%, rgba(255, 248, 230, 0.34), transparent 52%)`;
        glareRef.current.style.opacity = state.on.toFixed(3);
      }

      if (copyRef.current) {
        copyRef.current.style.transform = !state.on
          ? ""
          : `translate3d(${(state.x * 5 * state.on).toFixed(2)}px, ${(-7 * state.on).toFixed(
              2
            )}px, ${(liftPx * state.on).toFixed(1)}px)`;
      }
    }

    function tick(stamp: number) {
      frameId = 0;
      const dt = lastStamp ? Math.min(0.05, (stamp - lastStamp) / 1000) : 1 / 60;
      lastStamp = stamp;
      const mix = 1 - Math.exp(-FOLLOW * dt);

      const dx = state.aimX - state.x;
      const dy = state.aimY - state.y;
      const dOn = state.aimOn - state.on;

      if (Math.abs(dx) < REST && Math.abs(dy) < REST && Math.abs(dOn) < REST) {
        state.x = state.aimX;
        state.y = state.aimY;
        state.on = state.aimOn;
        draw();
        lastStamp = 0;
        return;
      }

      state.x += dx * mix;
      state.y += dy * mix;
      state.on += dOn * mix;
      draw();
      frameId = requestAnimationFrame(tick);
    }

    function wake() {
      if (frameId) return;
      lastStamp = 0;
      frameId = requestAnimationFrame(tick);
    }

    function decide() {
      const active = state.hover || state.finger !== null || state.keyed;
      state.aimOn = active ? 1 : 0;
      if (!active) {
        state.aimX = 0;
        state.aimY = 0;
      } else if (state.keyed && !state.hover && state.finger === null) {
        state.aimX = 0.42;
        state.aimY = -0.55;
      }
      wake();
    }

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      state.hover = true;
      aimAt(e.clientX, e.clientY);
      decide();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" && state.finger !== e.pointerId) return;
      if (e.pointerType !== "touch") state.hover = true;
      aimAt(e.clientX, e.clientY);
      wake();
    };

    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      state.hover = false;
      decide();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      state.finger = e.pointerId;
      aimAt(e.clientX, e.clientY);
      decide();
    };

    const onPointerUpOrCancel = (e: PointerEvent) => {
      if (state.finger !== e.pointerId) return;
      state.finger = null;
      decide();
    };

    const onFocus = () => {
      state.keyed = true;
      decide();
    };

    const onBlur = () => {
      state.keyed = false;
      decide();
    };

    tile.addEventListener("pointerenter", onPointerEnter);
    tile.addEventListener("pointermove", onPointerMove);
    tile.addEventListener("pointerleave", onPointerLeave);
    tile.addEventListener("pointerdown", onPointerDown);
    tile.addEventListener("pointerup", onPointerUpOrCancel);
    tile.addEventListener("pointercancel", onPointerUpOrCancel);
    tile.addEventListener("focus", onFocus);
    tile.addEventListener("blur", onBlur);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      tile.removeEventListener("pointerenter", onPointerEnter);
      tile.removeEventListener("pointermove", onPointerMove);
      tile.removeEventListener("pointerleave", onPointerLeave);
      tile.removeEventListener("pointerdown", onPointerDown);
      tile.removeEventListener("pointerup", onPointerUpOrCancel);
      tile.removeEventListener("pointercancel", onPointerUpOrCancel);
      tile.removeEventListener("focus", onFocus);
      tile.removeEventListener("blur", onBlur);
    };
  }, [tiltDeg, slidePx, liftPx]);

  const retraso =
    anim.cascada === "simultaneo"
      ? 0
      : anim.cascada === "rapido"
      ? index * 0.08
      : anim.cascada === "onda"
      ? Math.sin(index * 0.7) * 0.12 + index * 0.07
      : index * 0.18;

  return (
    <motion.div
      ref={cellRef}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: retraso, ease: "easeOut" }}
      style={{ perspective: "900px" }}
      className={`relative min-w-0 ${className}`}
    >
      <div
        ref={tileRef}
        tabIndex={0}
        role="button"
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.();
          }
        }}
        style={{
          transformStyle: "preserve-3d",
          boxShadow: "0 20px 38px -20px rgba(0, 0, 0, 0.75)",
        }}
        className="relative block w-full h-full min-h-[290px] rounded-[inherit] overflow-hidden cursor-pointer select-none focus-visible:outline-2"
      >
        {/* Capa 1: Fondo profundo (velocidad lenta 0.45x) */}
        <img
          ref={bgLayerRef}
          src={imagen}
          alt=""
          aria-hidden="true"
          style={{ transform: "scale(1.16)" }}
          className="absolute inset-0 w-full h-full object-cover blur-[2px] brightness-75 will-change-transform"
        />

        {/* Capa 2: Primer plano nítido (velocidad rápida 1.15x) */}
        <img
          ref={fgLayerRef}
          src={imagen}
          alt={titulo}
          style={{
            transform: "scale(1.18)",
            maskImage: "linear-gradient(to top, black 55%, rgba(0,0,0,0.45) 100%)",
            WebkitMaskImage: "linear-gradient(to top, black 55%, rgba(0,0,0,0.45) 100%)",
          }}
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
        />

        {/* Velo inferior para contraste garantizado del texto */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-none"
        />

        {/* Halo de brillo que sigue al cursor (Glare) */}
        <div
          ref={glareRef}
          aria-hidden="true"
          className="absolute inset-0 z-10 opacity-0 pointer-events-none"
        />

        {/* Texto flotante con elevación 3D (Text Lift) */}
        <div
          ref={copyRef}
          className="absolute inset-x-0 bottom-0 z-20 p-6 flex flex-col gap-1.5 pointer-events-none text-white will-change-transform"
        >
          <span
            style={{
              backgroundColor: paleta.secundario,
              color: paleta.esOscura ? "#090D16" : "#FFFFFF",
            }}
            className="self-start mb-1 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide"
          >
            {tag}
          </span>
          <h3 className="text-xl font-bold leading-tight drop-shadow">{titulo}</h3>
          {resumen && (
            <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
              {resumen}
            </p>
          )}
          <span className="text-xs font-semibold text-white/90 pt-1">{meta}</span>
        </div>
      </div>
    </motion.div>
  );
}