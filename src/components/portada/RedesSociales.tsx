import React from "react";
import { siFacebook, siInstagram, siYoutube, siTiktok, siX } from "simple-icons";
import { InteractiveEffectCard } from "@/components/InteractiveEffectCard";
import type { AnimacionModuloConfig, PaletaConfig, RedSocialId, TarjetaRed } from "@/data/comunidadData";
import { REDES_SOCIALES_CATALOGO } from "@/data/comunidadData";

// Logos oficiales (simple-icons). Para "otra" red se usa un icono de enlace neutro.
const LOGOS: Record<RedSocialId, { path: string; hex: string }> = {
  facebook: siFacebook,
  instagram: siInstagram,
  youtube: siYoutube,
  tiktok: siTiktok,
  x: siX,
};
const ENLACE_GENERICO = "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71";

export interface TarjetaVisible {
  tarjeta: TarjetaRed;
  nombre: string;
  color: string;
  icono: (clase: string, colorIcono: string) => React.ReactNode;
}

function iconoDe(red: RedSocialId | "otra", clase: string, colorIcono: string) {
  if (red === "otra") {
    return (
      <svg viewBox="0 0 24 24" className={clase} fill="none" stroke={colorIcono} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d={ENLACE_GENERICO} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={clase} fill={colorIcono} aria-hidden="true">
      <path d={LOGOS[red].path} />
    </svg>
  );
}

/** Tarjetas que se muestran: publicadas y con enlace. Mantienen el orden que eligió el cliente. */
export function redesActivas(items: TarjetaRed[]): TarjetaVisible[] {
  return items
    .filter((t) => t.publicada && t.url.trim() && (t.red === "otra" || REDES_SOCIALES_CATALOGO.some((c) => c.id === t.red)))
    .map((t) => {
      if (t.red === "otra") {
        return { tarjeta: t, nombre: t.nombreOtra.trim() || "Enlace", color: "#475569", icono: (c: string, col: string) => iconoDe("otra", c, col) };
      }
      const catalogo = REDES_SOCIALES_CATALOGO.find((c) => c.id === t.red)!;
      return { tarjeta: t, nombre: catalogo.nombre, color: `#${LOGOS[t.red as RedSocialId].hex}`, icono: (c: string, col: string) => iconoDe(t.red as RedSocialId, c, col) };
    });
}

type IntensidadTarjeta = React.ComponentProps<typeof InteractiveEffectCard>["intensidad"];

interface RedesSocialesProps {
  items: TarjetaRed[];
  paleta: PaletaConfig;
  claseEsquinas: string;
  estilo: React.CSSProperties;
  anim: AnimacionModuloConfig;
  intensidad: IntensidadTarjeta;
}

// Sección completa: mismas tarjetas que Ministerios (imagen, etiqueta, título, resumen y pie).
export function RedesSociales({ items, paleta, claseEsquinas, estilo, anim, intensidad }: RedesSocialesProps) {
  const visibles = redesActivas(items);
  if (!visibles.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {visibles.map(({ tarjeta: t, nombre, color, icono }, i) => (
        <InteractiveEffectCard
          key={t.id}
          anim={anim}
          index={i}
          paleta={paleta}
          intensidad={intensidad}
          style={estilo}
          className={`${claseEsquinas} border overflow-hidden flex flex-col`}
        >
          <a href={t.url.trim()} target="_blank" rel="noreferrer" className="group flex flex-col justify-between flex-1">
            <div>
              <div className="aspect-video overflow-hidden relative" style={{ backgroundColor: color }}>
                {t.imagen.trim() && (
                  <img
                    src={t.imagen.trim()}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <span
                  style={{ backgroundColor: color, color: "#FFFFFF" }}
                  className={`${claseEsquinas} absolute top-3 left-3 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-md`}
                >
                  {icono("w-3 h-3", "#FFFFFF")}
                  {nombre}
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h3 className="text-lg font-medium leading-snug">{t.titulo.trim() || nombre}</h3>
                {t.extracto.trim() && (
                  <p style={{ color: paleta.esOscura ? "rgba(248, 250, 252, 0.78)" : `${paleta.primario}C2` }} className="text-xs leading-relaxed line-clamp-3">
                    {t.extracto}
                  </p>
                )}
              </div>
            </div>
            <div className="px-5 pb-5 pt-3 border-t border-current/15 flex items-center justify-between text-xs font-semibold">
              <span className="opacity-80">{t.fecha.trim()}</span>
              <span style={{ color: paleta.secundario }}>Ver publicación →</span>
            </div>
          </a>
        </InteractiveEffectCard>
      ))}
    </div>
  );
}

// Modo "pie": solo logos pequeños, sin texto, para el pie de página.
export function RedesSocialesPie({ items }: { items: TarjetaRed[] }) {
  const visibles = redesActivas(items);
  if (!visibles.length) return null;
  return (
    <ul className="flex flex-wrap items-center gap-2.5" aria-label="Redes sociales">
      {visibles.map(({ tarjeta: t, nombre, icono }) => (
        <li key={t.id}>
          <a
            href={t.url.trim()}
            target="_blank"
            rel="noreferrer"
            aria-label={nombre}
            title={nombre}
            className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center hover:bg-white/15 transition-colors"
          >
            {icono("w-4 h-4", "currentColor")}
          </a>
        </li>
      ))}
    </ul>
  );
}
