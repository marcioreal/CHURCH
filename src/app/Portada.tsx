"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useInView } from "framer-motion";
import {
  Clock,
  MapPin,
  Play,
  Heart,
  Users,
  ArrowUpRight,
  CheckCircle2,
  X,
  Radio,
  Copy,
  Check,
  Send,
  ExternalLink,
} from "lucide-react";
import {
  ANIMACION_MODULO_DEFAULT,
  ConfiguracionComunidadData,
  ESTUDIO_VISUAL_DEFAULT,
  MinisterioItem,
  ModuloPortadaConfig,
  NoticiaEventoItem,
  STORAGE_KEY_CMS,
  SolicitudPastoralItem,
  TipoFondoHero,
  hidratarConfiguracion,
  obtenerPaletaActiva,
  obtenerPlantillaBase,
  estiloMedioHero,
  normalizarRedes,
} from "@/data/comunidadData";
const HeroCanvasAnimation = dynamic(() => import("@/components/HeroCanvasAnimation"), { ssr: false });
import { normalizarEfecto } from "@/components/fondos-tech/FondoEfectos";
const FondoEfectos = dynamic(() => import("@/components/fondos-tech/FondoEfectos"), { ssr: false });
import { InteractiveEffectCard } from "@/components/InteractiveEffectCard";
import { BentoParallaxTile } from "@/components/BentoParallaxTile";
import {
  StaggerWordRotator,
  KineticInfiniteMarquee,
  NumberedScheduleCard,
  LiveBroadcastPulseBanner,
  type EstiloMarqueeExt,
} from "@/components/IctefEffects";
import { EditorialNavbar } from "@/components/EditorialNavbar";
import { EditorialEventsSection } from "@/components/EditorialEventsSection";
import { SectionTransitionWrapper } from "@/components/SectionTransitionWrapper";
import { seccionesMesh } from "@/data/comunidadData";
import { JUEGOS_PORTADA } from "@/data/tipografia";
import type { ExtConfig } from "@/data/tipos-estudio";
import { obtenerEmbedUrl, KineticCounter, WordToken, ScrubVerse, EditorialSectionHeader, DetalleModal } from "@/components/portada/piezas";
import { HeroCarrusel } from "@/components/portada/HeroCarrusel";
import CargaCruz from "@/components/portada/CargaCruz";
import { HeroCapasProfundidad } from "@/components/portada/HeroCapasProfundidad";
import { RedesSociales, RedesSocialesPie, redesActivas } from "@/components/portada/RedesSociales";
import dynamic from "next/dynamic";
// El mapa (MapLibre, varios cientos de KB) y las animaciones del hero solo se cargan cuando se muestran.
const MapaMarca = dynamic(() => import("@/components/portada/MapaMarca").then((m) => m.MapaMarca), { ssr: false, loading: () => <div aria-hidden="true" className="w-full h-[420px] rounded-2xl bg-current/5" /> });

const NAV_LINKS_PIE = [
  { href: "#horarios", label: "Horarios" },
  { href: "#palabra", label: "Palabra" },
  { href: "#ministerios", label: "Ministerios" },
  { href: "#noticias", label: "Eventos" },
  { href: "#contacto", label: "Oración" },
  { href: "#ubicacion", label: "Mapa" },
];

const SECCIONES_CIERRE = new Set(["contacto", "ofrendas"]);

