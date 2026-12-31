"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRol } from "@/components/admin/Acceso";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Inbox,
  Check,
  Palette,
  Layers,
  Type,
  Upload,
} from "lucide-react";
import {
  ANIMACION_MODULO_DEFAULT,
  ConfiguracionComunidadData,
  REDES_SOCIALES_CATALOGO,
  RedSocialId,
  PublicacionRed,
  RedSocialItem,
  normalizarRedesSociales,
  ESTUDIO_VISUAL_DEFAULT,
  EfectoHoverTarjeta,
  EstiloEsquinas,
  EstiloEventosTipo,
  EstiloHeroTitular,
  EstiloNavbarTipo,
  FondoSeccionTipo,
  IntensidadAnimacionBloque,
  NivelTransparencia,
  PALETAS_PANTONE,
  estiloMedioHero,
  RitmoCascada,
  STORAGE_KEY_CMS,
  STORAGE_KEY_SOLICITUDES,
  SeccionAdmin,
  SolicitudPastoralItem,
  TipoEfectos,
  TipoEntradaTarjeta,
  TransicionBloqueTipo,
  hidratarConfiguracion,
  obtenerPaletaActiva,
  obtenerPlantillaBase,
  TipoFondoHero,
  CapaHero,
  EFECTOS_CAPAS_HERO,
} from "@/data/comunidadData";
import type { NoticiaEventoItem } from "@/data/comunidadData";
import { TipoAnimacionHero } from "@/components/HeroCanvasAnimation";
import type { EstiloMarqueeExt } from "@/components/IctefEffects";
import type { ModoFondoSeccion } from "@/components/SectionTransitionWrapper";
import { JUEGOS_PORTADA, JUEGOS_TIPOGRAFIA, OPCIONES_FUENTE_ROL } from "@/data/tipografia";
import type { ExtConfig } from "@/data/tipos-estudio";
import { normalizarEfecto, type EfectoFondo } from "@/components/fondos-tech/FondoEfectos";
import { ControlesEfecto } from "@/components/fondos-tech/ControlesEfecto";
import { seccionesMesh } from "@/data/comunidadData";

