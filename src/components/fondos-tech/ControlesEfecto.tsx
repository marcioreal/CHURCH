"use client";

import {
  CONFIG_EFECTO,
  CONTROLES_NUMERICOS,
  EFECTOS_FONDO,
  type ConfigEfecto,
  type EfectoFondo,
} from "./FondoEfectos";

type Props = {
  efecto: EfectoFondo;
  configuracion?: Partial<ConfigEfecto>;
  // Valores propios de la sección (por ejemplo, colores de la paleta) antes de los guardados.
  base?: Partial<ConfigEfecto>;
  textoPorDefecto: string;
  onEfecto: (valor: EfectoFondo) => void;
  onConfig: (valor: Partial<ConfigEfecto> | undefined) => void;
};

export function ControlesEfecto({ efecto, configuracion, base, textoPorDefecto, onEfecto, onConfig }: Props) {
  const ajustes: ConfigEfecto = { ...CONFIG_EFECTO, ...base, texto: textoPorDefecto, ...configuracion };
  const cambiar = <K extends keyof ConfigEfecto>(k: K, v: ConfigEfecto[K]) =>
    onConfig({ ...configuracion, [k]: v } as Partial<ConfigEfecto>);

  return (
    <div className="p-3 rounded-xl border bg-white space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
        <select value={efecto} onChange={(e) => onEfecto(e.target.value as EfectoFondo)} className="px-3 py-2 rounded-xl border bg-white text-xs font-semibold">
          {EFECTOS_FONDO.map((ef) => <option key={ef.valor} value={ef.valor}>{ef.nombre}</option>)}
        </select>
        <label className="inline-flex items-center gap-2">
          Color principal
          <input type="color" value={ajustes.color} onChange={(e) => cambiar("color", e.target.value)} className="h-8 w-12 rounded-lg border cursor-pointer" />
        </label>
        <label className="inline-flex items-center gap-2">
          Acento
          <input type="color" value={ajustes.colorSecundario} onChange={(e) => cambiar("colorSecundario", e.target.value)} className="h-8 w-12 rounded-lg border cursor-pointer" />
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={ajustes.mostrarCursor} onChange={(e) => cambiar("mostrarCursor", e.target.checked)} />
          Responder al cursor
        </label>
        <button type="button" onClick={() => onConfig(undefined)} className="px-3 py-1.5 rounded-lg border bg-white cursor-pointer">Restablecer</button>
      </div>
      {efecto === "constelacion-palabras" && (
        <input type="text" value={ajustes.texto} onChange={(e) => cambiar("texto", e.target.value)} placeholder="Palabras separadas por |" className="w-full px-3 py-2 rounded-xl border bg-white text-xs" />
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {CONTROLES_NUMERICOS.map((c) => (
          <label key={c.k} className="grid gap-1 text-xs font-bold">
            <span className="flex justify-between">{c.label} <output className="opacity-60">{ajustes[c.k].toFixed(2)}</output></span>
            <input type="range" min={c.min} max={c.max} step={c.step} value={ajustes[c.k]} onChange={(e) => cambiar(c.k, Number(e.target.value))} />
          </label>
        ))}
      </div>
    </div>
  );
}
