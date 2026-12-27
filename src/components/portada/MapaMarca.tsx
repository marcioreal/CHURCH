"use client";

import { useEffect, useRef, useState } from "react";
import { Map as MapLibreMap, Marker, NavigationControl, Popup, setWorkerUrl, type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// Mapa con MapLibre GL JS y el estilo gratuito de OpenFreeMap (sin clave de API).
// Los colores del estilo se toman de la paleta de la marca.
const ESTILO_BASE = "https://tiles.openfreemap.org/styles/liberty";

// El worker de MapLibre se sirve desde el propio sitio (public/maplibre) para que cargue en Next.js.
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

export interface PaletaMapaMarca {
  primario: string;
  secundario: string;
  acento: string;
  fondo: string;
  fondoAlterno: string;
  fondoContraste: string;
  esOscura: boolean;
}

function mezclar(a: string, b: string, t: number): string {
  const hex = (c: string) => {
    const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(c.trim());
    if (!m) return null;
    const v = m[1].length === 3 ? m[1].split("").map((x) => x + x).join("") : m[1];
    return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
  };
  const A = hex(a);
  const B = hex(b);
  if (!A || !B) return a;
  const r = A.map((x, i) => Math.round(x * (1 - t) + B[i] * t));
  return "#" + r.map((x) => x.toString(16).padStart(2, "0")).join("");
}

// Pinta el estilo de OpenFreeMap con la paleta: agua, parques, calles, edificios y etiquetas.
function estiloMarca(base: StyleSpecification, p: PaletaMapaMarca): StyleSpecification {
  const layers = base.layers.map((layer) => {
    const id = String(layer.id).toLowerCase();
    const paint: Record<string, unknown> = { ...((layer as { paint?: object }).paint || {}) };
    switch (layer.type) {
      case "background":
        paint["background-color"] = p.fondoAlterno;
        break;
      case "fill":
        if (/water/.test(id)) paint["fill-color"] = p.secundario;
        else if (/park|grass|wood|forest|landuse|landcover|cemetery|pitch|golf|grass/.test(id))
          paint["fill-color"] = mezclar(p.acento, p.fondoAlterno, 0.5);
        else if (/building/.test(id)) paint["fill-color"] = mezclar(p.primario, p.fondoAlterno, 0.2);
        else paint["fill-color"] = mezclar(p.primario, p.fondoAlterno, 0.1);
        break;
      case "line":
        // Calles, carreteras, puentes y límites: todas toman el color principal de la marca.
        if (/water/.test(id)) paint["line-color"] = p.secundario;
        else paint["line-color"] = mezclar(p.primario, p.fondoAlterno, 0.45);
        break;
      case "symbol": {
        const layout = (layer as { layout?: Record<string, unknown> }).layout;
        if (layout?.["text-field"]) {
          paint["text-color"] = p.primario;
          paint["text-halo-color"] = p.fondoAlterno;
        }
        break;
      }
    }
    return { ...layer, paint } as typeof layer;
  });
  return { ...base, layers };
}

function escapar(t: string): string {
  return t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] || c);
}

