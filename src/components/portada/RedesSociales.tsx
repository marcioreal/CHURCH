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

export function redesActivas(items: RedSocialItem[]): RedSocialItem[] {
  return REDES_SOCIALES_CATALOGO.map((c) => items.find((i) => i.red === c.id)).filter(
    (i): i is RedSocialItem => Boolean(i && i.activa && i.url.trim())
  );
}

type IntensidadTarjeta = React.ComponentProps<typeof InteractiveEffectCard>["intensidad"];

interface RedesSocialesProps {
  items: RedSocialItem[];
  paleta: PaletaConfig;
  claseEsquinas: string;
  estilo: React.CSSProperties;
  colorTextoSuave: string;
  anim: AnimacionModuloConfig;
  intensidad: IntensidadTarjeta;
}

// Sección completa: una tarjeta por red, con las mismas animaciones que las demás secciones.
export function RedesSociales({ items, paleta, claseEsquinas, estilo, colorTextoSuave, anim, intensidad }: RedesSocialesProps) {
  const activas = redesActivas(items);
  if (!activas.length) return null;

  return (
    <div className="max-w-[68rem] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {activas.map((item, i) => {
        const catalogo = REDES_SOCIALES_CATALOGO.find((c) => c.id === item.red);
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
            <a href={item.url.trim()} target="_blank" rel="noreferrer" className="group flex flex-col flex-1">
              <div className="aspect-video relative overflow-hidden" style={{ backgroundColor: color }}>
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
                  style={{ backgroundColor: color }}
                  className="absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center shadow-md"
                >
                  <svg role="img" aria-label={catalogo?.nombre} viewBox="0 0 24 24" className="w-5 h-5" fill="#FFFFFF">
                    <path d={logo.path} />
                  </svg>
                </span>
              </div>
              <div className="p-5 space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold uppercase tracking-wider">
                  <span style={{ color: paleta.acentoTexto ?? paleta.acento }}>{catalogo?.nombre}</span>
                  {item.fecha.trim() && <span className="opacity-70 normal-case tracking-normal">· {item.fecha}</span>}
                </div>
                {item.titulo.trim() && <h3 className="text-lg font-medium leading-snug">{item.titulo}</h3>}
                {item.extracto.trim() && (
                  <p style={{ color: colorTextoSuave }} className="text-xs leading-relaxed line-clamp-3">
                    {item.extracto}
                  </p>
                )}
              </div>
              <div style={{ color: paleta.secundario }} className="px-5 pb-5 pt-3 border-t border-current/15 text-xs font-semibold">
                Ver publicación →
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
      {activas.map((item) => {
        const catalogo = REDES_SOCIALES_CATALOGO.find((c) => c.id === item.red);
        return (
          <li key={item.red}>
            <a
              href={item.url.trim()}
              target="_blank"
              rel="noreferrer"
              aria-label={catalogo?.nombre}
              title={catalogo?.nombre}
              className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d={LOGOS[item.red].path} />
              </svg>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
