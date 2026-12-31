import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { REDES_SOCIALES_CATALOGO, type TarjetaRed } from "@/data/comunidadData";

const URL_VALIDA = /^https?:\/\/\S+$/i;

interface EditorTarjetaRedProps {
  tarjeta: TarjetaRed;
  posicion: number;
  total: number;
  mensajeMiniatura?: string;
  onCambiar: (cambios: Partial<TarjetaRed>) => void;
  onSubir: () => void;
  onBajar: () => void;
  onQuitar: () => void;
  onObtenerMiniatura: () => void;
}

const campo = "w-full px-3 py-2 rounded-xl border text-xs";
const etiqueta = "block text-xs font-bold mb-1";
const ayuda = "mt-1 text-[11px] text-slate-500";
const error = "mt-1 text-xs font-semibold text-rose-700";

// Una tarjeta del cliente: elegir red, decidir si se publica y completar sus datos.
// Las etiquetas van arriba del campo; los errores aparecen al salir del campo.
export function EditorTarjetaRed({ tarjeta: t, posicion, total, mensajeMiniatura, onCambiar, onSubir, onBajar, onQuitar, onObtenerMiniatura }: EditorTarjetaRedProps) {
  const id = (nombre: string) => `${nombre}-${t.id}`;
  const nombreRed = t.red === "otra" ? t.nombreOtra.trim() : REDES_SOCIALES_CATALOGO.find((c) => c.id === t.red)?.nombre ?? "";
  const sinRed = !t.red;
  const sinNombreOtra = t.red === "otra" && !t.nombreOtra.trim();
  const urlInvalida = t.url.trim() !== "" && !URL_VALIDA.test(t.url.trim());
  const sinUrlPublicada = t.publicada && !t.url.trim();

  return (
    <li>
      <fieldset className="p-5 rounded-2xl border space-y-4">
        <legend className="px-2 text-xs font-bold flex items-center gap-2">
          Tarjeta {posicion + 1} de {total}
          {nombreRed && <span className="font-semibold text-slate-500">· {nombreRed}</span>}
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${t.publicada ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
            {t.publicada ? "Publicada" : "Oculta"}
          </span>
        </legend>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={id("red")} className={etiqueta}>Red social</label>
            <select
              id={id("red")}
              value={t.red}
              aria-invalid={sinRed && t.publicada}
              aria-describedby={sinRed && t.publicada ? id("aviso-red") : undefined}
              onChange={(e) => onCambiar({ red: e.target.value as TarjetaRed["red"] })}
              className={campo}
            >
              <option value="">Elige una red</option>
              {REDES_SOCIALES_CATALOGO.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
              <option value="otra">Otra (blog, WhatsApp, sitio...)</option>
            </select>
            {sinRed && t.publicada && <p id={id("aviso-red")} className={error}>Elige la red para publicarla.</p>}
          </div>

          {t.red === "otra" && (
            <div>
              <label htmlFor={id("nombre")} className={etiqueta}>Nombre que se muestra</label>
              <input
                id={id("nombre")}
                type="text"
                maxLength={40}
                value={t.nombreOtra}
                aria-invalid={sinNombreOtra && t.publicada}
                aria-describedby={sinNombreOtra && t.publicada ? id("aviso-nombre") : undefined}
                placeholder="Ej. Blog de la iglesia"
                onChange={(e) => onCambiar({ nombreOtra: e.target.value })}
                className={campo}
              />
              {sinNombreOtra && t.publicada && <p id={id("aviso-nombre")} className={error}>Escribe el nombre para publicarla.</p>}
            </div>
          )}
        </div>

        <div>
          <label htmlFor={id("url")} className={etiqueta}>Enlace</label>
          <input
            id={id("url")}
            type="url"
            inputMode="url"
            autoComplete="url"
            value={t.url}
            placeholder="https://..."
            aria-invalid={(urlInvalida || sinUrlPublicada) || undefined}
            aria-describedby={id("ayuda-url")}
            onChange={(e) => onCambiar({ url: e.target.value })}
            className={campo}
          />
          <p id={id("ayuda-url")} className={ayuda}>Pega el enlace al perfil o a la publicación completa, con https://</p>
          {urlInvalida && <p className={error}>El enlace debe empezar con https://</p>}
          {sinUrlPublicada && <p className={error}>Para publicarla, pega el enlace.</p>}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <button type="button" disabled={!t.url.trim()} onClick={onObtenerMiniatura} className="px-3 py-2 rounded-xl border bg-white text-xs font-bold cursor-pointer disabled:opacity-40">
            Obtener miniatura del enlace
          </button>
          {mensajeMiniatura && <span role="status" className="text-xs font-semibold text-slate-700">{mensajeMiniatura}</span>}
        </div>
        <div>
          <label htmlFor={id("imagen")} className={etiqueta}>Dirección de la miniatura</label>
          <input id={id("imagen")} type="url" inputMode="url" value={t.imagen} placeholder="https://... (opcional)" onChange={(e) => onCambiar({ imagen: e.target.value })} className={campo} />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={id("titulo")} className={etiqueta}>Título</label>
            <input id={id("titulo")} type="text" maxLength={120} value={t.titulo} placeholder={nombreRed || "Ej. Culto de domingo"} onChange={(e) => onCambiar({ titulo: e.target.value })} className={campo} />
            <p className={ayuda}>Si lo dejas vacío, se muestra el nombre de la red.</p>
          </div>
          <div>
            <label htmlFor={id("fecha")} className={etiqueta}>Fecha</label>
            <input id={id("fecha")} type="text" maxLength={30} value={t.fecha} placeholder="Ej. 28 dic" onChange={(e) => onCambiar({ fecha: e.target.value })} className={campo} />
          </div>
        </div>

        <div>
          <label htmlFor={id("extracto")} className={etiqueta}>Resumen</label>
          <textarea id={id("extracto")} rows={2} maxLength={240} value={t.extracto} placeholder="Opcional, una o dos frases" onChange={(e) => onCambiar({ extracto: e.target.value })} className={campo} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t">
          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input type="checkbox" checked={t.publicada} onChange={(e) => onCambiar({ publicada: e.target.checked })} />
            Publicar en la web
          </label>
          <div className="flex items-center gap-2">
            <button type="button" aria-label={`Subir la tarjeta ${posicion + 1}`} disabled={posicion === 0} onClick={onSubir} className="p-2 rounded-xl border bg-white disabled:opacity-40 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
            <button type="button" aria-label={`Bajar la tarjeta ${posicion + 1}`} disabled={posicion === total - 1} onClick={onBajar} className="p-2 rounded-xl border bg-white disabled:opacity-40 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
            <button
              type="button"
              onClick={() => window.confirm(`¿Quitar la tarjeta ${posicion + 1}${nombreRed ? ` (${nombreRed})` : ""}?`) && onQuitar()}
              className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Quitar
            </button>
          </div>
        </div>
      </fieldset>
    </li>
  );
}
