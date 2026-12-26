"use client";

import React from "react";
import { Calendar, Clock, MapPin, ArrowUpRight } from "lucide-react";
import {
  AnimacionModuloConfig,
  EstiloEventosTipo,
  IntensidadAnimacionBloque,
  NoticiaEventoItem,
  PaletaConfig,
} from "@/data/comunidadData";
import { InteractiveEffectCard } from "@/components/InteractiveEffectCard";

interface EditorialEventsSectionProps {
  items: NoticiaEventoItem[];
  paleta: PaletaConfig;
  anim: AnimacionModuloConfig;
  claseEsquinas: string;
  estiloTarjeta: (destacada?: boolean) => React.CSSProperties;
  estiloEventos?: EstiloEventosTipo;
  onSelectEvento: (item: NoticiaEventoItem) => void;
  intensidad?: Exclude<IntensidadAnimacionBloque, "heredar-global">;
}

function FechaBadge({
  ev,
  paleta,
  claseEsquinas,
  size = "md",
  overlay = false,
}: {
  ev: NoticiaEventoItem;
  paleta: PaletaConfig;
  claseEsquinas: string;
  size?: "sm" | "md" | "lg";
  overlay?: boolean;
}) {
  const destacada = overlay || Boolean(ev.destacado);
  const bg = destacada ? paleta.secundario : `${paleta.secundario}1A`;
  const fg = destacada ? (paleta.esOscura ? "#090D16" : "#FFFFFF") : paleta.secundario;
  const dims =
    size === "lg"
      ? "px-3.5 py-2 min-w-14"
      : size === "sm"
      ? "w-16 h-16"
      : "w-20 h-20";

  return (
    <div
      style={{ backgroundColor: bg, color: fg }}
      className={`${claseEsquinas} ${dims} flex flex-col items-center justify-center shrink-0 text-center ${
        overlay ? "absolute top-3.5 left-3.5 shadow-md" : ""
      }`}
    >
      <span className={`${size === "lg" ? "text-xl" : "text-2xl"} font-semibold leading-none tabular-nums`}>
        {ev.diaNumero}
      </span>
      <span className="text-[10px] font-semibold uppercase tracking-wider mt-1">
        {ev.mesCorto}
      </span>
    </div>
  );
}

