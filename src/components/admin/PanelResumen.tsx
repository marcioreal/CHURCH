import { CheckCircle2, Clock, Inbox, Share2, TrendingDown, TrendingUp, Users } from "lucide-react";
import type { SolicitudPastoralItem, TarjetaRed } from "@/data/comunidadData";

const DIA = 86_400_000;

/** Lunes 00:00 de la semana que contiene el instante t. */
function inicioSemana(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

// Las solicitudes guardan Date.now() como id; los datos de prueba antiguos no sirven para fechas.
const tieneFecha = (s: SolicitudPastoralItem) => s.id > 1e12;

interface PanelResumenProps {
  solicitudes: SolicitudPastoralItem[];
  ministerios: { titulo: string }[];
  modulos: { id: string; nombre: string; activo: boolean }[];
  redes: TarjetaRed[];
}

export function PanelResumen({ solicitudes, ministerios, modulos, redes }: PanelResumenProps) {
  const ahora = Date.now();
  const semanaActual = inicioSemana(ahora);
  const conFecha = solicitudes.filter(tieneFecha);
  const porSemana = (inicio: number) => conFecha.filter((s) => inicioSemana(s.id) === inicio).length;

  const estaSemana = porSemana(semanaActual);
  const semanaPasada = porSemana(semanaActual - 7 * DIA);
  const pendientes = solicitudes.filter((s) => !s.atendido);
  const atendidas = solicitudes.length - pendientes.length;
  const diferencia = estaSemana - semanaPasada;

  // Últimas 8 semanas, de la más antigua a la actual.
  const ultimas = Array.from({ length: 8 }, (_, k) => {
    const inicio = semanaActual - (7 - k) * 7 * DIA;
    return { inicio, total: porSemana(inicio), etiqueta: new Date(inicio).toLocaleDateString("es-CL", { day: "2-digit", month: "short" }) };
  });
  const maxSemana = Math.max(1, ...ultimas.map((w) => w.total));

  // Tipos de solicitud: los 5 más frecuentes y el resto agrupado.
  const conteoTipos = new Map<string, number>();
  solicitudes.forEach((s) => conteoTipos.set(s.tipo || "Consulta", (conteoTipos.get(s.tipo || "Consulta") || 0) + 1));
  const ordenTipos = [...conteoTipos.entries()].sort((a, b) => b[1] - a[1]);
  const tipos = [...ordenTipos.slice(0, 5)];
  const resto = ordenTipos.slice(5).reduce((n, [, c]) => n + c, 0);
  if (resto) tipos.push(["Otros", resto]);
  const maxTipo = Math.max(1, ...tipos.map(([, c]) => c));

  const seccionesVisibles = modulos.filter((m) => m.activo).length;
  const redesActivas = redes.filter((r) => r.publicada && r.url.trim()).length;
  const pendientesRecientes = [...pendientes].sort((a, b) => a.id - b.id).slice(0, 5);

  const kpis = [
    { titulo: "Solicitudes recibidas", valor: solicitudes.length, icono: Inbox, nota: "Total desde el inicio" },
    { titulo: "Pendientes", valor: pendientes.length, icono: Clock, nota: pendientes.length ? "Por revisar" : "Al día", destacado: pendientes.length > 0 },
    { titulo: "Atendidas", valor: atendidas, icono: CheckCircle2, nota: solicitudes.length ? `${Math.round((atendidas / solicitudes.length) * 100)}% del total` : "Sin datos aún" },
    {
      titulo: "Esta semana",
      valor: estaSemana,
      icono: diferencia < 0 ? TrendingDown : TrendingUp,
      nota: `${semanaPasada} la semana pasada`,
      tendencia: diferencia === 0 ? "Igual que la semana pasada" : `${diferencia > 0 ? "+" : ""}${diferencia} frente a la semana pasada`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Resumen del sitio</h2>
        <p className="text-xs text-slate-600 mt-1">Muestra las solicitudes recibidas y el estado del contenido. Este panel no registra visitas al sitio.</p>
      </div>

      <section aria-label="Indicadores principales" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <div key={k.titulo} className={`p-5 rounded-2xl border bg-white ${k.destacado ? "border-amber-300" : "border-slate-200"}`}>
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold">{k.titulo}</span>
              <k.icono className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums text-right lg:text-left">{k.valor}</p>
            <p className="mt-1 text-[11px] text-slate-500">{k.tendencia ?? k.nota}</p>
          </div>
        ))}
      </section>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <h3 className="text-sm font-bold">Solicitudes por semana</h3>
          {conFecha.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">Aún no hay solicitudes con fecha. Aparecerán aquí cuando alguien envíe el formulario.</p>
          ) : (
            <ul className="space-y-2" aria-label="Solicitudes por semana, últimas 8 semanas">
              {ultimas.map((w) => (
                <li key={w.inicio} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-3 text-xs">
                  <span className="text-slate-500">Sem. {w.etiqueta}</span>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden" role="img" aria-label={`${w.total} solicitudes`}>
                    <div className="h-full rounded-full bg-slate-900" style={{ width: `${(w.total / maxSemana) * 100}%` }} />
                  </div>
                  <span className="text-right font-bold tabular-nums">{w.total}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <h3 className="text-sm font-bold">Solicitudes por tipo</h3>
          {tipos.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">Sin solicitudes todavía.</p>
          ) : (
            <ul className="space-y-2" aria-label="Solicitudes por tipo">
              {tipos.map(([nombre, total]) => (
                <li key={nombre} className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 text-xs">
                  <span className="truncate text-slate-600" title={nombre}>{nombre}</span>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden" role="img" aria-label={`${total} solicitudes de ${nombre}`}>
                    <div className="h-full rounded-full bg-slate-700" style={{ width: `${(total / maxTipo) * 100}%` }} />
                  </div>
                  <span className="text-right font-bold tabular-nums">{total}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
          <h3 className="text-sm font-bold">Pendientes de revisar</h3>
          {pendientesRecientes.length === 0 ? (
            <p className="text-xs text-emerald-700 font-semibold">No hay solicitudes pendientes.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {pendientesRecientes.map((s) => (
                <li key={s.id} className="py-2.5 text-xs flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block font-bold truncate">{s.nombre}</span>
                    <span className="block text-slate-500 truncate">{s.tipo}</span>
                  </span>
                  <span className="shrink-0 text-slate-500">{s.fecha}</span>
                </li>
              ))}
            </ul>
          )}
          {pendientes.length > 5 && <p className="text-[11px] text-slate-500">Y {pendientes.length - 5} más en la pestaña Bandeja.</p>}
        </section>

        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
          <h3 className="text-sm font-bold">Estado del contenido</h3>
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50">
              <dt className="text-slate-500 flex items-center gap-1.5"><Users className="w-3.5 h-3.5" aria-hidden="true" /> Ministerios</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{ministerios.length}</dd>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50">
              <dt className="text-slate-500 flex items-center gap-1.5"><Share2 className="w-3.5 h-3.5" aria-hidden="true" /> Tarjetas publicadas</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{redesActivas} <span className="text-xs font-semibold text-slate-500">de {redes.length}</span></dd>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 col-span-2">
              <dt className="text-slate-500">Secciones visibles en la portada</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{seccionesVisibles} <span className="text-xs font-semibold text-slate-500">de {modulos.length}</span></dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
