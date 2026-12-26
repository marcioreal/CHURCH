"use client";

import React from "react";

interface PaletaMapa {
  fondoAlterno: string;
  primario: string;
  secundario: string;
  esOscura: boolean;
}

export function StyledLocationMap({
  direccion,
  nombreComunidad,
  paleta,
  claseEsquinas = "rounded-none",
}: {
  direccion: string;
  nombreComunidad: string;
  paleta: PaletaMapa;
  claseEsquinas?: string;
}) {
  const query = encodeURIComponent(`${nombreComunidad} ${direccion}`.trim());
  const src = `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div
      style={{ backgroundColor: paleta.fondoAlterno }}
      className={`relative w-full h-full min-h-72 overflow-hidden ${claseEsquinas}`}
    >
      <iframe
        title={`Mapa de ${nombreComunidad}`}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full h-full border-0 block"
        style={{ filter: "grayscale(0.6) contrast(1.05)" }}
      />
      {/* Capa de color de la marca: el iframe de Google no admite estilos propios. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: paleta.primario, mixBlendMode: "color", opacity: 0.45 }}
      />
    </div>
  );
}