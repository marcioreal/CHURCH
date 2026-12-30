import React from "react";
import { siFacebook, siInstagram, siYoutube, siTiktok, siX } from "simple-icons";
import type { PaletaConfig, RedSocialId, RedSocialItem } from "@/data/comunidadData";
import { REDES_SOCIALES_CATALOGO } from "@/data/comunidadData";

// Logos oficiales de cada marca (paquete simple-icons). El color de marca viene con el icono.
const LOGOS: Record<RedSocialId, { path: string; hex: string }> = {
  facebook: siFacebook,
  instagram: siInstagram,
  youtube: siYoutube,
  tiktok: siTiktok,
  x: siX,
};

interface RedesSocialesProps {
  items: RedSocialItem[];
  paleta: PaletaConfig;
  claseEsquinas: string;
  estilo: React.CSSProperties;
  colorTextoSuave: string;
}

export function RedesSociales({ items, paleta, claseEsquinas, estilo, colorTextoSuave }: RedesSocialesProps) {
  const activas = REDES_SOCIALES_CATALOGO.map((c) => items.find((i) => i.red === c.id))
    .filter((i): i is RedSocialItem => Boolean(i && i.activa && i.url.trim()));

  if (!activas.length) return null;

  return (
    <div className="max-w-[68rem] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {activas.map((item) => {
        const catalogo = REDES_SOCIALES_CATALOGO.find((c) => c.id === item.red);
        const logo = LOGOS[item.red];
        return (
          <a
            key={item.red}
            href={item.url.trim()}
            target="_blank"
            rel="noreferrer"
            style={estilo}
            className={`${claseEsquinas} group border overflow-hidden flex flex-col`}
          >
            <div className="aspect-video relative overflow-hidden" style={{ backgroundColor: `#${logo.hex}` }}>
              {item.imagen.trim() && (
                <img
                  src={item.imagen.trim()}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}
              <span
                style={{ backgroundColor: `#${logo.hex}` }}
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
        );
      })}
    </div>
  );
}
