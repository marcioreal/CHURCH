import React from "react";
import { siFacebook, siInstagram, siYoutube, siTiktok, siX } from "simple-icons";
import { InteractiveEffectCard } from "@/components/InteractiveEffectCard";
import type { AnimacionModuloConfig, PaletaConfig, RedSocialId, RedSocialItem } from "@/data/comunidadData";
import { REDES_SOCIALES_CATALOGO } from "@/data/comunidadData";

// Logos oficiales de cada marca (paquete simple-icons). El color de marca viene con el icono.
const LOGOS: Record<RedSocialId, { path: string; hex: string }> = {
  facebook: siFacebook,
  instagram: siInstagram,
  youtube: siYoutube,
  tiktok: siTiktok,
  x: siX,
};

/** Redes activas que tienen una publicación visible con enlace. */
export function redesActivas(items: RedSocialItem[]) {
  return REDES_SOCIALES_CATALOGO.map((c) => {
    const item = items.find((i) => i.red === c.id);
    return item && item.activa && item.url.trim() ? { item, nombre: c.nombre } : null;
  }).filter((x): x is { item: RedSocialItem; nombre: string } => x !== null);
}

type IntensidadTarjeta = React.ComponentProps<typeof InteractiveEffectCard>["intensidad"];

interface RedesSocialesProps {
  items: RedSocialItem[];
  paleta: PaletaConfig;
  claseEsquinas: string;
  estilo: React.CSSProperties;
  anim: AnimacionModuloConfig;
  intensidad: IntensidadTarjeta;
}

// Sección completa: mismas tarjetas que Ministerios (imagen, etiqueta, título, resumen y pie).
export function RedesSociales({ items, paleta, claseEsquinas, estilo, anim, intensidad }: RedesSocialesProps) {
  const activas = redesActivas(items);
  if (!activas.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {activas.map(({ item, nombre }, i) => {
        const logo = LOGOS[item.red];
        const color = `#${logo.hex}`;
        return (
          <InteractiveEffectCard
            key={item.red}
            anim={anim}
            index={i}
            paleta={paleta}
            intensidad={intensidad}
            style={estilo}
            className={`${claseEsquinas} border overflow-hidden flex flex-col`}
          >
            <a href={item.url.trim()} target="_blank" rel="noreferrer" className="group flex flex-col justify-between flex-1">
              <div>
                <div className="aspect-video overflow-hidden relative" style={{ backgroundColor: color }}>
                  {item.imagen.trim() && (
                    <img
                      src={item.imagen.trim()}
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
                    <svg role="img" aria-label={nombre} viewBox="0 0 24 24" className="w-3 h-3" fill="#FFFFFF">
                      <path d={logo.path} />
                    </svg>
                    {nombre}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="text-lg font-medium leading-snug">{item.titulo.trim() || nombre}</h3>
                  {item.extracto.trim() && (
                    <p style={{ color: paleta.esOscura ? "rgba(248, 250, 252, 0.78)" : `${paleta.primario}C2` }} className="text-xs leading-relaxed line-clamp-3">
                      {item.extracto}
                    </p>
                  )}
                </div>
              </div>
              <div className="px-5 pb-5 pt-3 border-t border-current/15 flex items-center justify-between text-xs font-semibold">
                <span className="opacity-80">{item.fecha.trim()}</span>
                <span style={{ color: paleta.secundario }}>Ver publicación →</span>
              </div>
            </a>
          </InteractiveEffectCard>
        );
      })}
    </div>
  );
}

// Modo "pie": solo logos pequeños, sin texto, para el pie de página.
export function RedesSocialesPie({ items }: { items: RedSocialItem[] }) {
  const activas = redesActivas(items);
  if (!activas.length) return null;
  return (
    <ul className="flex flex-wrap items-center gap-2.5" aria-label="Redes sociales">
      {activas.map(({ item, nombre }) => (
        <li key={item.red}>
          <a
            href={item.url.trim()}
            target="_blank"
            rel="noreferrer"
            aria-label={nombre}
            title={nombre}
            className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center hover:bg-white/15 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
              <path d={LOGOS[item.red].path} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