export default function Portada({ inicial }: { inicial: string | null }) {
  const [config, setConfig] = useState<ExtConfig>(() => (inicial ? hidratarConfiguracion(inicial) : obtenerPlantillaBase("evangelica")));
  const [ministerioActivo, setMinisterioActivo] = useState<MinisterioItem | null>(null);
  const [noticiaActiva, setNoticiaActiva] = useState<NoticiaEventoItem | null>(null);
  const [acordeonAbierto, setAcordeonAbierto] = useState<number | null>(1);
  const [reproduciendoVideo, setReproduciendoVideo] = useState(false);
  const [copiadoCuenta, setCopiadoCuenta] = useState(false);

  const [tipoSolicitud, setTipoSolicitud] = useState("");
  const [nombreForm, setNombreForm] = useState("");
  const [contactoForm, setContactoForm] = useState("");
  const [mensajeForm, setMensajeForm] = useState("");
  const [enviadoOk, setEnviadoOk] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState("");

  const posH = config.heroPosicionH || "centro";
  const posV = config.heroPosicionV || "centro";
  const claseHeroV = { arriba: "items-start", centro: "items-center", abajo: "items-end" }[posV];
  const claseHeroTexto = { izquierda: "text-left", centro: "text-center", derecha: "text-right" }[posH];
  const claseHeroBotones = { izquierda: "justify-start", centro: "justify-center", derecha: "justify-end" }[posH];
  const claseHeroBajada = { izquierda: "mr-auto", centro: "mx-auto", derecha: "ml-auto" }[posH];

  useEffect(() => {
    const aplicar = (hidratada: ExtConfig) => {
      setConfig(hidratada);
      if (hidratada.tiposSolicitud.length) setTipoSolicitud((p) => p || hidratada.tiposSolicitud[0]);
      if (hidratada.ministerios.length) setAcordeonAbierto((p) => p ?? hidratada.ministerios[0].id);
    };

    const syncLocal = () => aplicar(hidratarConfiguracion(localStorage.getItem(STORAGE_KEY_CMS)));
    // Lo publicado en el servidor manda; lo local solo se usa si aún no hay nada guardado.
    if (inicial) aplicar(hidratarConfiguracion(inicial));
    else syncLocal();

    const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY_CMS && syncLocal();
    window.addEventListener("storage", onStorage);

    return () => window.removeEventListener("storage", onStorage);
  }, [inicial]);

  useEffect(() => {
    document.title = `${config.nombreComunidad} — ${config.subnombre}`;
    if (!config.faviconUrl?.trim()) return;
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = config.faviconUrl.trim();
  }, [config.nombreComunidad, config.subnombre, config.faviconUrl]);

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
  const juego = JUEGOS_PORTADA[estudioExt.tipografiaId || "editorial-clasica"] || JUEGOS_PORTADA["editorial-clasica"];
  const fuenteDisplay = estudioExt.fuenteTitulos?.trim() || juego.display;
  const fuenteBody = estudioExt.fuenteCuerpo?.trim() || juego.body;
  const fuenteBoton = estudioExt.fuenteBotones?.trim() || juego.button;
  const escalaLetra = estudioExt.escalaLetra ?? 100;
  const colorHero = config.heroTextoColor?.trim() || paleta.primario;
  const alturaHeroVh = Math.min(100, Math.max(45, config.heroAlturaVh ?? 82));
  const fotosHero = (config.heroImagenes || []).map((u) => u.trim()).filter(Boolean);

  // Fuentes alojadas en el propio sitio (public/fonts/google). Solo se descargan las que usa la página.
  const fuentesHref = "/fonts/google/fonts.css";

  const fontFaceCss = [
    `@font-face { font-family: "Alteix Sans Demo"; src: url("/fonts/AlteixsansRegulardemo-E4j1n.otf") format("opentype"); font-weight: 400; font-style: normal; font-display: swap; }`,
    estudioExt.tipografiaId === "local-public-fonts" && estudioExt.fuenteLocalDisplayUrl?.trim()
      ? `@font-face { font-family: "FuenteLocalDisplay"; src: url("${estudioExt.fuenteLocalDisplayUrl.trim()}"); font-display: swap; }`
      : "",
    estudioExt.tipografiaId === "local-public-fonts" && estudioExt.fuenteLocalBodyUrl?.trim()
      ? `@font-face { font-family: "FuenteLocalBody"; src: url("${estudioExt.fuenteLocalBodyUrl.trim()}"); font-display: swap; }`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const fondoHeroTipo: TipoFondoHero = estudio.fondoHeroTipo || "canvas";

  const claseEsquinas =
    estudio.esquinas === "cuadradas"
      ? "rounded-none"
      : estudio.esquinas === "suaves"
      ? estudio.diagramacion === "editorial" ? "rounded-lg" : "rounded-md"
      : estudio.esquinas === "squircle"
      ? "rounded-3xl"
      : "rounded-xl";

  const colorTextoSuave = paleta.esOscura ? "rgba(248, 250, 252, 0.78)" : `${paleta.primario}C2`;

  const estiloTarjeta = (destacada = false): React.CSSProperties => ({
    backgroundColor:
      estudio.transparencia === "cristal"
        ? paleta.esOscura
          ? "rgba(255,255,255,0.08)"
          : "rgba(255,255,255,0.88)"
        : estudio.transparencia === "sutil"
        ? paleta.esOscura
          ? "rgba(255,255,255,0.05)"
          : "rgba(255,255,255,0.75)"
        : paleta.esOscura
        ? paleta.fondoAlterno
        : "#FFFFFF",
    borderColor:
      estudio.efectos === "neon" || destacada
        ? paleta.secundario
        : estudio.efectos === "cristal-prisma"
        ? `${paleta.acento}88`
        : paleta.esOscura
        ? "rgba(255,255,255,0.12)"
        : "rgba(0,0,0,0.1)",
    boxShadow:
      estudio.efectos === "neon"
        ? `0 0 24px ${paleta.secundario}33`
        : estudio.efectos === "aurora"
        ? `0 16px 40px -10px ${paleta.secundario}40`
        : estudio.efectos === "glow"
        ? `0 12px 35px -8px ${paleta.secundario}35`
        : "0 4px 20px -4px rgba(0,0,0,0.06)",
    backdropFilter: estudio.transparencia === "cristal" || estudio.efectos === "cristal-prisma" ? "blur(16px)" : undefined,
  });

  const [ma = paleta.secundario, mb = paleta.acento, mc = paleta.primario] = estudio.meshColores || [];
  const meshCss = `radial-gradient(at 15% 20%, ${ma}99 0, transparent 55%), radial-gradient(at 85% 15%, ${mb}80 0, transparent 50%), radial-gradient(at 70% 90%, ${mc}80 0, transparent 55%)`;
  const meshPara = (id: string) => (seccionesMesh(estudio).includes(id) ? meshCss : undefined);
  const capa = (nivel: string) => (estudio.parallaxHero ? ` parallax-${nivel}` : "");

  // Encabezado de sección: lo editado en el admin tiene prioridad sobre el texto por defecto.
  const encabezadoModulo = (mod: ModuloPortadaConfig, base: { eyebrow?: string; title?: string; subtitle?: string }, color: string) => {
    const title = mod.titulo || base.title || "";
    if (!title) return null;
    return <EditorialSectionHeader eyebrow={mod.eyebrow || base.eyebrow || ""} title={title} subtitle={mod.subtitulo || base.subtitle || undefined} accentColor={paleta.acentoTexto ?? color} />;
  };

  // Vidrio y neumorfismo reemplazan el acabado de las tarjetas.
  const estiloSuperficie = (destacada = false): React.CSSProperties => {
    const base = estiloSuperficieBase(destacada);
    const grosor = { sin: 0, fino: 1, marcado: 2 } as const;
    return { ...base, borderWidth: grosor[estudio.bordeTarjetas || "fino"] };
  };

  const estiloSuperficieBase = (destacada = false): React.CSSProperties => {
    const base = estiloTarjeta(destacada);
    if (estudio.superficie === "vidrio")
      return { ...base, backgroundColor: paleta.esOscura ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.45)", borderColor: "rgba(255,255,255,0.35)", backdropFilter: "blur(18px) saturate(160%)", WebkitBackdropFilter: "blur(18px) saturate(160%)" };
    if (estudio.superficie === "neumorfismo")
      return { ...base, backgroundColor: paleta.fondoAlterno, borderColor: destacada ? paleta.secundario : "transparent", backdropFilter: undefined,
        boxShadow: paleta.esOscura ? "8px 8px 18px rgba(0,0,0,0.45), -6px -6px 16px rgba(255,255,255,0.07)" : "8px 8px 18px rgba(0,0,0,0.14), -8px -8px 18px rgba(255,255,255,0.9)" };
    const sombras = {
      ninguna: undefined,
      suave: "0 4px 16px rgba(0,0,0,0.08)",
      media: "0 12px 32px rgba(0,0,0,0.14)",
      marcada: "0 24px 56px rgba(0,0,0,0.26)",
    } as const;
    const sombra = sombras[estudio.sombraTarjetas || "ninguna"];
    return sombra ? { ...base, boxShadow: sombra } : base;
  };

  const estiloSeccion = (fondo?: string) => {
    switch (fondo) {
      case "alterno":
        return { style: { backgroundColor: paleta.fondoAlterno }, oscuro: paleta.esOscura };
      case "contraste-primario":
        return { style: { backgroundColor: paleta.fondoContraste, color: "#FFFFFF" }, oscuro: true };
      case "cristal-tintado":
        return { style: { backgroundColor: `${paleta.secundario}14`, backdropFilter: "blur(12px)" }, oscuro: paleta.esOscura };
      case "mesh-gradiente":
        return {
          style: {
            backgroundColor: paleta.fondo,
            backgroundImage: [
              `radial-gradient(at 15% 20%, ${paleta.secundario}55 0px, transparent 55%)`,
              `radial-gradient(at 85% 15%, ${paleta.acento}4D 0px, transparent 50%)`,
              `radial-gradient(at 60% 90%, ${paleta.fondoContraste}66 0px, transparent 55%)`,
              `radial-gradient(at 10% 85%, ${paleta.primario}33 0px, transparent 50%)`,
            ].join(", "),
          },
          oscuro: paleta.esOscura,
        };
      case "degradado-suave":
        return {
          style: { background: `linear-gradient(180deg, ${paleta.fondo} 0%, ${paleta.fondoAlterno} 50%, ${paleta.fondo} 100%)` },
          oscuro: paleta.esOscura,
        };
      default:
        return { style: { backgroundColor: paleta.fondo }, oscuro: paleta.esOscura };
    }
  };

  function copiarDatosCuenta() {
    navigator.clipboard?.writeText(config.datosCuentaOfrenda);
    setCopiadoCuenta(true);
    setTimeout(() => setCopiadoCuenta(false), 2500);
  }

  async function enviarSolicitud(e: React.FormEvent) {
    e.preventDefault();
    if (!nombreForm.trim() || !mensajeForm.trim()) return;
    const nueva: SolicitudPastoralItem = {
      id: Date.now(),
      tipo: tipoSolicitud || config.tiposSolicitud[0] || "Consulta",
      nombre: nombreForm.trim(),
      contacto: contactoForm.trim() || "Sin teléfono/correo",
      mensaje: mensajeForm.trim(),
      fecha: "Recién enviado",
      atendido: false,
    };
    setEnviando(true);
    setErrorEnvio("");
    try {
      const r = await fetch("/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nueva),
      });
      if (!r.ok) throw new Error(String(r.status));
    } catch {
      setErrorEnvio("No pudimos enviar tu mensaje. Tu texto sigue aquí; intenta de nuevo en unos minutos.");
      return;
    } finally {
      setEnviando(false);
    }
    setNombreForm("");
    setContactoForm("");
    setMensajeForm("");
    setEnviadoOk(true);
    setTimeout(() => setEnviadoOk(false), 4500);
  }

  const heroBgFallback =
    config.tradicion === "evangelica"
      ? "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1800&q=80"
      : "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=1800&q=80";

  const modulosPrincipales = estudio.modulosPortada.filter((m) => !SECCIONES_CIERRE.has(m.id));
  const modContacto = estudio.modulosPortada.find((m) => m.id === "contacto");
  const modOfrendas = estudio.modulosPortada.find((m) => (m.id as string) === "ofrendas");
  const mostrarCierre = (modContacto?.activo ?? true) || (modOfrendas?.activo ?? true);
  // Peticiones y Ofrendas comparten una sola sección: manda la configuración de "contacto".
  const redesItems = normalizarRedes(config.redes).items;
  const redesModo = estudio.redesModo === "pie" ? "pie" : "seccion";
  // Con la sección de redes activa y con publicaciones, aparece también en el menú y en el pie.
  const redesEnMenu =
    redesModo === "seccion" &&
    Boolean(estudio.modulosPortada.find((m) => m.id === "redes")?.activo) &&
    redesActivas(redesItems).length > 0;
  const enlacesMenu = (() => {
    if (!redesEnMenu) return NAV_LINKS_PIE;
    const copia = [...NAV_LINKS_PIE];
    const pos = copia.findIndex((l) => l.href === "#contacto");
    copia.splice(pos < 0 ? copia.length : pos, 0, { href: "#redes", label: "Redes" });
    return copia;
  })();
  const modCierre: ModuloPortadaConfig = modContacto ?? ({ id: "contacto", nombre: "", activo: true, fondo: "alterno" } as ModuloPortadaConfig);

  // Colores propios de cada sección: si no se definen, manda el estilo de la paleta.
  const estiloPersonalizado = (base: React.CSSProperties, mod: ModuloPortadaConfig): React.CSSProperties => {
    const s: React.CSSProperties = { ...base };
    if (mod.colorFondo) {
      delete s.background;
      s.backgroundColor = mod.colorFondo;
    }
    if (mod.colorTexto) s.color = mod.colorTexto;
    return s;
  };

  const envolverModulo = (mod: ModuloPortadaConfig, idx: number, idHtml: string, contenido: React.ReactNode, meshId: string = mod.id) => {
    const sec = estiloSeccion(mod.fondo);
    return (
      <SectionTransitionWrapper
        key={`${mod.id}-${idx}`}
        diagramacion={estudio.diagramacion}
        idHtml={idHtml}
        style={estiloPersonalizado(sec.style, mod)}
        index={idx}
        tipoGlobal={estudio.transicionBloques || "editorial-rise"}
        tipoIndividual={mod.transicionBloque || "heredar-global"}
        intensidadGlobal={estudio.intensidadBloques || "moderada"}
        intensidadIndividual={mod.intensidadBloque || "heredar-global"}
        fondoModo={mod.fondoModo || "color"}
        fondoImagenUrl={mod.fondoImagenUrl}
        fondoVideoUrl={mod.fondoVideoUrl}
        fondoOverlayOpacidad={mod.fondoOverlayOpacidad ?? 70}
        coloresMovimiento={[paleta.fondoContraste, paleta.secundario, paleta.fondoAlterno]}
        fondoEfecto={mod.fondoEfecto}
        configEfecto={{ texto: config.heroHighlight.join(" | "), ...mod.configEfecto }}
        meshCss={meshPara(meshId)}
      >
        {mod.colorTexto ? (
          <div data-texto-custom="" style={{ ["--texto-custom" as string]: mod.colorTexto } as React.CSSProperties} className="contents">
            {contenido}
          </div>
        ) : (
          contenido
        )}
      </SectionTransitionWrapper>
    );
  };

  const renderModulo = (mod: ModuloPortadaConfig, idx: number) => {
    if (!mod.activo) return null;
    const anim = mod.animacion || ANIMACION_MODULO_DEFAULT;
    const intensidad =
      mod.intensidadBloque && mod.intensidadBloque !== "heredar-global"
        ? mod.intensidadBloque
        : estudio.intensidadBloques || "moderada";
    const sec = estiloSeccion(mod.fondo);

    switch (mod.id) {
      case "identidad":
        return envolverModulo(
          mod,
          idx,
          "identidad",
          <>
            <div className="space-y-3">
              <span style={{ color: paleta.acentoTexto ?? paleta.acento }} className="text-xs font-semibold tracking-[0.18em] uppercase block text-center">
                {mod.eyebrow || "Nuestra Visión & Fe"}
              </span>
              <ScrubVerse text={config.scrubCita} colorTexto={sec.oscuro ? "#FFFFFF" : paleta.primario} />
            </div>
            <div
              style={{ backgroundColor: paleta.fondoContraste, color: "#FFFFFF" }}
              className={`${claseEsquinas} p-7 sm:p-9 shadow-lg grid grid-cols-1 sm:grid-cols-3 gap-7 divide-y sm:divide-y-0 sm:divide-x divide-white/15`}
            >
              {config.metricas.map((m, i) => (
                <div key={`${m.label}-${i}`} className={i > 0 ? "pt-6 sm:pt-0 sm:pl-7" : ""}>
                  <KineticCounter target={m.target} suffix={m.suffix} label={m.label} sub={m.sub} colorNumero="#FFFFFF" colorSub="rgba(255,255,255,0.92)" />
                </div>
              ))}
            </div>
          </>
        );

      case "horarios":
        return envolverModulo(
          mod,
          idx,
          "horarios",
          <>
            {encabezadoModulo(mod, { eyebrow: "Encuéntranos esta semana", title: "Horarios de Reunión", subtitle: config.direccion }, paleta.acento)}
            <div className={`grid grid-cols-1 gap-6 ${estudio.bentoHorarios ? "md:grid-cols-3 bento" : "md:grid-cols-2"}`}>
              {config.horarios.map((h, i) =>
                anim.hover === "numerada-ictef" ? (
                  <NumberedScheduleCard key={`${h.dia}-${h.titulo}-${i}`} index={i} dia={h.dia} hora={h.hora} titulo={h.titulo} lugar={h.lugar} desc={h.desc} paleta={paleta} claseEsquinas={claseEsquinas} estiloTarjeta={estiloSuperficie(i === 0)} />
                ) : (
                  <InteractiveEffectCard key={`${h.dia}-${h.titulo}-${i}`} anim={anim} index={i} paleta={paleta} intensidad={intensidad} style={estiloSuperficie(i === 0)} className={`${claseEsquinas} border p-6 flex flex-col justify-between gap-4`}>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF" }} className={`${claseEsquinas} px-3.5 py-1 text-xs font-semibold uppercase tracking-wider`}>
                          {h.dia}
                        </span>
                        <span style={{ color: paleta.acentoTexto ?? paleta.acento }} className="text-sm font-semibold flex items-center gap-1.5 tabular-nums">
                          <Clock className="w-4 h-4" />
                          {h.hora}
                        </span>
                      </div>
                      <h3 className="text-xl font-medium">{h.titulo}</h3>
                      <p style={{ color: colorTextoSuave }} className="text-sm leading-relaxed">
                        {h.desc}
                      </p>
                    </div>
                    <div className="pt-3.5 border-t border-current/15 flex items-center justify-between text-xs font-semibold">
                      <span className="flex items-center gap-1.5 opacity-80">
                        <MapPin className="w-3.5 h-3.5" />
                        {h.lugar}
                      </span>
                      <a href="#contacto" style={{ color: paleta.secundario }} className="hover:underline">
                        Planificar visita →
                      </a>
                    </div>
                  </InteractiveEffectCard>
                )
              )}
            </div>
          </>
        );

      case "palabra": {
        const videoTarget = config.palabraItem.urlVideo?.trim() || config.urlTransmision?.trim();
        const embedUrl = obtenerEmbedUrl(videoTarget);
        return envolverModulo(
          mod,
          idx,
          "palabra",
          <>
            {encabezadoModulo(mod, { eyebrow: "Enseñanza & Reflexión", title: config.palabraTitulo, subtitle: "Escucha y comparte el mensaje central de nuestra comunidad" }, paleta.acento)}
            <LiveBroadcastPulseBanner activo={config.enVivoActivo} textoLive={config.enVivoTexto} paleta={paleta} onPlayClick={() => setReproduciendoVideo(true)} />
            <InteractiveEffectCard anim={anim} index={0} paleta={paleta} intensidad={intensidad} style={estiloSuperficie(true)} className={`${claseEsquinas} border overflow-hidden`}>
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-6 bg-black flex items-center justify-center relative">
                  {reproduciendoVideo && embedUrl ? (
                    <div className="w-full aspect-video">
                      <iframe src={embedUrl} title={config.palabraItem.titulo} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full border-0" />
                    </div>
                  ) : (
                    <div onClick={() => embedUrl && setReproduciendoVideo(true)} className={`w-full aspect-video lg:aspect-auto lg:h-full min-h-72 relative overflow-hidden ${embedUrl ? "cursor-pointer group/video" : ""}`}>
                      <img src={config.palabraItem.imagen} alt={config.palabraItem.titulo} loading="lazy" decoding="async" className="w-full h-full object-cover opacity-90 group-hover/video:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-between p-6">
                        <span style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF" }} className={`${claseEsquinas} self-start px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-md`}>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {config.palabraTitulo}
                        </span>
                        <div className="flex items-center gap-3.5 text-white">
                          <div style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF" }} className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg shrink-0">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </div>
                          <div>
                            <span className="text-sm font-semibold block leading-tight">{embedUrl ? "Reproducir mensaje ahora" : "Transmisión no configurada"}</span>
                            <span className="text-xs text-white/80">{embedUrl ? "Ver video en esta pantalla" : "Agrega un enlace de YouTube en el panel"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                      <span style={{ backgroundColor: `${paleta.secundario}20`, color: paleta.secundario }} className={`${claseEsquinas} px-2.5 py-1`}>
                        {config.palabraItem.serie}
                      </span>
                      <span style={{ color: paleta.acentoTexto ?? paleta.acento }}>{config.palabraItem.cita}</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-medium leading-snug">{config.palabraItem.titulo}</h3>
                    <p style={{ color: colorTextoSuave }} className="text-sm sm:text-base leading-relaxed">
                      {config.palabraItem.resumen}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-current/15">
                    <div className="text-xs">
                      <span className="opacity-70 block">Mensaje por:</span>
                      <span className="font-semibold text-sm">{config.palabraItem.predicador}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {embedUrl && (
                        <button type="button" onClick={() => setReproduciendoVideo((v) => !v)} style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF", fontFamily: fuenteBoton }} className={`${claseEsquinas} px-5 py-2.5 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer`}>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {reproduciendoVideo ? "Cerrar video" : "Ver video aquí"}
                        </button>
                      )}
                      {videoTarget && (
                        <a href={videoTarget} target="_blank" rel="noreferrer" style={{ borderColor: `${paleta.primario}35`, color: paleta.primario, fontFamily: fuenteBoton }} className={`${claseEsquinas} px-4 py-2.5 border text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5`}>
                          YouTube <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </InteractiveEffectCard>
          </>
        );
      }

      case "ministerios":
        return envolverModulo(
          mod,
          idx,
          "ministerios",
          <>
            {encabezadoModulo(mod, { eyebrow: "Comunidad en acción", title: "Ministerios & Servicio", subtitle: "Espacios diseñados para crecer en la fe, servir al prójimo y caminar acompañados" }, paleta.acento)}
            {anim.hover === "acordeon-expandible" ? (
              <div className="space-y-3">
                {config.ministerios.map((m, i) => {
                  const abierto = acordeonAbierto === m.id;
                  return (
                    <div key={m.id} style={estiloSuperficie(abierto)} className={`${claseEsquinas} border overflow-hidden transition-all`}>
                      <button type="button" aria-expanded={abierto} onClick={() => setAcordeonAbierto(abierto ? null : m.id)} className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer">
                        <div className="flex items-center gap-4">
                          <span style={{ color: paleta.acentoTexto ?? paleta.acento }} className="text-sm font-bold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                          <div>
                            <h3 className="text-lg font-medium">{m.titulo}</h3>
                            <span style={{ color: colorTextoSuave }} className="text-xs">
                              {m.categoria} · {m.horario}
                            </span>
                          </div>
                        </div>
                        <span style={{ color: paleta.secundario }} className="text-xs font-semibold shrink-0">
                          {abierto ? "Cerrar −" : "Saber más +"}
                        </span>
                      </button>
                      {abierto && (
                        <div className="despliega px-5 sm:px-6 pb-6 pt-2 grid grid-cols-1 md:grid-cols-12 gap-5 items-center border-t border-current/15">
                              <img src={m.imagen} alt={m.titulo} loading="lazy" decoding="async" className={`md:col-span-4 aspect-video w-full object-cover ${claseEsquinas}`} />
                              <div className="md:col-span-8 space-y-3">
                                <p style={{ color: colorTextoSuave }} className="text-sm leading-relaxed">
                                  {m.detalle}
                                </p>
                                <div className="flex items-center justify-between text-xs font-semibold pt-1">
                                  <span>Responsable: {m.responsable}</span>
                                  <button type="button" onClick={() => setMinisterioActivo(m)} style={{ color: paleta.secundario }} className="hover:underline cursor-pointer">
                                    Ver ficha completa →
                                  </button>
                                </div>
                              </div>
                            </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {config.ministerios.map((m, i) =>
                  anim.hover === "bento-parallax" ? (
                    <BentoParallaxTile key={m.id} imagen={m.imagen} tag={m.categoria} titulo={m.titulo} resumen={m.resumen} meta={`${m.horario} · Ver detalles →`} paleta={paleta} anim={anim} index={i} onClick={() => setMinisterioActivo(m)} className={claseEsquinas} />
                  ) : (
                    <InteractiveEffectCard key={m.id} anim={anim} index={i} paleta={paleta} intensidad={intensidad} onClick={() => setMinisterioActivo(m)} style={estiloSuperficie(false)} className={`${claseEsquinas} border overflow-hidden cursor-pointer flex flex-col justify-between`}>
                      <div>
                        <div className="aspect-video overflow-hidden relative">
                          <img src={m.imagen} alt={m.titulo} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <span style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF" }} className={`${claseEsquinas} absolute top-3 left-3 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider`}>
                            {m.categoria}
                          </span>
                        </div>
                        <div className="p-5 space-y-2">
                          <h3 className="text-lg font-medium leading-snug">{m.titulo}</h3>
                          <p style={{ color: colorTextoSuave }} className="text-xs leading-relaxed line-clamp-3">
                            {m.resumen}
                          </p>
                        </div>
                      </div>
                      <div className="px-5 pb-5 pt-3 border-t border-current/15 flex items-center justify-between text-xs font-semibold">
                        <span className="opacity-80 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {m.horario}
                        </span>
                        <span style={{ color: paleta.secundario }}>Ver más →</span>
                      </div>
                    </InteractiveEffectCard>
                  )
                )}
              </div>
            )}
          </>
        );

      case "redes": {
        // En modo "pie" la sección no se dibuja aquí: los logos van en el pie de página.
        if (redesModo === "pie" || !redesActivas(redesItems).length) return null;
        return envolverModulo(
          mod,
          idx,
          "redes",
          <>
            {encabezadoModulo(mod, { eyebrow: "Conéctate", title: "Últimas publicaciones", subtitle: "Lo más reciente de nuestra comunidad en redes" }, paleta.acento)}
            <RedesSociales items={redesItems} paleta={paleta} claseEsquinas={claseEsquinas} estilo={estiloSuperficie(false)} anim={anim} intensidad={intensidad} />
          </>
        );
      }

      case "noticias":
        return envolverModulo(
          mod,
          idx,
          "noticias",
          <>
            {encabezadoModulo(mod, {}, paleta.acento)}
            <EditorialEventsSection items={config.noticiasEventos} estiloEventos={estudio.estiloEventos || "agenda-editorial"} anim={anim} intensidad={intensidad} paleta={paleta} claseEsquinas={claseEsquinas} estiloTarjeta={estiloSuperficie} onSelectEvento={setNoticiaActiva} />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <CargaCruz colorFondo={paleta.fondo} colorTrazo={paleta.primario} />
      <link rel="stylesheet" href={fuentesHref} />
      {fontFaceCss && <style>{fontFaceCss}</style>}
      <style>{`
        h1, h2, h3, h4 { font-family: var(--font-display); }
        button, a.uppercase { font-family: var(--font-button); }
      `}</style>

      <main
        data-espaciado={estudio.espaciadoSecciones || "normal"}
        style={{
          backgroundColor: paleta.fondo,
          color: paleta.primario,
          fontFamily: fuenteBody,
          fontSize: `${escalaLetra}%`,
          ["--font-display" as string]: fuenteDisplay,
          ["--font-body" as string]: fuenteBody,
          ["--font-button" as string]: fuenteBoton,
        }}
        className="min-h-screen w-full transition-colors duration-300 flex flex-col"
      >
        <EditorialNavbar
          nombreComunidad={config.nombreComunidad}
          subnombre={config.subnombre}
          paleta={paleta}
          estiloNavbar={estudio.estiloNavbar || "editorial-pill"}
          enlaces={enlacesMenu}
          colorSobreHero={colorHero}
          menuAltura={estudio.menuAltura}
          colorReposo={estudio.menuColorReposo}
          colorHover={estudio.menuColorHover}
          sinEspaciador={estudio.estiloNavbar === "solo-letras-morph"}
        />

        <header style={{ minHeight: estudio.heroPantallaCompleta ? "100svh" : `${alturaHeroVh}vh` }} className={`relative flex ${claseHeroV} overflow-hidden px-4 sm:px-8 py-20`}>
          {(
            <div className={`absolute inset-0 z-0 overflow-hidden${capa("fondo")}`}>
              {config.heroTipoMedio === "video" && config.heroImagen ? (
                <video src={config.heroImagen} autoPlay muted loop playsInline style={estiloMedioHero(config)} className="w-full h-full object-cover" />
              ) : (
                config.heroCarrusel && fotosHero.length > 1 ? (
                  <HeroCarrusel imagenes={fotosHero} segundos={config.heroCarruselSegundos ?? 6} alt={config.nombreComunidad} estilo={estiloMedioHero(config)} />
                ) : (
                  config.heroImagen ? (
                    <img src={config.heroImagen} alt={config.nombreComunidad} fetchPriority="high" decoding="async" style={estiloMedioHero(config)} className="w-full h-full object-cover" />
                  ) : null
                )
              )}
              {(config.heroImagen || (config.heroCarrusel && fotosHero.length > 1)) && (
                <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: paleta.fondoContraste, opacity: (config.heroOverlayOpacidad ?? 75) / 100 }} />
              )}
            </div>
          )}

          {meshPara("hero") && <div aria-hidden="true" style={{ backgroundImage: meshPara("hero") }} className={`absolute inset-0 z-0 pointer-events-none${capa("medio")}`} />}

          {fondoHeroTipo === "efecto-tecnologico" && (
            <div className={`absolute inset-0 z-[1] pointer-events-none${capa("frente")}`}>
              <FondoEfectos efecto={normalizarEfecto(estudio.heroEfecto)} config={{ color: paleta.secundario, colorSecundario: paleta.acento, texto: config.heroHighlight.join(" | "), ...(estudio.heroConfigEfecto || {}) }} />
            </div>
          )}

          {fondoHeroTipo === "capas-profundidad" && (estudio.heroCapas || []).length > 0 && (
            <HeroCapasProfundidad capas={estudio.heroCapas || []} intensidad={estudio.heroCapasIntensidad ?? 50} efecto={estudio.heroCapasEfecto || "profundidad"} />
          )}

          {estudio.animacionHero !== "ninguna" && (
            <div className="absolute inset-0 z-[1] pointer-events-none">
              <HeroCanvasAnimation tipo={estudio.animacionHero} colorPrincipal={paleta.secundario || "#D4AF37"} />
            </div>
          )}

          <div className={`relative z-10 max-w-[68rem] mx-auto w-full ${claseHeroTexto} space-y-6`} style={{ color: colorHero }}>
            <span style={{ color: paleta.secundario }} className="text-sm font-medium">
              {config.subnombre}
            </span>
            <h1 style={{ fontFamily: fuenteDisplay }} className="text-4xl sm:text-6xl lg:text-7xl font-medium tracking-tight leading-[1.06]">
              {config.heroTitulo}{" "}
              {config.heroHighlight.length > 0 && <StaggerWordRotator palabras={config.heroHighlight} colorAcento={config.heroPalabraColor?.trim() || paleta.secundario} />}
            </h1>
            <p className={`text-base sm:text-xl max-w-2xl ${claseHeroBajada} opacity-90 leading-relaxed`}>{config.heroBajada}</p>
            <div className={`flex flex-wrap items-center ${claseHeroBotones} gap-3 pt-2`}>
              <a href="#horarios" style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF", fontFamily: fuenteBoton }} className={`${claseEsquinas} px-7 py-3.5 text-xs font-semibold uppercase tracking-wider`}>
                Ver horarios
              </a>
              <a href="#contacto" style={{ borderColor: "currentColor", fontFamily: fuenteBoton }} className={`${claseEsquinas} px-7 py-3.5 border text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5`}>
                <Users className="w-4 h-4" /> Visítanos
              </a>
              {config.enVivoActivo && (
                <a href="#palabra" style={{ backgroundColor: paleta.fondoContraste, color: "#FFFFFF", fontFamily: fuenteBoton }} className={`${claseEsquinas} px-5 py-3.5 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5`}>
                  <Radio className="w-4 h-4 text-rose-400" /> {config.enVivoTexto || "En vivo"}
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Cinta debajo del Hero */}
        {(estudioExt.marqueeActiva ?? true) && (
          <div className="relative z-30 w-full shrink-0">
            <KineticInfiniteMarquee items={config.marqueeItems} paleta={paleta} estilo={estudioExt.estiloMarquee || "marquee-infinito"} />
          </div>
        )}

        <div>{modulosPrincipales.map((mod, idx) => renderModulo(mod, idx))}</div>

        {/* Peticiones + Ofrendas lado a lado */}
        {mostrarCierre && (
          envolverModulo(modCierre, modulosPrincipales.length, "contacto", (
            <div className="max-w-[68rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {(modContacto?.activo ?? true) && (
                <form onSubmit={enviarSolicitud} style={estiloSuperficie(false)} className={`${claseEsquinas} lg:col-span-6 border p-6 sm:p-8 flex flex-col justify-between gap-4`}>
                  <div className="space-y-1">
                    <span style={{ color: paleta.acentoTexto ?? paleta.acento }} className="text-xs font-semibold uppercase tracking-[0.18em] block">
                      {modCierre.eyebrow || "Estamos para escucharte"}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-medium">{modCierre.titulo || "Peticiones & Acompañamiento"}</h2>
                  </div>
                  <div className="space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <select aria-label="Tipo de solicitud" value={tipoSolicitud} onChange={(e) => setTipoSolicitud(e.target.value)} className={`${claseEsquinas} px-3.5 py-2.5 border bg-transparent text-sm`}>
                        {config.tiposSolicitud.map((t) => (
                          <option key={t} value={t} className="text-slate-900">
                            {t}
                          </option>
                        ))}
                      </select>
                      <input type="text" required value={nombreForm} onChange={(e) => setNombreForm(e.target.value)} placeholder="Tu nombre" aria-label="Tu nombre" className={`${claseEsquinas} px-3.5 py-2.5 border bg-transparent text-sm`} />
                    </div>
                    <input type="text" value={contactoForm} onChange={(e) => setContactoForm(e.target.value)} placeholder="Correo o teléfono" aria-label="Correo o teléfono" className={`${claseEsquinas} w-full px-3.5 py-2.5 border bg-transparent text-sm`} />
                    <textarea rows={4} required value={mensajeForm} onChange={(e) => setMensajeForm(e.target.value)} placeholder="¿Cómo podemos orar o acompañarte?" aria-label="¿Cómo podemos orar o acompañarte?" className={`${claseEsquinas} w-full px-3.5 py-2.5 border bg-transparent text-sm`} />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {errorEnvio && <p role="alert" className="text-sm font-semibold">{errorEnvio}</p>}
                    <button type="submit" disabled={enviando} style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF", fontFamily: fuenteBoton }} className={`${claseEsquinas} px-5 py-2.5 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer`}>
                      <Send className="w-3.5 h-3.5" /> Enviar petición
                    </button>
                    {enviadoOk && (
                      <span className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Petición enviada.
                      </span>
                    )}
                  </div>
                </form>
              )}

              {(modOfrendas?.activo ?? true) && (
                <div id="ofrendas" style={estiloSuperficie(true)} className={`${claseEsquinas} lg:col-span-6 border p-6 sm:p-8 flex flex-col justify-between gap-5`}>
                  <div className="space-y-3">
                    <span style={{ color: paleta.acentoTexto ?? paleta.acento }} className="text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5" /> {config.ofrendaEtiqueta || "Generosidad"}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-medium">{config.ofrendaTitulo}</h2>
                    <p style={{ color: colorTextoSuave }} className="text-sm leading-relaxed">
                      {config.ofrendaTexto}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="border-t border-current/15 pt-3 text-xs whitespace-pre-line font-mono">
                      {config.datosCuentaOfrenda}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <button type="button" onClick={copiarDatosCuenta} style={{ backgroundColor: paleta.primario, color: "#FFFFFF", fontFamily: fuenteBoton }} className={`${claseEsquinas} px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer`}>
                        {copiadoCuenta ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiadoCuenta ? "Datos copiados" : "Copiar datos"}
                      </button>
                      {config.ofrendaUrlExterna?.trim() && (
                        <a href={config.ofrendaUrlExterna.trim()} target="_blank" rel="noreferrer" style={{ backgroundColor: paleta.secundario, color: paleta.esOscura ? "#090D16" : "#FFFFFF", fontFamily: fuenteBoton }} className={`${claseEsquinas} px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5`}>
                          {config.ofrendaBotonTexto?.trim() || "Donar en línea"} <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ), "cierre")
        )}

        <footer className="w-full mt-auto">
          <div id="ubicacion" className="w-full scroll-mt-20">
            {config.mapaTitulo && (
              <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-16">
                <EditorialSectionHeader eyebrow={config.mapaEtiqueta || ""} title={config.mapaTitulo} subtitle={config.mapaSubtitulo || undefined} accentColor={paleta.acento} />
              </div>
            )}
            <MapaMarca
              nombreComunidad={config.nombreComunidad}
              direccion={config.direccion}
              horarios={config.horarios.map((h) => ({ dia: h.dia, hora: h.hora }))}
              paleta={paleta}
              fotoMarcador={config.mapaFotoUrl?.trim() || config.heroImagen || undefined}
              lat={config.mapaLat}
              lng={config.mapaLng}
              alto="min(70svh, 640px)"
            />
          </div>

          <div style={{ backgroundColor: paleta.fondoContraste, color: "#FFFFFF" }} className="w-full px-4 sm:px-8 py-12">
            <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-4 text-sm">
              <div className="md:col-span-2 space-y-2">
                <p className="text-lg font-semibold">{config.nombreComunidad}</p>
                <p className="opacity-100">{config.subnombre}</p>
                <p className="opacity-100">{config.direccion}</p>
                {redesModo === "pie" && (
                  <div className="pt-3">
                    <RedesSocialesPie items={redesItems} />
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-3 opacity-100">Horarios</h3>
                <ul className="space-y-2 opacity-100">
                  {config.horarios.map((h, i) => (
                    <li key={i}>
                      <span className="font-semibold">{h.dia}</span> · {h.hora}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-3 opacity-100">Enlaces</h3>
                <ul className="space-y-2">
                  {enlacesMenu.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="hover:underline">{l.label}</a>
                    </li>
                  ))}
                  {config.urlTransmision?.trim() && (
                    <li>
                      <a href={config.urlTransmision.trim()} target="_blank" rel="noreferrer" className="hover:underline">En vivo</a>
                    </li>
                  )}
                  {config.ofrendaUrlExterna?.trim() && (
                    <li>
                      <a href={config.ofrendaUrlExterna.trim()} target="_blank" rel="noreferrer" className="hover:underline">Donar</a>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-white/20 flex flex-col sm:flex-row justify-between gap-3 text-xs opacity-100">
              <span>© {new Date().getFullYear()} {config.nombreComunidad}</span>
              <span>
                Mapa ©{" "}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap</a>{" "}
                · <a href="https://openfreemap.org" target="_blank" rel="noreferrer" className="underline">OpenFreeMap</a>
              </span>
            </div>
          </div>
        </footer>

        <DetalleModal abierto={Boolean(ministerioActivo)} onClose={() => setMinisterioActivo(null)} imagen={ministerioActivo?.imagen || heroBgFallback} titulo={ministerioActivo?.titulo || ""} eyebrow={ministerioActivo?.categoria || "Ministerio"} meta={ministerioActivo ? `${ministerioActivo.horario} · ${ministerioActivo.responsable}` : ""} detalle={ministerioActivo?.detalle || ""} paleta={paleta} claseEsquinas={claseEsquinas} />
        <DetalleModal abierto={Boolean(noticiaActiva)} onClose={() => setNoticiaActiva(null)} imagen={noticiaActiva?.imagen || heroBgFallback} titulo={noticiaActiva?.titulo || ""} eyebrow={noticiaActiva?.tipo || "Evento"} meta={noticiaActiva ? `${noticiaActiva.diaNumero} ${noticiaActiva.mesCorto} · ${noticiaActiva.lugarHora}` : ""} detalle={noticiaActiva?.detalle || noticiaActiva?.resumen || ""} paleta={paleta} claseEsquinas={claseEsquinas} />
      </main>
    </>
  );
}