export function MapaMarca({
  nombreComunidad,
  direccion,
  horarios,
  paleta,
  fotoMarcador,
  lat,
  lng,
  alto = "60svh",
}: {
  nombreComunidad: string;
  direccion: string;
  horarios: { dia: string; hora: string }[];
  paleta: PaletaMapaMarca;
  fotoMarcador?: string;
  lat?: number;
  lng?: number;
  alto?: string;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  // Las coordenadas guardadas mandan y se usan en cuanto llegan (la configuración
  // puede cargarse después del primer render). Sin ellas, se busca la dirección.
  const conCoordenadas = typeof lat === "number" && Number.isFinite(lat) && typeof lng === "number" && Number.isFinite(lng);
  const [buscada, setBuscada] = useState<{ lat: number; lng: number } | null>(null);
  const [sinUbicacion, setSinUbicacion] = useState(false);
  const [errorMapa, setErrorMapa] = useState(false);
  const coords = conCoordenadas ? { lat: lat as number, lng: lng as number } : buscada;
  const cLat = coords?.lat;
  const cLng = coords?.lng;

  // Sin coordenadas guardadas, se buscan a partir de la dirección.
  useEffect(() => {
    if (conCoordenadas || !direccion.trim()) return;
    const ctrl = new AbortController();
    fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(direccion)}`, {
      signal: ctrl.signal,
      headers: { Accept: "application/json" },
    })
      .then((r) => r.json())
      .then((data: { lat: string; lon: string }[]) => {
        if (data?.[0]) setBuscada({ lat: Number(data[0].lat), lng: Number(data[0].lon) });
        else setSinUbicacion(true);
      })
      .catch(() => setSinUbicacion(true));
    return () => ctrl.abort();
  }, [conCoordenadas, direccion]);

  useEffect(() => {
    if (!contenedor.current || cLat === undefined || cLng === undefined) return;
    let mapa: MapLibreMap | null = null;
    let observador: ResizeObserver | null = null;
    let cancelado = false;

    fetch(ESTILO_BASE)
      .then((r) => r.json())
      .then((base: StyleSpecification) => {
        if (cancelado || !contenedor.current) return;
        const m = new MapLibreMap({
          container: contenedor.current,
          style: estiloMarca(base, paleta),
          center: [cLng, cLat],
          zoom: 15,
          // Sin zoom con la rueda ni inclinación: el zoom sigue con los botones y con el gesto de pellizco.
          scrollZoom: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          attributionControl: { compact: false },
        });
        m.addControl(new NavigationControl({ showCompass: false }), "top-right");
        mapa = m;
        // Ajusta el lienzo al tamaño real del contenedor (cuando el estilo termina o la pantalla cambia).
        m.on("load", () => m.resize());
        if (contenedor.current) {
          observador = new ResizeObserver(() => m.resize());
          observador.observe(contenedor.current);
        }
        requestAnimationFrame(() => m.resize());

        const tarjeta = document.createElement("div");
        tarjeta.innerHTML = `
          <div style="font-family:inherit;color:${escapar(paleta.primario)};min-width:200px">
            <strong style="display:block;font-size:14px">${escapar(nombreComunidad)}</strong>
            <span style="display:block;font-size:12px;opacity:.8;margin-top:2px">${escapar(direccion)}</span>
            ${
              horarios.length
                ? `<ul style="margin:8px 0 0;padding:0;list-style:none;font-size:12px">${horarios
                    .map((h) => `<li>${escapar(h.dia)} · ${escapar(h.hora)}</li>`)
                    .join("")}</ul>`
                : ""
            }
          </div>`;
        const popup = new Popup({ offset: 40, maxWidth: "280px" }).setDOMContent(tarjeta);

        const pin = document.createElement("button");
        pin.type = "button";
        pin.className = "marca-pin";
        pin.setAttribute("aria-label", `Ver ubicación de ${nombreComunidad}`);
        pin.style.backgroundColor = paleta.primario;
        if (fotoMarcador) pin.style.backgroundImage = `url("${fotoMarcador.replace(/"/g, "%22")}")`;
        else pin.textContent = nombreComunidad.charAt(0).toUpperCase();

        new Marker({ element: pin, anchor: "bottom" })
          .setLngLat([cLng, cLat])
          .setPopup(popup)
          .addTo(m);
      })
      .catch(() => setErrorMapa(true));

    return () => {
      cancelado = true;
      observador?.disconnect();
      mapa?.remove();
    };
    // Se reconstruye solo cuando cambian coordenadas o colores de la marca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cLat, cLng, paleta.primario, paleta.secundario, paleta.acento, paleta.fondoAlterno, fotoMarcador]);

  return (
    <div style={{ height: alto }} className="relative w-full min-h-80">
      <div ref={contenedor} style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }} />
      {errorMapa && !sinUbicacion && (
        <div
          style={{ backgroundColor: paleta.fondoAlterno, color: paleta.primario }}
          className="absolute inset-0 flex items-center justify-center text-sm p-6 text-center"
        >
          No se pudo cargar el mapa en este momento. Recarga la página o revisa tu conexión.
        </div>
      )}
      {sinUbicacion && (
        <div
          style={{ backgroundColor: paleta.fondoAlterno, color: paleta.primario }}
          className="absolute inset-0 flex items-center justify-center text-sm p-6 text-center"
        >
          No encontramos la ubicación en el mapa. Agrega latitud y longitud en el panel de administración.
        </div>
      )}
    </div>
  );
}