export default function AdminPage() {
  const esSuper = useRol() === "super";
  const [config, setConfig] = useState<ExtConfig>(() => obtenerPlantillaBase("evangelica"));
  const [tabActiva, setTabActiva] = useState<SeccionAdmin | "superadmin">("identidad");
  const [guardadoOk, setGuardadoOk] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeHero, setMensajeHero] = useState("");
  const [mensajeSeccion, setMensajeSeccion] = useState<Record<string, string>>({});
  const [solicitudes, setSolicitudes] = useState<SolicitudPastoralItem[]>([]);
  const [errorGuardar, setErrorGuardar] = useState("");
  const [avisoCarga, setAvisoCarga] = useState("");
  // Copia de la última versión publicada: sirve para saber si hay cambios sin guardar.
  const [publicado, setPublicado] = useState("");
  const sinGuardar = publicado !== "" && JSON.stringify(config) !== publicado;

  useEffect(() => {
    // Copia vieja de versiones anteriores: ya no se usa, así que se elimina.
    try {
      localStorage.removeItem(STORAGE_KEY_CMS);
    } catch {}
    setConfig(hidratarConfiguracion(null));
    try {
      const rawSol = localStorage.getItem(STORAGE_KEY_SOLICITUDES);
      if (rawSol) setSolicitudes(JSON.parse(rawSol));
    } catch {}

    fetch("/api/config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.config && typeof data.config === "object") {
          const remota = hidratarConfiguracion(JSON.stringify(data.config));
          setConfig(remota);
          setPublicado(JSON.stringify(remota));
        }
        if (Array.isArray(data?.solicitudes)) {
          setSolicitudes(data.solicitudes);
          localStorage.setItem(STORAGE_KEY_SOLICITUDES, JSON.stringify(data.solicitudes));
        }
      })
      .catch(() => setAvisoCarga("No pudimos cargar la versión publicada. Lo que ves puede ser una copia de este navegador."));
  }, []);

  const estudio = config.estudioVisual || ESTUDIO_VISUAL_DEFAULT;
  const estudioExt = estudio as typeof estudio & {
    tipografiaId?: string;
    fuenteTitulos?: string;
    fuenteCuerpo?: string;
    fuenteBotones?: string;
    escalaLetra?: number;
    fuenteLocalDisplayUrl?: string;
    fuenteLocalBodyUrl?: string;
    marqueeActiva?: boolean;
    estiloMarquee?: EstiloMarqueeExt;
  };
  const paleta = obtenerPaletaActiva(estudio.paletaId);

  // Lee una imagen y la reduce a 1600px conservando la transparencia (PNG).
  function leerPngReducido(archivo: File, maxAncho = 1280): Promise<string> {
    return new Promise((resolver, rechazar) => {
      const lector = new FileReader();
      lector.onload = () => {
        const img = new Image();
        img.onload = () => {
          const escala = Math.min(1, maxAncho / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * escala);
          canvas.height = Math.round(img.height * escala);
          canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolver(canvas.toDataURL("image/png"));
        };
        img.onerror = () => rechazar(new Error("imagen no válida"));
        img.src = String(lector.result);
      };
      lector.readAsDataURL(archivo);
    });
  }

  function agregarCapaHero(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    const actuales = estudio.heroCapas || [];
    if (actuales.length >= 8) {
      setMensajeHero("Puedes tener hasta 8 capas.");
      return;
    }
    const guardar = (url: string) => {
      actualizarEstudio({ heroCapas: [...actuales, { id: crypto.randomUUID(), imagen: url, profundidad: 40, ancho: 100, posX: 50, posY: 50, ajuste: "cubrir" }] });
      setMensajeHero("Capa agregada. Recuerda guardar los cambios.");
    };
    setMensajeHero("Subiendo capa...");
    // En local se guarda como archivo; en producción (o si falla) queda dentro de la configuración.
    const datos = new FormData();
    datos.append("archivo", archivo);
    fetch("/api/subir", { method: "POST", body: datos })
      .then((r) => r.json())
      .then((res) => (res.ok ? guardar(res.url) : leerPngReducido(archivo).then(guardar)))
      .catch(() => leerPngReducido(archivo).then(guardar).catch(() => setMensajeHero("No se pudo leer la imagen.")));
  }

  function editorCapasHero() {
    const capas = estudio.heroCapas || [];
    const cambiarCapa = (id: string, patch: Partial<CapaHero>) =>
      actualizarEstudio({ heroCapas: capas.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
    const moverCapa = (i: number, dir: -1 | 1) => {
      const j = i + dir;
      if (j < 0 || j >= capas.length) return;
      const copia = [...capas];
      [copia[i], copia[j]] = [copia[j], copia[i]];
      actualizarEstudio({ heroCapas: copia });
    };
    const quitarCapa = (id: string) => actualizarEstudio({ heroCapas: capas.filter((c) => c.id !== id) });
    // La configuración viaja en una sola petición; en producción el límite ronda los 4,5 MB.
    const pesoMb = JSON.stringify(capas).length / 1048576;
    const rango = (etiqueta: string, valor: number, onChange: (v: number) => void, min = 0, max = 100) => (
      <label className="block text-[11px] font-bold">
        {etiqueta}: {Math.round(valor)}
        <input type="range" min={min} max={max} value={valor} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
      </label>
    );
    return (
      <div className="space-y-3 p-4 rounded-2xl border bg-slate-50/70">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-xs font-bold">Capas con profundidad ({capas.length}/8). Usa PNG con fondo transparente; de 2 a 4 capas se ven mejor.</p>
          {pesoMb > 3 && <p className="text-xs font-bold text-rose-600 w-full">Las capas pesan {pesoMb.toFixed(1)} MB y el sitio publicado acepta unos 4,5 MB en total. Usa menos capas o imágenes más livianas, o el guardado puede fallar.</p>}
          <label className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" /> Agregar capa PNG
            <input type="file" accept="image/png,image/webp" onChange={agregarCapaHero} className="hidden" />
          </label>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 items-end">
          <label className="block text-xs font-bold">
            Efecto de movimiento
            <select value={estudio.heroCapasEfecto || "profundidad"} onChange={(e) => actualizarEstudio({ heroCapasEfecto: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border bg-white text-xs font-semibold">
              {EFECTOS_CAPAS_HERO.map((ef) => (
                <option key={ef.id} value={ef.id}>{ef.nombre}</option>
              ))}
            </select>
          </label>
          <p className="text-[11px] text-slate-600">{EFECTOS_CAPAS_HERO.find((ef) => ef.id === (estudio.heroCapasEfecto || "profundidad"))?.descripcion}</p>
        </div>
        {rango("Intensidad del movimiento", estudio.heroCapasIntensidad ?? 50, (v) => actualizarEstudio({ heroCapasIntensidad: v }))}
        {capas.map((c, i) => (
          <div key={c.id} className="grid sm:grid-cols-[88px_1fr] gap-3 p-3 rounded-xl border bg-white">
            <img src={c.imagen} alt="" className="w-[88px] h-[88px] object-contain rounded-lg" />
            <div className="space-y-2">
              <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1">
                <label className="block text-[11px] font-bold sm:col-span-2">
                  Ajuste
                  <select value={c.ajuste ?? "contener"} onChange={(e) => cambiarCapa(c.id, { ajuste: e.target.value as "contener" | "cubrir" })} className="ml-2 px-2 py-1 rounded-lg border text-xs">
                    <option value="cubrir">Cubrir todo el hero</option>
                    <option value="contener">Tamaño propio (ancho y posición)</option>
                  </select>
                </label>
                {rango("Profundidad", c.profundidad, (v) => cambiarCapa(c.id, { profundidad: v }))}
                {rango("Ancho (%)", c.ancho, (v) => cambiarCapa(c.id, { ancho: v }), 5, 100)}
                {rango("Posición horizontal", c.posX, (v) => cambiarCapa(c.id, { posX: v }))}
                {rango("Posición vertical", c.posY, (v) => cambiarCapa(c.id, { posY: v }))}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => moverCapa(i, -1)} disabled={i === 0} className="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-40">Subir capa</button>
                <button type="button" onClick={() => moverCapa(i, 1)} disabled={i === capas.length - 1} className="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-40">Bajar capa</button>
                <button type="button" onClick={() => quitarCapa(c.id)} className="px-3 py-1.5 rounded-lg border text-rose-600 text-xs font-bold cursor-pointer">Quitar</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  function subirFotoHero(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setMensajeHero("");
    if (archivo.type.startsWith("video/")) {
      setMensajeHero("Subiendo video...");
      const datos = new FormData();
      datos.append("archivo", archivo);
      fetch("/api/subir", { method: "POST", body: datos })
        .then((r) => r.json())
        .then((res) => {
          if (res.ok) {
            setConfig((prev) => ({ ...prev, heroTipoMedio: "video", heroImagen: res.url }));
            setMensajeHero("Video listo. Recuerda guardar los cambios.");
          } else {
            setMensajeHero(res.error || "No se pudo subir el video.");
          }
        })
        .catch(() => setMensajeHero("No se pudo subir el video."));
      return;
    }
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, 1920 / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setConfig((prev) => ({ ...prev, heroTipoMedio: "imagen", heroImagen: canvas.toDataURL("image/jpeg", 0.8) }));
      };
      img.src = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  }

  function subirMedioSeccion(modId: string, tipo: "imagen" | "video", e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setMensajeSeccion((prev) => ({ ...prev, [modId]: "Subiendo..." }));
    const datos = new FormData();
    datos.append("archivo", archivo);
    fetch("/api/subir", { method: "POST", body: datos })
      .then((r) => r.json())
      .then((res) => {
        if (!res.ok) {
          setMensajeSeccion((prev) => ({ ...prev, [modId]: res.error || "Error al subir." }));
          return;
        }
        const patch = tipo === "video" ? { fondoVideoUrl: res.url } : { fondoImagenUrl: res.url };
        actualizarEstudio({
          modulosPortada: estudio.modulosPortada.map((item) => (item.id === modId ? { ...item, ...patch } : item)),
        });
        setMensajeSeccion((prev) => ({ ...prev, [modId]: `Listo: ${res.url}` }));
      })
      .catch(() => setMensajeSeccion((prev) => ({ ...prev, [modId]: "No se pudo subir." })));
  }

  const redesAdmin = normalizarRedesSociales(estudio.redesSociales);
  const [mensajeMiniatura, setMensajeMiniatura] = useState<Record<string, string>>({});
  // Las funciones usan la forma funcional de setConfig: así no se pierden cambios hechos mientras carga una miniatura.
  function editarRedes(fn: (items: RedSocialItem[]) => RedSocialItem[], extra: Partial<{ modo: "seccion" | "pie" }> = {}) {
    setConfig((prev) => {
      const actual = normalizarRedesSociales(prev.estudioVisual?.redesSociales);
      return {
        ...prev,
        estudioVisual: {
          ...(prev.estudioVisual || ESTUDIO_VISUAL_DEFAULT),
          redesSociales: { ...actual, ...extra, items: fn(actual.items) },
        },
      };
    });
  }
  function editarRed(red: RedSocialId, cambios: Partial<RedSocialItem>) {
    editarRedes((items) => items.map((i) => (i.red === red ? { ...i, ...cambios } : i)));
  }
  function editarPublicacion(red: RedSocialId, pubId: string, cambios: Partial<PublicacionRed>) {
    editarRedes((items) => items.map((i) => (i.red === red ? { ...i, publicaciones: i.publicaciones.map((p) => (p.id === pubId ? { ...p, ...cambios } : p)) } : i)));
  }
  function agregarPublicacion(red: RedSocialId) {
    const id = `pub-${Date.now()}`;
    editarRedes((items) =>
      items.map((i) =>
        i.red === red
          ? { ...i, publicaciones: [...i.publicaciones, { id, url: "", titulo: "", fecha: "", extracto: "", imagen: "" }], publicacionDestacada: i.publicacionDestacada || id }
          : i
      )
    );
  }
  function quitarPublicacion(red: RedSocialId, pubId: string) {
    editarRedes((items) =>
      items.map((i) => {
        if (i.red !== red) return i;
        const restantes = i.publicaciones.filter((p) => p.id !== pubId);
        return { ...i, publicaciones: restantes, publicacionDestacada: i.publicacionDestacada === pubId ? restantes[0]?.id ?? "" : i.publicacionDestacada };
      })
    );
  }
  function obtenerMiniatura(red: RedSocialId, pubId: string, url: string) {
    const clave = `${red}-${pubId}`;
    setMensajeMiniatura((prev) => ({ ...prev, [clave]: "Buscando miniatura..." }));
    fetch(`/api/miniatura?url=${encodeURIComponent(url.trim())}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.ok) {
          editarPublicacion(red, pubId, { imagen: res.imagen });
          setMensajeMiniatura((prev) => ({ ...prev, [clave]: "Miniatura lista. Recuerda guardar los cambios." }));
        } else {
          setMensajeMiniatura((prev) => ({ ...prev, [clave]: res.error || "No se encontró miniatura." }));
        }
      })
      .catch(() => setMensajeMiniatura((prev) => ({ ...prev, [clave]: "No se pudo consultar el enlace." })));
  }
  function subirMiniaturaRed(red: RedSocialId, pubId: string, e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    const clave = `${red}-${pubId}`;
    setMensajeMiniatura((prev) => ({ ...prev, [clave]: "Subiendo..." }));
    const datos = new FormData();
    datos.append("archivo", archivo);
    fetch("/api/subir", { method: "POST", body: datos })
      .then((r) => r.json())
      .then((res) => {
        if (res.ok) {
          editarPublicacion(red, pubId, { imagen: res.url });
          setMensajeMiniatura((prev) => ({ ...prev, [clave]: "Miniatura lista. Recuerda guardar los cambios." }));
        } else {
          setMensajeMiniatura((prev) => ({ ...prev, [clave]: res.error || "No se pudo subir." }));
        }
      })
      .catch(() => setMensajeMiniatura((prev) => ({ ...prev, [clave]: "No se pudo subir." })));
  }

  function cambiarMinisterio(id: number, cambios: Record<string, string>) {
    setConfig((prev) => ({ ...prev, ministerios: prev.ministerios.map((m) => (m.id === id ? { ...m, ...cambios } : m)) }));
  }

  // Textos de encabezado de una sección (etiqueta, título y subtítulo). Visible para el cliente.
  function editarTextosModulo(id: string, conTitulo = true) {
    const mod = estudio.modulosPortada.find((m) => m.id === id);
    if (!mod) return null;
    const cambiar = (patch: Record<string, unknown>) =>
      actualizarEstudio({ modulosPortada: estudio.modulosPortada.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
    const campo = "mt-1 w-full px-3 py-2 rounded-xl border bg-white text-xs font-semibold";
    return (
      <div className="grid sm:grid-cols-3 gap-3 p-4 rounded-2xl border bg-slate-50/70">
        <label className="block text-xs font-bold">
          Etiqueta
          <input type="text" value={mod.eyebrow ?? ""} onChange={(e) => cambiar({ eyebrow: e.target.value })} aria-label="Texto pequeño sobre el título del módulo" placeholder="Texto pequeño sobre el título" className={campo} />
        </label>
        {conTitulo && (
          <>
            <label className="block text-xs font-bold">
              Título
              <input type="text" value={mod.titulo ?? ""} onChange={(e) => cambiar({ titulo: e.target.value })} aria-label="Título del módulo" placeholder="Vacío = título por defecto" className={campo} />
            </label>
            <label className="block text-xs font-bold">
              Subtítulo
              <input type="text" value={mod.subtitulo ?? ""} onChange={(e) => cambiar({ subtitulo: e.target.value })} aria-label="Subtítulo del módulo" placeholder="Vacío = subtítulo por defecto" className={campo} />
            </label>
          </>
        )}
      </div>
    );
  }

  function actualizarEstudio(parcial: Record<string, unknown>) {
    setConfig((prev) => ({
      ...prev,
      estudioVisual: {
        ...(prev.estudioVisual || ESTUDIO_VISUAL_DEFAULT),
        ...parcial,
      },
    }));
  }

  async function guardarCambios() {
    setGuardando(true);
    setErrorGuardar("");
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      });
      if (!res.ok) {
        setErrorGuardar(
          res.status === 401
            ? "Tu sesión venció. Vuelve a entrar; tus cambios siguen en pantalla."
            : "No se pudo guardar. Tus cambios siguen en pantalla; intenta de nuevo en unos segundos."
        );
        return;
      }
      setPublicado(JSON.stringify(config));
      setGuardadoOk(true);
      setTimeout(() => setGuardadoOk(false), 3200);
    } catch {
      setErrorGuardar("Sin conexión: no se guardó. Tus cambios siguen en pantalla.");
    } finally {
      setGuardando(false);
    }
  }

  // Avisa antes de cerrar o recargar la pestaña si hay cambios sin guardar.
  useEffect(() => {
    if (!sinGuardar) return;
    const avisar = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [sinGuardar]);

  function moverModulo(index: number, direccion: -1 | 1) {
    const destino = index + direccion;
    if (destino < 0 || destino >= estudio.modulosPortada.length) return;
    const copia = [...estudio.modulosPortada];
    const [movido] = copia.splice(index, 1);
    copia.splice(destino, 0, movido);
    actualizarEstudio({ modulosPortada: copia });
  }

  async function toggleAtendido(id: number) {
    const anteriores = solicitudes;
    const actualizadas = solicitudes.map((s) => (s.id === id ? { ...s, atendido: !s.atendido } : s));
    setSolicitudes(actualizadas);
    localStorage.setItem(STORAGE_KEY_SOLICITUDES, JSON.stringify(actualizadas));
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ solicitudes: actualizadas }),
      });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      // Si el servidor no confirma, se devuelve la solicitud a su estado anterior.
      setSolicitudes(anteriores);
      localStorage.setItem(STORAGE_KEY_SOLICITUDES, JSON.stringify(anteriores));
      setErrorGuardar("No se pudo actualizar la solicitud. Intenta de nuevo.");
    }
  }

  const tabs: { id: SeccionAdmin | "superadmin"; label: string }[] = [
    { id: "identidad", label: "Identidad & Hero" },
    { id: "horarios", label: "Horarios" },
    { id: "palabra", label: "Palabra / Video" },
    { id: "ministerios", label: "Ministerios" },
    { id: "noticias", label: "Eventos & Noticias" },
    { id: "ofrendas", label: "Ofrendas & Contacto" },
    { id: "bandeja", label: `Bandeja (${solicitudes.filter((s) => !s.atendido).length})` },
    ...(esSuper ? [{ id: "superadmin" as const, label: "✦ Estudio Visual" }] : []),
  ];

  // El panel usa las mismas tipografías que la portada.
  const juegoAdmin = JUEGOS_PORTADA[estudioExt.tipografiaId || "editorial-clasica"] || JUEGOS_PORTADA["editorial-clasica"];
  const fuenteAdminTitulos = estudioExt.fuenteTitulos?.trim() || juegoAdmin.display;
  const fuenteAdminCuerpo = estudioExt.fuenteCuerpo?.trim() || juegoAdmin.body;

  const salir = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    localStorage.removeItem(STORAGE_KEY_SOLICITUDES);
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 md:flex" style={{ fontFamily: fuenteAdminCuerpo }}>
      <link rel="stylesheet" href="/fonts/google/fonts.css" precedence="default" />
      <aside
        style={{ backgroundColor: paleta.fondoContraste, color: "#FFFFFF" }}
        className="md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen flex flex-col"
      >
        <div className="px-5 pt-5 pb-4 border-b border-white/15">
          <Link href="/" className="text-[11px] font-bold uppercase tracking-widest opacity-80 hover:opacity-100 inline-flex items-center gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" /> Ver portada
          </Link>
          <h1 style={{ fontFamily: fuenteAdminTitulos }} className="mt-3 text-lg font-semibold leading-tight">Panel de administración</h1>
          <p className="text-xs opacity-75 truncate">{config.nombreComunidad}</p>
        </div>

        <nav aria-label="Secciones del panel" className="flex md:flex-col gap-1 p-3 overflow-x-auto md:overflow-y-auto md:flex-1">
          {tabs.map((t) => {
            const activa = tabActiva === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTabActiva(t.id)}
                aria-current={activa ? "page" : undefined}
                className={`whitespace-nowrap text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  activa ? "bg-white text-slate-900 shadow-sm" : "text-white/85 hover:bg-white/10"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:block p-4 border-t border-white/15">
          <button type="button" onClick={salir} className="text-xs font-bold underline opacity-90 hover:opacity-100 cursor-pointer">
            Salir
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
          <div className="px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-3">
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">Editando</p>
                <h2 style={{ fontFamily: fuenteAdminTitulos }} className="text-sm sm:text-base font-bold truncate">{tabs.find((t) => t.id === tabActiva)?.label}</h2>
              </div>
              <button type="button" onClick={salir} className="md:hidden text-xs font-bold underline cursor-pointer">Salir</button>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {esSuper && (
                <button
                  type="button"
                  onClick={() => window.confirm("Esto reemplaza todo el contenido y el diseño por la plantilla base. La portada no cambia hasta que pulses Guardar cambios. ¿Continuar?") && setConfig(obtenerPlantillaBase(config.tradicion))}
                  className="hidden sm:inline-flex px-3.5 py-2 rounded-full border border-slate-300 text-xs font-bold items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restaurar plantilla
                </button>
              )}
              {sinGuardar && (
                <span role="status" className="hidden sm:inline text-xs font-bold text-amber-700 bg-amber-50 rounded-full px-3 py-1.5">
                  Cambios sin guardar
                </span>
              )}
              <button
                type="button"
                onClick={guardarCambios}
                disabled={guardando}
                style={{ backgroundColor: paleta.primario, color: "#FFFFFF" }}
                className="px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </header>

        {avisoCarga && (
          <div className="px-4 sm:px-8 pt-4">
            <div role="status" className="p-3.5 rounded-2xl bg-amber-50 text-amber-900 text-xs font-bold">{avisoCarga}</div>
          </div>
        )}
        {errorGuardar && (
          <div className="px-4 sm:px-8 pt-4">
            <div role="alert" className="p-3.5 rounded-2xl bg-rose-600 text-white text-xs font-bold flex items-center justify-between gap-3">
              <span>{errorGuardar}</span>
              <button type="button" onClick={() => setErrorGuardar("")} className="underline cursor-pointer shrink-0">Cerrar</button>
            </div>
          </div>
        )}
        {guardadoOk && (
          <div className="px-4 sm:px-8 pt-4">
            <div className="p-3.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> Cambios guardados y sincronizados.
            </div>
          </div>
        )}

      <main className="max-w-5xl px-4 sm:px-8 py-8 space-y-6">
        {tabActiva === "identidad" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
            {editarTextosModulo("identidad", false)}
            <div className="space-y-3">
              <h3 className="text-sm font-bold">Cinta de textos</h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {config.marqueeItems.map((texto, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" value={texto} onChange={(e) => setConfig({ ...config, marqueeItems: config.marqueeItems.map((x, n) => (n === i ? e.target.value : x)) })} className="flex-1 px-3 py-2 rounded-xl border text-xs font-semibold" />
                    <button type="button" onClick={() => setConfig({ ...config, marqueeItems: config.marqueeItems.filter((_, n) => n !== i) })} className="px-3 rounded-xl border text-rose-600 text-xs font-bold cursor-pointer">Quitar</button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setConfig({ ...config, marqueeItems: [...config.marqueeItems, "Nuevo texto"] })} className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold cursor-pointer">Agregar texto</button>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold">Estadísticas</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                {config.metricas.map((m, i) => {
                  const cambiarMetrica = (patch: Partial<typeof m>) =>
                    setConfig({ ...config, metricas: config.metricas.map((x, n) => (n === i ? { ...x, ...patch } : x)) });
                  const campo = "w-full px-3 py-2 rounded-xl border bg-white text-xs font-semibold";
                  return (
                    <div key={i} className="p-4 rounded-2xl border bg-slate-50/70 space-y-2">
                      <input type="number" value={m.target} onChange={(e) => cambiarMetrica({ target: Number(e.target.value) })} aria-label="Meta numérica de la métrica" placeholder="Número" className={campo} />
                      <input type="text" value={m.suffix} onChange={(e) => cambiarMetrica({ suffix: e.target.value })} aria-label="Sufijo de la métrica" placeholder="Sufijo (+, %)" className={campo} />
                      <input type="text" value={m.label} onChange={(e) => cambiarMetrica({ label: e.target.value })} aria-label="Etiqueta de la métrica" placeholder="Etiqueta" className={campo} />
                      <input type="text" value={m.sub} onChange={(e) => cambiarMetrica({ sub: e.target.value })} aria-label="Descripción de la métrica" placeholder="Descripción" className={campo} />
                    </div>
                  );
                })}
              </div>
            </div>
            <h2 className="text-xl font-bold border-b border-slate-100 pb-3">Identidad, Logo, Favicon & Hero</h2>
            {!esSuper && (
              <p className="text-xs bg-slate-50 rounded-xl px-3.5 py-2.5 text-slate-600">
                Los ajustes visuales del hero (colores, altura, posición, filtros y fondo) los administra el equipo de diseño. Aquí puedes cambiar textos, fotos, dirección y mapa.
              </p>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Nombre de la comunidad</label>
                <input type="text" value={config.nombreComunidad} onChange={(e) => setConfig({ ...config, nombreComunidad: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Subnombre</label>
                <input type="text" value={config.subnombre} onChange={(e) => setConfig({ ...config, subnombre: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Logo (URL o /uploads/...)</label>
                <input type="text" value={config.logoUrl || ""} onChange={(e) => setConfig({ ...config, logoUrl: e.target.value })} aria-label="Dirección del logo" placeholder="https://... o /logo.png" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Favicon (URL o /favicon.ico)</label>
                <input type="text" value={config.faviconUrl || ""} onChange={(e) => setConfig({ ...config, faviconUrl: e.target.value })} aria-label="Dirección del favicon" placeholder="https://... o /favicon.ico" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Titular principal (Hero)</label>
                <input type="text" value={config.heroTitulo} onChange={(e) => setConfig({ ...config, heroTitulo: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
{esSuper && (<>
              <div>
                <label className="block text-xs font-bold mb-1">Color del texto del Hero (sobre foto o video)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={config.heroTextoColor || paleta.primario} onChange={(e) => setConfig({ ...config, heroTextoColor: e.target.value })} className="h-10 w-14 rounded-lg border border-slate-300 cursor-pointer" />
                  <button type="button" onClick={() => setConfig({ ...config, heroTextoColor: "#FFFFFF" })} className="px-3 py-2 rounded-lg border text-xs font-bold">Blanco</button>
                  <button type="button" onClick={() => setConfig({ ...config, heroTextoColor: "#0F172A" })} className="px-3 py-2 rounded-lg border text-xs font-bold">Oscuro</button>
                  <button type="button" onClick={() => setConfig({ ...config, heroTextoColor: "" })} className="px-3 py-2 rounded-lg border text-xs font-bold">Paleta</button>
                </div>
              </div>
</>)}
              <div>
                <label className="block text-xs font-bold mb-1">Palabras rotatorias (coma)</label>
                <input type="text" value={config.heroHighlight.join(", ")} onChange={(e) => setConfig({ ...config, heroHighlight: e.target.value.split(",").map((w) => w.trim()).filter(Boolean) })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
{esSuper && (<>
              <div>
                <label className="block text-xs font-bold mb-1">Color de las palabras rotatorias</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={config.heroPalabraColor || paleta.secundario} onChange={(e) => setConfig({ ...config, heroPalabraColor: e.target.value })} className="h-10 w-14 rounded-lg border border-slate-300 cursor-pointer" aria-label="Color de las palabras rotatorias" />
                  <button type="button" onClick={() => setConfig({ ...config, heroPalabraColor: "#FFFFFF" })} className="px-3 py-2 rounded-lg border text-xs font-bold">Blanco</button>
                  <button type="button" onClick={() => setConfig({ ...config, heroPalabraColor: "#0F172A" })} className="px-3 py-2 rounded-lg border text-xs font-bold">Oscuro</button>
                  <button type="button" onClick={() => setConfig({ ...config, heroPalabraColor: "" })} className="px-3 py-2 rounded-lg border text-xs font-bold">{config.heroPalabraColor ? "Paleta" : "Paleta ✓"}</button>
                </div>
              </div>
</>)}
              <div>
                <label className="block text-xs font-bold mb-1">Dirección</label>
                <input type="text" value={config.direccion} onChange={(e) => setConfig({ ...config, direccion: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <input type="number" step="any" aria-label="Latitud del mapa" placeholder="Latitud (ej. -33.45)" value={config.mapaLat ?? ""} onChange={(e) => setConfig({ ...config, mapaLat: e.target.value === "" ? undefined : Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <input type="number" step="any" aria-label="Longitud del mapa" placeholder="Longitud (ej. -70.66)" value={config.mapaLng ?? ""} onChange={(e) => setConfig({ ...config, mapaLng: e.target.value === "" ? undefined : Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                </div>
                <input type="text" aria-label="Foto del marcador del mapa" placeholder="Foto del marcador del mapa (URL o /uploads/...)" value={config.mapaFotoUrl || ""} onChange={(e) => setConfig({ ...config, mapaFotoUrl: e.target.value })} className="w-full mt-2 px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                <div className="grid sm:grid-cols-3 gap-2 mt-2">
                  <input type="text" aria-label="Etiqueta pequeña del mapa" placeholder="Etiqueta pequeña" value={config.mapaEtiqueta || ""} onChange={(e) => setConfig({ ...config, mapaEtiqueta: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <input type="text" aria-label="Título del mapa" placeholder="Título (vacío = sin título)" value={config.mapaTitulo || ""} onChange={(e) => setConfig({ ...config, mapaTitulo: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <input type="text" aria-label="Subtítulo del mapa" placeholder="Subtítulo" value={config.mapaSubtitulo || ""} onChange={(e) => setConfig({ ...config, mapaSubtitulo: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Si dejas latitud y longitud vacías, el mapa busca la dirección automáticamente.</p>
              </div>
{esSuper && (<>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-bold">
                  Texto: horizontal
                  <select value={config.heroPosicionH || "centro"} onChange={(e) => setConfig({ ...config, heroPosicionH: e.target.value as "izquierda" | "centro" | "derecha" })} className="mt-1 w-full rounded-lg border px-3 py-2 text-xs bg-transparent">
                    <option value="izquierda" className="text-slate-900">Izquierda</option>
                    <option value="centro" className="text-slate-900">Centro</option>
                    <option value="derecha" className="text-slate-900">Derecha</option>
                  </select>
                </label>
                <label className="block text-xs font-bold">
                  Texto: vertical
                  <select value={config.heroPosicionV || "centro"} onChange={(e) => setConfig({ ...config, heroPosicionV: e.target.value as "arriba" | "centro" | "abajo" })} className="mt-1 w-full rounded-lg border px-3 py-2 text-xs bg-transparent">
                    <option value="arriba" className="text-slate-900">Arriba</option>
                    <option value="centro" className="text-slate-900">Centro</option>
                    <option value="abajo" className="text-slate-900">Abajo</option>
                  </select>
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Altura del Hero: {config.heroAlturaVh ?? 82}vh</label>
                <input
                  type="range"
                  min={45}
                  max={100}
                  step={1}
                  value={config.heroAlturaVh ?? 82}
                  onChange={(e) => setConfig({ ...config, heroAlturaVh: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
</>)}
              <div className="sm:col-span-2 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input type="checkbox" checked={Boolean(config.heroCarrusel)} onChange={(e) => setConfig({ ...config, heroCarrusel: e.target.checked })} />
                  Hero con varias fotos que se deslizan
                </label>
                <label className="block text-xs font-bold mb-1">Fotos del carrusel (una URL por línea)</label>
                <textarea
                  rows={3}
                  value={(config.heroImagenes || []).join("\n")}
                  onChange={(e) => setConfig({ ...config, heroImagenes: e.target.value.split("\n") })}
                  placeholder={"/uploads/foto1.jpg\nhttps://.../foto2.jpg"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <label className="block text-xs font-bold">Cambio automático cada {config.heroCarruselSegundos ?? 6} s</label>
                <input type="range" min={3} max={15} step={1} value={config.heroCarruselSegundos ?? 6} onChange={(e) => setConfig({ ...config, heroCarruselSegundos: Number(e.target.value) })} className="w-full" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Descripción Hero</label>
                <textarea rows={2} value={config.heroBajada} onChange={(e) => setConfig({ ...config, heroBajada: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Cita de visión</label>
                <textarea rows={2} value={config.scrubCita} onChange={(e) => setConfig({ ...config, scrubCita: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>

              <div className="sm:col-span-2 rounded-2xl border border-slate-200 p-4 space-y-4">
                <h3 className="text-sm font-bold">Fondo de la portada</h3>
{esSuper && (<>
                <div className="grid sm:grid-cols-3 gap-3">
                  {(
                    [
                      ["canvas", "Foto o video"],
                      ["efecto-tecnologico", "Fondo de nodos animado"],
                      ["capas-profundidad", "Capas PNG con profundidad 3D"],
                    ] as const
                  ).map(([id, titulo]) => (
                    <label key={id} className={`cursor-pointer rounded-xl border p-3 text-xs font-bold flex items-center gap-2 ${(estudio.fondoHeroTipo || "canvas") === id ? "border-slate-900 bg-slate-50" : "border-slate-300"}`}>
                      <input type="radio" name="fondoHeroTipo" checked={(estudio.fondoHeroTipo || "canvas") === id} onChange={() => actualizarEstudio({ fondoHeroTipo: id as TipoFondoHero })} />
                      {titulo}
                    </label>
                  ))}
                </div>
                {estudio.fondoHeroTipo === "capas-profundidad" && editorCapasHero()}
                {estudio.fondoHeroTipo === "efecto-tecnologico" && (
                  <ControlesEfecto efecto={normalizarEfecto(estudio.heroEfecto)} configuracion={estudio.heroConfigEfecto} base={{ color: paleta.secundario, colorSecundario: paleta.acento }} textoPorDefecto={config.heroHighlight.join(" | ")} onEfecto={(v) => actualizarEstudio({ heroEfecto: v })} onConfig={(v) => actualizarEstudio({ heroConfigEfecto: v })} />
                )}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">Tipo de medio</label>
                    <select value={config.heroTipoMedio || "imagen"} onChange={(e) => setConfig({ ...config, heroTipoMedio: e.target.value as "imagen" | "video" })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm">
                      <option value="imagen">Foto</option>
                      <option value="video">Video (.mp4 / .webm)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Subir foto o video</label>
                    <input type="file" accept="image/*,video/mp4,video/webm" onChange={subirFotoHero} className="w-full text-sm" />
                    {mensajeHero && <p className="text-xs mt-1 font-bold">{mensajeHero}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold mb-1">URL de imagen o video</label>
                    <input type="text" value={config.heroImagen?.startsWith("data:") ? "" : config.heroImagen || ""} onChange={(e) => setConfig({ ...config, heroImagen: e.target.value })} aria-label="Dirección de la imagen del hero" placeholder="https://..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                  </div>
                </div>

</>)}
                <div className="relative h-44 rounded-xl overflow-hidden bg-slate-200">
                  {config.heroTipoMedio === "video" && config.heroImagen ? (
                    <video src={config.heroImagen} autoPlay muted loop playsInline style={estiloMedioHero(config)} className="w-full h-full object-cover" />
                  ) : config.heroImagen ? (
                    <img src={config.heroImagen} alt="Vista previa" style={estiloMedioHero(config)} className="w-full h-full object-cover" />
                  ) : (
                    <p className="p-4 text-xs text-slate-500">Sin imagen propia: se usa la imagen por defecto.</p>
                  )}
                  {config.heroFiltro === "color" && (
                    <div className="absolute inset-0" style={{ backgroundColor: config.heroFiltroColor || "#8A6A23", mixBlendMode: "multiply", opacity: (config.heroFiltroIntensidad ?? 50) / 100 }} />
                  )}
                </div>

{esSuper && (<>
                <div className="grid sm:grid-cols-2 gap-3">
                  {(
                    [
                      ["heroZoom", "Tamaño (zoom %)", 100, 250, 100],
                      ["heroPosX", "Posición horizontal %", 0, 100, 50],
                      ["heroPosY", "Posición vertical %", 0, 100, 50],
                      ["heroBrillo", "Brillo %", 40, 160, 100],
                      ["heroOpacidad", "Visibilidad de la imagen %", 10, 100, 55],
                      ["heroOverlayOpacidad", "Velo de color sobre la imagen %", 0, 100, 75],
                    ] as const
                  ).map(([k, et, min, max, def]) => (
                    <div key={k}>
                      <label className="block text-xs font-bold mb-1">{et}: {config[k] ?? def}</label>
                      <input type="range" min={min} max={max} value={config[k] ?? def} onChange={(e) => setConfig({ ...config, [k]: Number(e.target.value) })} className="w-full" />
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-bold mb-1">Filtro</label>
                    <select value={config.heroFiltro || "ninguno"} onChange={(e) => setConfig({ ...config, heroFiltro: e.target.value as NonNullable<typeof config.heroFiltro> })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm">
                      <option value="ninguno">Sin filtro</option>
                      <option value="color">Color</option>
                      <option value="grises">Blanco y negro</option>
                      <option value="sepia">Sepia</option>
                      <option value="desenfoque">Desenfoque</option>
                    </select>
                  </div>
                  {config.heroFiltro === "color" && (
                    <>
                      <div>
                        <label className="block text-xs font-bold mb-1">Color del filtro</label>
                        <input type="color" value={config.heroFiltroColor || "#8A6A23"} onChange={(e) => setConfig({ ...config, heroFiltroColor: e.target.value })} className="h-10 w-full" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Intensidad %: {config.heroFiltroIntensidad ?? 50}</label>
                        <input type="range" min={0} max={100} value={config.heroFiltroIntensidad ?? 50} onChange={(e) => setConfig({ ...config, heroFiltroIntensidad: Number(e.target.value) })} className="w-full" />
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setConfig({ ...config, heroAlturaVh: 82, heroZoom: 100, heroPosX: 50, heroPosY: 50, heroBrillo: 100, heroOpacidad: 55, heroOverlayOpacidad: 75, heroFiltro: "ninguno" })}
                  className="text-xs font-bold underline cursor-pointer"
                >
                  Restablecer ajustes de imagen
                </button>
</>)}
              </div>
            </div>
          </div>
        )}

        {tabActiva === "horarios" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
            {editarTextosModulo("horarios")}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Horarios</h2>
              <button type="button" onClick={() => setConfig({ ...config, horarios: [...config.horarios, { dia: "Domingo", hora: "11:00 hrs", titulo: "Nueva Reunión", lugar: "Templo", desc: "" }] })} className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Agregar
              </button>
            </div>
            {config.horarios.map((h, idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-slate-200 grid sm:grid-cols-12 gap-3">
                <input type="text" value={h.dia} onChange={(e) => { const c = [...config.horarios]; c[idx] = { ...h, dia: e.target.value }; setConfig({ ...config, horarios: c }); }} className="sm:col-span-2 px-3 py-2 rounded-xl border text-xs font-bold" />
                <input type="text" value={h.hora} onChange={(e) => { const c = [...config.horarios]; c[idx] = { ...h, hora: e.target.value }; setConfig({ ...config, horarios: c }); }} className="sm:col-span-2 px-3 py-2 rounded-xl border text-xs" />
                <input type="text" value={h.titulo} onChange={(e) => { const c = [...config.horarios]; c[idx] = { ...h, titulo: e.target.value }; setConfig({ ...config, horarios: c }); }} className="sm:col-span-4 px-3 py-2 rounded-xl border text-xs font-bold" />
                <input type="text" value={h.lugar} onChange={(e) => { const c = [...config.horarios]; c[idx] = { ...h, lugar: e.target.value }; setConfig({ ...config, horarios: c }); }} className="sm:col-span-3 px-3 py-2 rounded-xl border text-xs" />
                <button type="button" onClick={() => window.confirm(`¿Borrar el horario "${h.dia} ${h.hora}"?`) && setConfig({ ...config, horarios: config.horarios.filter((_, i) => i !== idx) })} aria-label={`Borrar horario ${h.dia} ${h.hora}`} className="sm:col-span-1 p-2 text-rose-600 cursor-pointer flex justify-center"><Trash2 className="w-4 h-4" /></button>
                <textarea rows={2} value={h.desc} onChange={(e) => { const c = [...config.horarios]; c[idx] = { ...h, desc: e.target.value }; setConfig({ ...config, horarios: c }); }} className="sm:col-span-12 px-3 py-2 rounded-xl border text-xs" />
              </div>
            ))}
          </div>
        )}

        {tabActiva === "palabra" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
            {editarTextosModulo("palabra")}
            <h2 className="text-xl font-bold">Mensaje Destacado</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input type="text" value={config.palabraItem.serie} onChange={(e) => setConfig({ ...config, palabraItem: { ...config.palabraItem, serie: e.target.value } })} aria-label="Serie de la palabra" placeholder="Serie" className="px-3.5 py-2.5 rounded-xl border text-sm" />
              <input type="text" value={config.palabraItem.cita} onChange={(e) => setConfig({ ...config, palabraItem: { ...config.palabraItem, cita: e.target.value } })} aria-label="Cita de la palabra" placeholder="Cita" className="px-3.5 py-2.5 rounded-xl border text-sm" />
              <input type="text" value={config.palabraItem.titulo} onChange={(e) => setConfig({ ...config, palabraItem: { ...config.palabraItem, titulo: e.target.value } })} aria-label="Título de la palabra" placeholder="Título" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border text-sm" />
              <input type="text" value={config.palabraItem.predicador} onChange={(e) => setConfig({ ...config, palabraItem: { ...config.palabraItem, predicador: e.target.value } })} aria-label="Predicador de la palabra" placeholder="Predicador" className="px-3.5 py-2.5 rounded-xl border text-sm" />
              <input type="text" value={config.palabraItem.urlVideo || ""} onChange={(e) => setConfig({ ...config, palabraItem: { ...config.palabraItem, urlVideo: e.target.value } })} aria-label="Enlace de YouTube de la palabra" placeholder="URL YouTube" className="px-3.5 py-2.5 rounded-xl border text-sm" />
              <textarea rows={3} value={config.palabraItem.resumen} onChange={(e) => setConfig({ ...config, palabraItem: { ...config.palabraItem, resumen: e.target.value } })} className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border text-sm" />
            </div>
          </div>
        )}

        {tabActiva === "ministerios" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
            {editarTextosModulo("ministerios")}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Ministerios</h2>
              <button type="button" onClick={() => setConfig({ ...config, ministerios: [...config.ministerios, { id: Date.now(), titulo: "Nuevo ministerio", categoria: "", responsable: "", horario: "", resumen: "", detalle: "", imagen: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80" }] })} className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Agregar
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {config.ministerios.map((m) => (
                <div key={m.id} className="p-4 rounded-2xl border space-y-2">
                <input type="text" aria-label="Nombre" placeholder="Nombre" value={m.titulo} onChange={(e) => cambiarMinisterio(m.id, { titulo: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs font-bold" />
                <input type="text" aria-label="Categoría" placeholder="Categoría" value={m.categoria} onChange={(e) => cambiarMinisterio(m.id, { categoria: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                <input type="text" aria-label="Responsable" placeholder="Responsable" value={m.responsable} onChange={(e) => cambiarMinisterio(m.id, { responsable: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                <input type="text" aria-label="Horario" placeholder="Horario" value={m.horario} onChange={(e) => cambiarMinisterio(m.id, { horario: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                <textarea rows={2} aria-label="Resumen" placeholder="Resumen" value={m.resumen} onChange={(e) => cambiarMinisterio(m.id, { resumen: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                <textarea rows={2} aria-label="Detalle" placeholder="Detalle" value={m.detalle} onChange={(e) => cambiarMinisterio(m.id, { detalle: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                <input type="text" aria-label="Dirección de la imagen" placeholder="Dirección de la imagen" value={m.imagen} onChange={(e) => cambiarMinisterio(m.id, { imagen: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                <button type="button" onClick={() => window.confirm(`¿Borrar "${m.titulo}"?`) && setConfig({ ...config, ministerios: config.ministerios.filter((x) => x.id !== m.id) })} className="text-rose-600 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Trash2 className="w-4 h-4" /> Borrar ministerio
                </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tabActiva === "noticias" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
            {editarTextosModulo("noticias")}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Eventos & Noticias</h2>
              <button type="button" onClick={() => setConfig({ ...config, noticiasEventos: [...config.noticiasEventos, { id: Date.now(), tipo: "Evento" as NoticiaEventoItem["tipo"], diaNumero: "28", mesCorto: "Ene", titulo: "Nuevo Encuentro", lugarHora: "Templo · 19:00 hrs", resumen: "", detalle: "", imagen: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80" }] })} className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Agregar evento
              </button>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {config.noticiasEventos.map((n, idx) => (
                <div key={n.id} className="p-4 rounded-2xl border space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={n.diaNumero} onChange={(e) => { const c = [...config.noticiasEventos]; c[idx] = { ...n, diaNumero: e.target.value }; setConfig({ ...config, noticiasEventos: c }); }} className="px-3 py-1.5 rounded-xl border text-xs font-bold" />
                    <input type="text" value={n.mesCorto} onChange={(e) => { const c = [...config.noticiasEventos]; c[idx] = { ...n, mesCorto: e.target.value }; setConfig({ ...config, noticiasEventos: c }); }} className="px-3 py-1.5 rounded-xl border text-xs font-bold" />
                  </div>
                  <input type="text" value={n.titulo} onChange={(e) => { const c = [...config.noticiasEventos]; c[idx] = { ...n, titulo: e.target.value }; setConfig({ ...config, noticiasEventos: c }); }} className="w-full px-3 py-2 rounded-xl border text-xs font-bold" />
                  <textarea rows={2} value={n.resumen} onChange={(e) => { const c = [...config.noticiasEventos]; c[idx] = { ...n, resumen: e.target.value }; setConfig({ ...config, noticiasEventos: c }); }} className="w-full px-3 py-1.5 rounded-xl border text-xs" />
                </div>
              ))}
            </div>
          </div>
        )}

        {tabActiva === "ofrendas" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
            {editarTextosModulo("contacto")}
            <h2 className="text-xl font-bold">Generosidad, Transferencia & Mercado Pago</h2>
            <input type="text" value={config.ofrendaTitulo} onChange={(e) => setConfig({ ...config, ofrendaTitulo: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
            <input type="text" value={config.ofrendaEtiqueta ?? ""} onChange={(e) => setConfig({ ...config, ofrendaEtiqueta: e.target.value })} aria-label="Etiqueta pequeña de ofrendas" placeholder="Etiqueta pequeña (por defecto: Generosidad)" className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
            <textarea rows={2} value={config.ofrendaTexto} onChange={(e) => setConfig({ ...config, ofrendaTexto: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
            <textarea rows={2} value={config.datosCuentaOfrenda} onChange={(e) => setConfig({ ...config, datosCuentaOfrenda: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
            <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold mb-1">Enlace externo de donación (Mercado Pago, etc.)</label>
                <input type="url" value={config.ofrendaUrlExterna || ""} onChange={(e) => setConfig({ ...config, ofrendaUrlExterna: e.target.value })} aria-label="Enlace externo de ofrendas" placeholder="https://mpago.la/..." className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Texto del botón de pago</label>
                <input type="text" value={config.ofrendaBotonTexto || ""} onChange={(e) => setConfig({ ...config, ofrendaBotonTexto: e.target.value })} aria-label="Texto del botón de ofrendas" placeholder="Donar con Mercado Pago" className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
            </div>
          </div>
        )}

        {tabActiva === "bandeja" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Inbox className="w-5 h-5" /> Solicitudes</h2>
            {solicitudes.length === 0 ? (
              <p className="text-sm text-slate-500">Sin mensajes aún.</p>
            ) : (
              solicitudes.map((s) => (
                <div key={s.id} className="p-4 rounded-2xl border flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-amber-700">{s.tipo} · {s.fecha}</span>
                    <h3 className="font-bold text-sm">{s.nombre} ({s.contacto})</h3>
                    <p className="text-xs text-slate-700">{s.mensaje}</p>
                  </div>
                  <button type="button" onClick={() => toggleAtendido(s.id)} className="px-3.5 py-2 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Check className="w-3.5 h-3.5" /> {s.atendido ? "Atendido" : "Marcar atendido"}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {esSuper && tabActiva === "superadmin" && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2"><Palette className="w-5 h-5 text-amber-600" /><h2 className="text-lg font-bold">1. Paleta Cromática</h2></div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PALETAS_PANTONE.map((p) => (
                  <button key={p.id} type="button" onClick={() => actualizarEstudio({ paletaId: p.id })} className={`p-3.5 rounded-2xl border text-left cursor-pointer ${estudio.paletaId === p.id ? "border-slate-900 bg-slate-50" : "border-slate-200"}`}>
                    <div className="flex items-center gap-1.5 mb-2">
                      {p.muestras.map((hex, i) => <span key={i} style={{ backgroundColor: hex }} className="w-5 h-5 rounded-full border border-black/10" />)}
                    </div>
                    <div className="text-xs font-bold">{p.nombre}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2"><Type className="w-5 h-5 text-amber-600" /><h2 className="text-lg font-bold">2. Juego de Tipografías, Roles & Escala</h2></div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {JUEGOS_TIPOGRAFIA.map((t) => (
                  <button key={t.id} type="button" onClick={() => actualizarEstudio({ tipografiaId: t.id })} className={`p-4 rounded-2xl border text-left cursor-pointer space-y-1 ${estudioExt.tipografiaId === t.id ? "border-slate-900 bg-slate-50" : "border-slate-200"}`}>
                    <div style={{ fontFamily: t.display }} className="text-lg font-medium">{t.nombre}</div>
                    <div style={{ fontFamily: t.body }} className="text-xs text-slate-600">Texto editorial y lectura</div>
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-bold mb-1">Tipografía de títulos</label>
                  <select value={estudioExt.fuenteTitulos || ""} onChange={(e) => actualizarEstudio({ fuenteTitulos: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    {OPCIONES_FUENTE_ROL.map((o) => <option key={`t-${o.label}`} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Tipografía de cuerpo</label>
                  <select value={estudioExt.fuenteCuerpo || ""} onChange={(e) => actualizarEstudio({ fuenteCuerpo: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    {OPCIONES_FUENTE_ROL.map((o) => <option key={`c-${o.label}`} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Tipografía de botones</label>
                  <select value={estudioExt.fuenteBotones || ""} onChange={(e) => actualizarEstudio({ fuenteBotones: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    {OPCIONES_FUENTE_ROL.map((o) => <option key={`b-${o.label}`} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-bold mb-1">Escala general de lectura: {estudioExt.escalaLetra ?? 100}%</label>
                <input type="range" min={85} max={135} step={5} value={estudioExt.escalaLetra ?? 100} onChange={(e) => actualizarEstudio({ escalaLetra: Number(e.target.value) })} className="w-full max-w-md" />
              </div>

              {estudioExt.tipografiaId === "local-public-fonts" && (
                <div className="grid sm:grid-cols-2 gap-3 pt-2">
                  <input type="text" value={estudioExt.fuenteLocalDisplayUrl || ""} onChange={(e) => actualizarEstudio({ fuenteLocalDisplayUrl: e.target.value })} aria-label="Ruta local de la fuente de títulos" placeholder="/fonts/AlteixsansRegulardemo-E4j1n.otf" className="px-3.5 py-2.5 rounded-xl border text-xs" />
                  <input type="text" value={estudioExt.fuenteLocalBodyUrl || ""} onChange={(e) => actualizarEstudio({ fuenteLocalBodyUrl: e.target.value })} aria-label="Ruta local de la fuente de cuerpo" placeholder="/fonts/MiCuerpo.woff2" className="px-3.5 py-2.5 rounded-xl border text-xs" />
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-amber-600" /><h2 className="text-lg font-bold">3. Cinta, Animaciones & Acabados</h2></div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <label className="flex items-center gap-2 p-3 rounded-xl border text-xs font-bold cursor-pointer">
                  <input type="checkbox" checked={estudioExt.marqueeActiva ?? true} onChange={(e) => actualizarEstudio({ marqueeActiva: e.target.checked })} />
                  Mostrar cinta superior
                </label>
                <div>
                  <label className="block text-xs font-bold mb-1">Animación de la cinta</label>
                  <select value={estudioExt.estiloMarquee || "marquee-infinito"} onChange={(e) => actualizarEstudio({ estiloMarquee: e.target.value as EstiloMarqueeExt })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="marquee-infinito">Desplazamiento infinito</option>
                    <option value="cascada-letras">Cascada letra por letra</option>
                    <option value="pulso-letras">Pulso y espaciado de letras</option>
                    <option value="rebote-suave">Rebote suave</option>
                    <option value="estatico">Estática (sin mover)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Transición entre bloques</label>
                  <select value={estudio.transicionBloques || "editorial-rise"} onChange={(e) => actualizarEstudio({ transicionBloques: e.target.value as TransicionBloqueTipo })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="editorial-rise">Elevación Editorial</option>
                    <option value="sticky-stack">Apilado en Cascada</option>
                    <option value="curtain-wipe">Apertura de Telón</option>
                    <option value="depth-zoom">Profundidad & Zoom</option>
                    <option value="slide-alternating">Deslizamiento Alternado</option>
                    <option value="ninguna">Sin transición</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Intensidad</label>
                  <select value={estudio.intensidadBloques || "moderada"} onChange={(e) => actualizarEstudio({ intensidadBloques: e.target.value as Exclude<IntensidadAnimacionBloque, "heredar-global"> })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="sutil">Sutil</option>
                    <option value="moderada">Moderada</option>
                    <option value="intensa">Intensa</option>
                    <option value="dramatica">Dramática</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Menú Superior</label>
                  <select value={estudio.estiloNavbar || "editorial-pill"} onChange={(e) => actualizarEstudio({ estiloNavbar: e.target.value as EstiloNavbarTipo })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="editorial-pill">Píldora magnética</option>
                    <option value="transparent-morph">Transparente → Compacto</option>
                    <option value="solo-letras-morph">Solo letras → Vidrio blanco al bajar</option>
                    <option value="underline-center">Línea al centro</option>
                    <option value="floating-island">Isla flotante</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Altura del menú</label>
                  <select value={estudio.menuAltura || "normal"} onChange={(e) => actualizarEstudio({ menuAltura: e.target.value as "compacto" | "normal" | "amplio" })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="compacto">Compacta</option>
                    <option value="normal">Normal</option>
                    <option value="amplio">Amplia</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">Texto del menú en reposo</label>
                    <div className="flex items-center gap-2">
                      <input type="color" aria-label="Color del texto en reposo" value={estudio.menuColorReposo || "#1f2937"} onChange={(e) => actualizarEstudio({ menuColorReposo: e.target.value })} className="w-10 h-10 rounded-lg border cursor-pointer" />
                      <button type="button" onClick={() => actualizarEstudio({ menuColorReposo: "" })} className="text-xs font-bold underline cursor-pointer">Por defecto</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Texto al pasar el cursor</label>
                    <div className="flex items-center gap-2">
                      <input type="color" aria-label="Color del texto al pasar el cursor" value={estudio.menuColorHover || "#d97706"} onChange={(e) => actualizarEstudio({ menuColorHover: e.target.value })} className="w-10 h-10 rounded-lg border cursor-pointer" />
                      <button type="button" onClick={() => actualizarEstudio({ menuColorHover: "" })} className="text-xs font-bold underline cursor-pointer">Por defecto</button>
                    </div>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input type="checkbox" checked={Boolean(estudio.heroPantallaCompleta)} onChange={(e) => actualizarEstudio({ heroPantallaCompleta: e.target.checked })} />
                  Hero a pantalla completa (la imagen de fondo ocupa toda la pantalla)
                </label>
                <div>
                  <label className="block text-xs font-bold mb-1">Diseño de Eventos</label>
                  <select value={estudio.estiloEventos || "agenda-editorial"} onChange={(e) => actualizarEstudio({ estiloEventos: e.target.value as EstiloEventosTipo })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="agenda-editorial">Agenda Editorial</option>
                    <option value="destacado-mas-lista">Destacado + Lista</option>
                    <option value="tarjetas-grid">Grilla 3 Tarjetas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Partículas Hero</label>
                  <select value={estudio.animacionHero} onChange={(e) => actualizarEstudio({ animacionHero: e.target.value as TipoAnimacionHero })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="cruz-particulas">Cruz de Luz</option>
                    <option value="paloma-brillos">Paloma & Destellos</option>
                    <option value="rayos-gracia">Rayos de Gracia</option>
                    <option value="ninguna">Sin partículas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Titular Hero</label>
                  <select value={estudio.estiloHeroTitular || "rotador-letras"} onChange={(e) => actualizarEstudio({ estiloHeroTitular: e.target.value as EstiloHeroTitular })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="rotador-letras">Rotador palabra por palabra</option>
                    <option value="fijo">Fijo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Diagramación de secciones</label>
                  <select value={estudio.diagramacion || "clasica"} onChange={(e) => actualizarEstudio({ diagramacion: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="clasica">Clásica (actual)</option>
                    <option value="editorial">Editorial (más aire y márgenes)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Esquinas</label>
                  <select value={estudio.esquinas} onChange={(e) => actualizarEstudio({ esquinas: e.target.value as EstiloEsquinas })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="suaves">Suaves</option>
                    <option value="redondeadas">Redondeadas</option>
                    <option value="squircle">Squircle</option>
                    <option value="cuadradas">Rectas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Acabado de tarjetas</label>
                  <select value={estudio.superficie || "normal"} onChange={(e) => actualizarEstudio({ superficie: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold bg-transparent">
                    <option value="normal" className="text-slate-900">Normal</option>
                    <option value="vidrio" className="text-slate-900">Vidrio (glassmorphism)</option>
                    <option value="neumorfismo" className="text-slate-900">Relieve (neumorfismo)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Borde de tarjetas</label>
                  <select value={estudio.bordeTarjetas || "fino"} onChange={(e) => actualizarEstudio({ bordeTarjetas: e.target.value as "sin" | "fino" | "marcado" })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold bg-transparent">
                    <option value="sin" className="text-slate-900">Sin borde</option>
                    <option value="fino" className="text-slate-900">Fino</option>
                    <option value="marcado" className="text-slate-900">Marcado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Espaciado entre secciones</label>
                  <select value={estudio.espaciadoSecciones || "normal"} onChange={(e) => actualizarEstudio({ espaciadoSecciones: e.target.value as "compacto" | "normal" | "amplio" })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold bg-transparent">
                    <option value="compacto" className="text-slate-900">Compacto</option>
                    <option value="normal" className="text-slate-900">Normal</option>
                    <option value="amplio" className="text-slate-900">Amplio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Sombra de tarjetas</label>
                  <select value={estudio.sombraTarjetas || "ninguna"} onChange={(e) => actualizarEstudio({ sombraTarjetas: e.target.value as "ninguna" | "suave" | "media" | "marcada" })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold bg-transparent">
                    <option value="ninguna" className="text-slate-900">Sin sombra</option>
                    <option value="suave" className="text-slate-900">Suave</option>
                    <option value="media" className="text-slate-900">Media</option>
                    <option value="marcada" className="text-slate-900">Marcada</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input type="checkbox" checked={!!estudio.bentoHorarios} onChange={(e) => actualizarEstudio({ bentoHorarios: e.target.checked })} />
                  Horarios en bento grid
                </label>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input type="checkbox" checked={!!estudio.parallaxHero} onChange={(e) => actualizarEstudio({ parallaxHero: e.target.checked })} />
                  Parallax en la portada
                </label>
                <div className="space-y-2">
                  <span className="text-xs font-bold">Gradient mesh en:</span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "hero", nombre: "Hero" },
                      ...estudio.modulosPortada
                        .filter((m) => !["contacto", "ofrendas"].includes(m.id))
                        .map((m) => ({ id: m.id, nombre: m.nombre })),
                      { id: "cierre", nombre: "Peticiones y Ofrendas" },
                    ].map((d) => {
                      const activos = seccionesMesh(estudio);
                      const marcado = activos.includes(d.id);
                      return (
                        <label key={d.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-white text-xs font-bold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={marcado}
                            onChange={() => actualizarEstudio({ meshSecciones: marcado ? activos.filter((x) => x !== d.id) : [...activos, d.id] })}
                          />
                          {d.nombre}
                        </label>
                      );
                    })}
                  </div>
                </div>
                {seccionesMesh(estudio).length > 0 && (
                  <div className="flex gap-2">
                    {[paleta.secundario, paleta.acento, paleta.primario].map((def, i) => {
                      const colores = estudio.meshColores || [paleta.secundario, paleta.acento, paleta.primario];
                      return (
                        <input key={def} type="color" aria-label={`Color del mesh ${i + 1}`} value={colores[i] || def} onChange={(e) => actualizarEstudio({ meshColores: colores.map((c, n) => (n === i ? e.target.value : c)) })} />
                      );
                    })}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold mb-1">Transparencia</label>
                  <select value={estudio.transparencia} onChange={(e) => actualizarEstudio({ transparencia: e.target.value as NivelTransparencia })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="solido">Sólido</option>
                    <option value="cristal">Cristal</option>
                    <option value="sutil">Sutil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Efectos</label>
                  <select value={estudio.efectos} onChange={(e) => actualizarEstudio({ efectos: e.target.value as TipoEfectos })} className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="ninguno">Sutil</option>
                    <option value="glow">Glow</option>
                    <option value="neon">Neón</option>
                    <option value="aurora">Aurora</option>
                    <option value="cristal-prisma">Cristal Prisma</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2"><Layers className="w-5 h-5 text-amber-600" /><h2 className="text-lg font-bold">4. Secciones, Fondos en Movimiento, Fotos & Videos</h2></div>
              {estudio.modulosPortada.map((mod, idx) => {
                const anim = mod.animacion || ANIMACION_MODULO_DEFAULT;
                const patchModulo = (patch: Record<string, unknown>) =>
                  actualizarEstudio({
                    modulosPortada: estudio.modulosPortada.map((item) => (item.id === mod.id ? { ...item, ...patch } : item)),
                  });

                return (
                  <div key={mod.id} className="p-4 rounded-2xl border bg-slate-50/70 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-sm">{idx + 1}. {mod.nombre}</span>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => moverModulo(idx, -1)} disabled={idx === 0} className="p-1.5 rounded-lg border bg-white disabled:opacity-30 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => moverModulo(idx, 1)} disabled={idx === estudio.modulosPortada.length - 1} className="p-1.5 rounded-lg border bg-white disabled:opacity-30 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => patchModulo({ activo: !mod.activo })} className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${mod.activo ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-700"}`}>
                          {mod.activo ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />} {mod.activo ? "Visible" : "Oculto"}
                        </button>
                      </div>
                    </div>

                                        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                      <select value={mod.fondoModo || "color"} onChange={(e) => patchModulo({ fondoModo: e.target.value as ModoFondoSeccion })} className="px-3 py-2 rounded-xl border bg-white text-xs font-semibold">
                        <option value="color">Fondo: Color</option>
                        <option value="gradiente-animado">Fondo: Colores en movimiento</option>
                        <option value="foto-estatica">Fondo: Foto estática</option>
                        <option value="video-fondo">Fondo: Video</option>
                        <option value="efecto-tecnologico">Fondo: Tecnológico animado</option>
                      </select>
                      <select value={mod.fondo || "heredar"} onChange={(e) => patchModulo({ fondo: e.target.value as FondoSeccionTipo })} className="px-3 py-2 rounded-xl border bg-white text-xs font-semibold">
                        <option value="heredar">Base</option>
                        <option value="alterno">Alterno</option>
                        <option value="contraste-primario">Contraste</option>
                        <option value="cristal-tintado">Tinte</option>
                        <option value="mesh-gradiente">Mesh gradient</option>
                      </select>
                      <select value={anim.hover} onChange={(e) => patchModulo({ animacion: { ...anim, hover: e.target.value as EfectoHoverTarjeta } })} className="px-3 py-2 rounded-xl border bg-white text-xs font-semibold">
                        <option value="bento-parallax">Bento Parallax</option>
                        <option value="holo-tilt-glare">Holo Tilt 3D</option>
                        <option value="numerada-ictef">Numerada 01/02</option>
                        <option value="acordeon-expandible">Acordeón</option>
                        <option value="elevar">Elevar</option>
                      </select>
                      <select value={anim.entrada} onChange={(e) => patchModulo({ animacion: { ...anim, entrada: e.target.value as TipoEntradaTarjeta } })} className="px-3 py-2 rounded-xl border bg-white text-xs font-semibold">
                        <option value="subir">Subir</option>
                        <option value="zoom">Zoom</option>
                        <option value="fade">Fade</option>
                        <option value="ninguna">Sin entrada</option>
                      </select>
                      <select value={anim.cascada} onChange={(e) => patchModulo({ animacion: { ...anim, cascada: e.target.value as RitmoCascada } })} className="px-3 py-2 rounded-xl border bg-white text-xs font-semibold">
                        <option value="rapido">Rápido</option>
                        <option value="onda">Onda</option>
                        <option value="simultaneo">Simultáneo</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                      <label className="inline-flex items-center gap-2">
                        Color de fondo
                        <input type="color" value={mod.colorFondo || "#ffffff"} onChange={(e) => patchModulo({ colorFondo: e.target.value })} className="h-8 w-12 rounded-lg border cursor-pointer" />
                      </label>
                      <button type="button" onClick={() => patchModulo({ colorFondo: undefined })} className="px-3 py-1.5 rounded-lg border bg-white cursor-pointer">Automático</button>
                      <label className="inline-flex items-center gap-2">
                        Color de texto
                        <input type="color" value={mod.colorTexto || "#0f172a"} onChange={(e) => patchModulo({ colorTexto: e.target.value })} className="h-8 w-12 rounded-lg border cursor-pointer" />
                      </label>
                      <button type="button" onClick={() => patchModulo({ colorTexto: undefined })} className="px-3 py-1.5 rounded-lg border bg-white cursor-pointer">Automático</button>
                    </div>

                    {mod.fondoModo === "efecto-tecnologico" && (
                      <ControlesEfecto efecto={normalizarEfecto(mod.fondoEfecto)} configuracion={mod.configEfecto} textoPorDefecto={config.heroHighlight.join(" | ")} onEfecto={(v) => patchModulo({ fondoEfecto: v })} onConfig={(v) => patchModulo({ configEfecto: v })} />
                    )}

                    {(mod.fondoModo === "foto-estatica" || mod.fondoModo === "video-fondo") && (
                      <div className="grid sm:grid-cols-12 gap-3 items-center">
                        {mod.fondoModo === "foto-estatica" ? (
                          <>
                            <input type="text" value={mod.fondoImagenUrl || ""} onChange={(e) => patchModulo({ fondoImagenUrl: e.target.value })} aria-label="Foto de fondo del módulo" placeholder="URL de foto o /uploads/..." className="sm:col-span-6 px-3 py-2 rounded-xl border bg-white text-xs" />
                            <label className="sm:col-span-3 px-3 py-2 rounded-xl border bg-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                              <Upload className="w-3.5 h-3.5" /> Subir foto
                              <input type="file" accept="image/*" onChange={(e) => subirMedioSeccion(mod.id, "imagen", e)} className="hidden" />
                            </label>
                          </>
                        ) : (
                          <>
                            <input type="text" value={mod.fondoVideoUrl || ""} onChange={(e) => patchModulo({ fondoVideoUrl: e.target.value })} aria-label="Video de fondo del módulo" placeholder="URL de video (.mp4/.webm) o /uploads/..." className="sm:col-span-6 px-3 py-2 rounded-xl border bg-white text-xs" />
                            <label className="sm:col-span-3 px-3 py-2 rounded-xl border bg-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                              <Upload className="w-3.5 h-3.5" /> Subir video
                              <input type="file" accept="video/mp4,video/webm" onChange={(e) => subirMedioSeccion(mod.id, "video", e)} className="hidden" />
                            </label>
                          </>
                        )}
                        <label className="sm:col-span-3 text-xs font-bold flex items-center gap-2">
                          Velo {mod.fondoOverlayOpacidad ?? 70}%
                          <input type="range" min={0} max={95} value={mod.fondoOverlayOpacidad ?? 70} onChange={(e) => patchModulo({ fondoOverlayOpacidad: Number(e.target.value) })} className="w-full" />
                        </label>
                        {mensajeSeccion[mod.id] && (
                          <p className="sm:col-span-12 text-xs font-semibold text-slate-700 inline-flex items-center gap-2">
                            {mensajeSeccion[mod.id] === "Subiendo..." && (
                              <span className="w-4 h-4 rounded-full border-2 border-slate-600 border-t-transparent animate-spin" aria-hidden="true" />
                            )}
                            {mensajeSeccion[mod.id]}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2"><Inbox className="w-5 h-5 text-amber-600" /><h2 className="text-lg font-bold">5. Redes Sociales & Últimas Publicaciones</h2></div>
              <p className="text-xs text-slate-600">Cada red puede tener varias publicaciones. La tarjeta muestra la que elijas en "Publicación que se muestra". La sección aparece en el menú y en la lista de secciones (punto 4).</p>
              <p className="text-xs text-amber-800 bg-amber-50 rounded-xl px-3 py-2">
                Miniatura: "Obtener miniatura del sitio" toma la imagen principal del enlace. Si la red la bloquea (Instagram y Facebook suelen hacerlo), pega la dirección directa de una imagen. Subir archivos solo funciona en local, no en el sitio publicado.
              </p>
              {editarTextosModulo("redes")}
              <div>
                <label className="block text-xs font-bold mb-1">Mostrar como</label>
                <select value={redesAdmin.modo} onChange={(e) => editarRedes((items) => items, { modo: e.target.value as "seccion" | "pie" })} className="w-full sm:w-80 px-3 py-2.5 rounded-xl border text-xs font-semibold">
                  <option value="seccion">Sección completa con tarjetas</option>
                  <option value="pie">Solo logos pequeños en el pie de página</option>
                </select>
              </div>
              <div className="grid lg:grid-cols-2 gap-4">
                {REDES_SOCIALES_CATALOGO.map((c) => {
                  const item = redesAdmin.items.find((i) => i.red === c.id);
                  if (!item) return null;
                  return (
                    <div key={c.id} className="p-4 rounded-2xl border space-y-3">
                      <label className="flex items-center gap-2 text-xs font-bold">
                        <input type="checkbox" checked={item.activa} onChange={(e) => editarRed(c.id, { activa: e.target.checked })} />
                        {c.nombre}
                      </label>
                      <div>
                        <label className="block text-xs font-bold mb-1">Publicación que se muestra</label>
                        <select value={item.publicacionDestacada} disabled={!item.publicaciones.length} onChange={(e) => editarRed(c.id, { publicacionDestacada: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs">
                          {item.publicaciones.length ? (
                            item.publicaciones.map((p, n) => (
                              <option key={p.id} value={p.id}>{`${n + 1}. ${p.titulo || p.url || "Sin título"}`}</option>
                            ))
                          ) : (
                            <option value="">Sin publicaciones</option>
                          )}
                        </select>
                      </div>
                      {item.publicaciones.map((p, n) => {
                        const clave = `${c.id}-${p.id}`;
                        return (
                          <div key={p.id} className="p-3 rounded-xl bg-slate-50 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold">Publicación {n + 1}</span>
                              <button type="button" onClick={() => window.confirm("¿Borrar esta publicación?") && quitarPublicacion(c.id, p.id)} className="text-rose-600 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" /> Borrar
                              </button>
                            </div>
                            <input type="text" aria-label={`Enlace de la publicación ${n + 1} de ${c.nombre}`} placeholder="Enlace de la publicación" value={p.url} onChange={(e) => editarPublicacion(c.id, p.id, { url: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                            <div className="flex flex-wrap gap-2">
                              <button type="button" disabled={!p.url.trim()} onClick={() => obtenerMiniatura(c.id, p.id, p.url)} className="px-3 py-2 rounded-xl border bg-white text-xs font-bold cursor-pointer disabled:opacity-40">
                                Obtener miniatura del sitio
                              </button>
                              <label className="px-3 py-2 rounded-xl border bg-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                                <Upload className="w-3.5 h-3.5" /> Subir miniatura
                                <input type="file" accept="image/*" onChange={(e) => subirMiniaturaRed(c.id, p.id, e)} className="hidden" />
                              </label>
                            </div>
                            <input type="text" aria-label={`Miniatura de la publicación ${n + 1} de ${c.nombre}`} placeholder="URL de la miniatura" value={p.imagen} onChange={(e) => editarPublicacion(c.id, p.id, { imagen: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                            {mensajeMiniatura[clave] && <p className="text-xs font-semibold text-slate-700">{mensajeMiniatura[clave]}</p>}
                            <input type="text" aria-label={`Título de la publicación ${n + 1} de ${c.nombre}`} placeholder="Título" value={p.titulo} onChange={(e) => editarPublicacion(c.id, p.id, { titulo: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs font-bold" />
                            <input type="text" aria-label={`Fecha de la publicación ${n + 1} de ${c.nombre}`} placeholder="Fecha (ej. 28 dic)" value={p.fecha} onChange={(e) => editarPublicacion(c.id, p.id, { fecha: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                            <textarea rows={2} aria-label={`Extracto de la publicación ${n + 1} de ${c.nombre}`} placeholder="Extracto breve" value={p.extracto} onChange={(e) => editarPublicacion(c.id, p.id, { extracto: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
                          </div>
                        );
                      })}
                      <button type="button" onClick={() => agregarPublicacion(c.id)} className="px-3 py-2 rounded-full bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                        <Plus className="w-3.5 h-3.5" /> Agregar publicación
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}