export function EditorialEventsSection({
  items,
  paleta,
  anim,
  claseEsquinas,
  estiloTarjeta,
  estiloEventos = "agenda-editorial",
  onSelectEvento,
  intensidad = "moderada",
}: EditorialEventsSectionProps) {
  if (!items?.length) return null;

  const colorTextoSuave = paleta.esOscura ? "rgba(248, 250, 252, 0.78)" : `${paleta.primario}C2`;

  if (estiloEventos === "agenda-editorial") {
    return (
      <div className="space-y-4">
        {items.map((ev, idx) => (
          <InteractiveEffectCard
            key={ev.id}
            anim={anim}
            index={idx}
            paleta={paleta}
            intensidad={intensidad}
            onClick={() => onSelectEvento(ev)}
            style={estiloTarjeta(Boolean(ev.destacado))}
            className={`${claseEsquinas} border p-5 sm:p-6 cursor-pointer transition-all`}
          >
            <div className="flex flex-col md:flex-row md:items-center gap-5 sm:gap-7">
              <div className="flex items-center gap-4 shrink-0">
                <FechaBadge ev={ev} paleta={paleta} claseEsquinas={claseEsquinas} />
                <div className={`hidden sm:block w-28 h-20 ${claseEsquinas} overflow-hidden shrink-0`}>
                  <img
                    src={ev.imagen}
                    alt={ev.titulo}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                  <span style={{ color: paleta.acento }} className="uppercase tracking-wider">
                    {ev.tipo}
                  </span>
                  <span className="opacity-40">•</span>
                  <span style={{ color: colorTextoSuave }} className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {ev.lugarHora}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-medium leading-snug">{ev.titulo}</h3>
                <p style={{ color: colorTextoSuave }} className="text-sm line-clamp-2 leading-relaxed">
                  {ev.resumen}
                </p>
              </div>

              <span
                style={{ borderColor: `${paleta.secundario}70`, color: paleta.secundario }}
                className={`${claseEsquinas} shrink-0 self-start md:self-center inline-flex items-center gap-1.5 px-4 py-2.5 border text-xs font-semibold uppercase tracking-wider`}
              >
                Detalles <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </InteractiveEffectCard>
        ))}
      </div>
    );
  }

  if (estiloEventos === "destacado-mas-lista") {
    const [principal, ...resto] = items;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6">
          <InteractiveEffectCard
            anim={anim}
            index={0}
            paleta={paleta}
            intensidad={intensidad}
            onClick={() => onSelectEvento(principal)}
            style={estiloTarjeta(true)}
            className={`${claseEsquinas} border overflow-hidden h-full flex flex-col justify-between cursor-pointer`}
          >
            <div className="relative h-60 sm:h-64 overflow-hidden">
              <img
                src={principal.imagen}
                alt={principal.titulo}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <FechaBadge ev={principal} paleta={paleta} claseEsquinas={claseEsquinas} size="lg" overlay />
            </div>

            <div className="p-6 sm:p-7 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <span style={{ color: paleta.acento }} className="text-xs font-semibold uppercase tracking-wider">
                  {principal.tipo} · {principal.lugarHora}
                </span>
                <h3 className="text-2xl font-medium leading-snug">{principal.titulo}</h3>
                <p style={{ color: colorTextoSuave }} className="text-sm leading-relaxed">
                  {principal.resumen}
                </p>
              </div>
              <span
                style={{ color: paleta.secundario }}
                className="pt-3 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1"
              >
                Ver información completa <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </InteractiveEffectCard>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between gap-4">
          {resto.map((ev, idx) => (
            <InteractiveEffectCard
              key={ev.id}
              anim={anim}
              index={idx + 1}
              paleta={paleta}
              intensidad={intensidad}
              onClick={() => onSelectEvento(ev)}
              style={estiloTarjeta(false)}
              className={`${claseEsquinas} border p-5 cursor-pointer flex items-center gap-4`}
            >
              <FechaBadge ev={ev} paleta={paleta} claseEsquinas={claseEsquinas} size="sm" />
              <div className="min-w-0 flex-1 space-y-1">
                <span style={{ color: paleta.acento }} className="text-[11px] font-semibold uppercase tracking-wider block">
                  {ev.tipo} · {ev.lugarHora}
                </span>
                <h4 className="font-semibold text-base leading-snug truncate">{ev.titulo}</h4>
                <p style={{ color: colorTextoSuave }} className="text-xs line-clamp-2">
                  {ev.resumen}
                </p>
              </div>
            </InteractiveEffectCard>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {items.map((ev, idx) => (
        <InteractiveEffectCard
          key={ev.id}
          anim={anim}
          index={idx}
          paleta={paleta}
          intensidad={intensidad}
          onClick={() => onSelectEvento(ev)}
          style={estiloTarjeta(Boolean(ev.destacado))}
          className={`${claseEsquinas} border overflow-hidden flex flex-col justify-between cursor-pointer`}
        >
          <div>
            <div className="relative h-48 overflow-hidden">
              <img
                src={ev.imagen}
                alt={ev.titulo}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <FechaBadge ev={ev} paleta={paleta} claseEsquinas={claseEsquinas} size="sm" overlay />
            </div>
            <div className="p-5 space-y-2">
              <span
                style={{ color: paleta.acento }}
                className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                {ev.tipo}
              </span>
              <h3 className="text-lg font-medium leading-snug">{ev.titulo}</h3>
              <p style={{ color: colorTextoSuave }} className="text-xs leading-relaxed line-clamp-3">
                {ev.resumen}
              </p>
            </div>
          </div>

          <div className="px-5 pb-5 pt-3 border-t border-current/15 flex items-center justify-between text-xs font-semibold">
            <span className="opacity-80 inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              {ev.lugarHora}
            </span>
            <span style={{ color: paleta.secundario }} className="shrink-0">
              Ver →
            </span>
          </div>
        </InteractiveEffectCard>
      ))}
    </div>
  );
}