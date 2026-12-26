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
  Sparkles,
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
} from "@/data/comunidadData";
import HeroCanvasAnimation from "@/components/HeroCanvasAnimation";
import FondoTextoVivo, {
  CONFIG_INICIAL as CONFIG_TEXTO_VIVO_INICIAL,
  TEXTO_INICIAL as TEXTO_VIVO_INICIAL,
  type ConfigTextoVivo,
} from "@/components/fondo-texto-vivo/FondoTextoVivo";
import { InteractiveEffectCard } from "@/components/InteractiveEffectCard";
import { BentoParallaxTile } from "@/components/BentoParallaxTile";
import {
  StaggerWordRotator,
  KineticInfiniteMarquee,
  NumberedScheduleCard,
  LiveBroadcastPulseBanner,
  type EstiloMarqueeExt,
} from "@/components/IctefEffects";
import { StyledLocationMap } from "@/components/StyledLocationMap";
import { EditorialNavbar } from "@/components/EditorialNavbar";
import { EditorialEventsSection } from "@/components/EditorialEventsSection";
import { SectionTransitionWrapper, type ModoFondoSeccion } from "@/components/SectionTransitionWrapper";

const JUEGOS_PORTADA: Record<string, { display: string; body: string; button: string; google: string[] }> = {
  "editorial-clasica": {
    display: '"Cormorant Garamond", Georgia, serif',
    body: '"Source Serif 4", Georgia, serif',
    button: '"Inter", system-ui, sans-serif',
    google: ["Cormorant+Garamond:wght@500;600;700", "Source+Serif+4:wght@400;500;600", "Inter:wght@500;600;700"],
  },
  "swiss-grid": {
    display: '"Inter", system-ui, sans-serif',
    body: '"Inter", system-ui, sans-serif',
    button: '"Inter", system-ui, sans-serif',
    google: ["Inter:wght@400;500;600;700"],
  },
  "alta-costura": {
    display: '"Playfair Display", Georgia, serif',
    body: '"Lato", system-ui, sans-serif',
    button: '"Lato", system-ui, sans-serif',
    google: ["Playfair+Display:wght@500;600;700", "Lato:wght@400;700"],
  },
  "tradicion-impresa": {
    display: '"Libre Baskerville", Georgia, serif',
    body: '"Lora", Georgia, serif',
    button: '"Source Sans 3", system-ui, sans-serif',
    google: ["Libre+Baskerville:wght@400;700", "Lora:wght@400;600", "Source+Sans+3:wght@500;600;700"],
  },
  "humanista-calida": {
    display: '"Merriweather", Georgia, serif',
    body: '"Open Sans", system-ui, sans-serif',
    button: '"Open Sans", system-ui, sans-serif',
    google: ["Merriweather:wght@400;700", "Open+Sans:wght@400;600;700"],
  },
  "arquitectura-geo": {
    display: '"Montserrat", system-ui, sans-serif',
    body: '"Roboto", system-ui, sans-serif',
    button: '"Montserrat", system-ui, sans-serif',
    google: ["Montserrat:wght@500;600;700", "Roboto:wght@400;500;700"],
  },
  "monumental-lapidaria": {
    display: '"Cinzel", Georgia, serif',
    body: '"EB Garamond", Georgia, serif',
    button: '"Cinzel", Georgia, serif',
    google: ["Cinzel:wght@500;600;700", "EB+Garamond:wght@400;500;600"],
  },
  "periodismo-digital": {
    display: '"Oswald", system-ui, sans-serif',
    body: '"PT Serif", Georgia, serif',
    button: '"Oswald", system-ui, sans-serif',
    google: ["Oswald:wght@500;600;700", "PT+Serif:wght@400;700"],
  },
  "literaria-contemporanea": {
    display: '"Fraunces", Georgia, serif',
    body: '"Work Sans", system-ui, sans-serif',
    button: '"Work Sans", system-ui, sans-serif',
    google: ["Fraunces:opsz,wght@9..144,500;9..144,700", "Work+Sans:wght@400;500;600;700"],
  },
  "tecnica-editorial": {
    display: '"IBM Plex Serif", Georgia, serif',
    body: '"IBM Plex Sans", system-ui, sans-serif',
    button: '"IBM Plex Mono", monospace',
    google: ["IBM+Plex+Serif:wght@500;600;700", "IBM+Plex+Sans:wght@400;500;600", "IBM+Plex+Mono:wght@500;600"],
  },
  "alteix-local": {
    display: '"Alteix Sans Demo", system-ui, sans-serif',
    body: '"Inter", system-ui, sans-serif',
    button: '"Alteix Sans Demo", system-ui, sans-serif',
    google: ["Inter:wght@400;500;600;700"],
  },
  "local-public-fonts": {
    display: '"FuenteLocalDisplay", Georgia, serif',
    body: '"FuenteLocalBody", Georgia, serif',
    button: '"FuenteLocalDisplay", Georgia, serif',
    google: ["Inter:wght@400;500;600;700"],
  },
};

const SECCIONES_CIERRE = new Set(["contacto", "ofrendas"]);

function obtenerEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0` : null;
}

function KineticCounter({
  target,
  suffix = "",
  label,
  sub,
  colorNumero,
  colorSub,
}: {
  target: number;
  suffix?: string;
  label: string;
  sub: string;
  colorNumero: string;
  colorSub: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1100, 1);
      setCount(Math.floor(p * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <div ref={ref} className="text-center space-y-2 py-2">
      <div style={{ color: colorNumero }} className="text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums">
        {count}
        {suffix}
      </div>
      <div className="text-sm uppercase tracking-wider font-semibold">{label}</div>
      <p style={{ color: colorSub }} className="text-xs leading-relaxed max-w-xs mx-auto">
        {sub}
      </p>
    </div>
  );
}

function WordToken({
  word,
  progress,
  range,
}: {
  word: string;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.3, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}
    </motion.span>
  );
}

function ScrubVerse({ text, colorTexto }: { text: string; colorTexto: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.4"] });
  const words = text.trim().split(/\s+/).filter(Boolean);

  return (
    <div ref={ref} className="py-2 max-w-4xl mx-auto text-center">
      <p
        style={{ color: colorTexto }}
        className="text-2xl sm:text-3xl lg:text-[34px] font-medium leading-relaxed tracking-tight flex flex-wrap justify-center gap-x-2.5 gap-y-1.5"
      >
        {words.map((word, i) => (
          <WordToken
            key={`${i}-${word}`}
            word={word}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
          />
        ))}
      </p>
    </div>
  );
}

function EditorialSectionHeader({
  eyebrow,
  title,
  subtitle,
  accentColor,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  accentColor: string;
}) {
  return (
    <div className="text-center max-w-2xl mx-auto space-y-2.5">
      <span style={{ color: accentColor }} className="text-xs font-semibold tracking-[0.18em] uppercase block">
        {eyebrow}
      </span>
      <h2 className="text-3xl sm:text-4xl font-medium tracking-tight">{title}</h2>
      <div style={{ backgroundColor: accentColor }} className="w-12 h-0.5 mx-auto rounded-full opacity-80" />
      {subtitle && <p className="text-sm opacity-80 leading-relaxed pt-1">{subtitle}</p>}
    </div>
  );
}

function DetalleModal({
  abierto,
  onClose,
  imagen,
  titulo,
  eyebrow,
  meta,
  detalle,
  paleta,
  claseEsquinas,
}: {
  abierto: boolean;
  onClose: () => void;
  imagen: string;
  titulo: string;
  eyebrow: string;
  meta: string;
  detalle: string;
  paleta: ReturnType<typeof obtenerPaletaActiva>;
  claseEsquinas: string;
}) {
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto, onClose]);

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={titulo}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: paleta.esOscura ? paleta.fondoAlterno : "#FFFFFF", color: paleta.primario }}
            className={`${claseEsquinas} max-w-lg w-full overflow-hidden shadow-2xl border border-current/15`}
          >
            <div className="relative h-52">
              <img src={imagen} alt={titulo} loading="lazy" decoding="async" className="w-full h-full object-cover" />
              <button
                type="button"
                aria-label="Cerrar ventana"
                onClick={onClose}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <span style={{ color: paleta.acento }} className="text-xs font-semibold uppercase block">
                {eyebrow}
              </span>
              <h3 className="text-2xl font-medium">{titulo}</h3>
              <p className="text-xs font-semibold opacity-75">{meta}</p>
              <p className="text-sm opacity-90 leading-relaxed">{detalle}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

type ExtConfig = ConfiguracionComunidadData & {
  logoUrl?: string;
  faviconUrl?: string;
  heroTextoColor?: string;
  heroAlturaVh?: number;
  heroPosicionH?: "izquierda" | "centro" | "derecha";
  heroPosicionV?: "arriba" | "centro" | "abajo";
  ofrendaUrlExterna?: string;
  ofrendaBotonTexto?: string;
};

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

  const fondoHeroTipo: TipoFondoHero = estudio.fondoHeroTipo || "texto-vivo";
  const textoFondoVivo = estudio.textoFondoVivo || TEXTO_VIVO_INICIAL;
  const configFondoVivo: ConfigTextoVivo = { ...CONFIG_TEXTO_VIVO_INICIAL, ...(estudio.configFondoVivo || {}) };

  const claseEsquinas =
    estudio.esquinas === "cuadradas"
      ? "rounded-none"
      : estudio.esquinas === "suaves"
      ? "rounded-md"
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

  const mesh = estudio.meshActivo
    ? (() => {
        const [a = "#6D5DFC", b = "#E58FB1", c = "#3CC6C4"] = estudio.meshColores || [];
        return `radial-gradient(at 15% 20%, ${a}99 0, transparent 55%), radial-gradient(at 85% 15%, ${b}80 0, transparent 50%), radial-gradient(at 70% 90%, ${c}80 0, transparent 55%)`;
      })()
    : undefined;
  const capa = (nivel: string) => (estudio.parallaxHero ? ` parallax-${nivel}` : "");

  // Vidrio y neumorfismo reemplazan el acabado de las tarjetas.
  const estiloSuperficie = (destacada = false): React.CSSProperties => {
    const base = estiloTarjeta(destacada);
    if (estudio.superficie === "vidrio")
      return { ...base, backgroundColor: paleta.esOscura ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.45)", borderColor: "rgba(255,255,255,0.35)", backdropFilter: "blur(18px) saturate(160%)", WebkitBackdropFilter: "blur(18px) saturate(160%)" };
    if (estudio.superficie === "neumorfismo")
      return { ...base, backgroundColor: paleta.fondoAlterno, borderColor: destacada ? paleta.secundario : "transparent", backdropFilter: undefined,
        boxShadow: paleta.esOscura ? "8px 8px 18px rgba(0,0,0,0.45), -6px -6px 16px rgba(255,255,255,0.07)" : "8px 8px 18px rgba(0,0,0,0.14), -8px -8px 18px rgba(255,255,255,0.9)" };
    return base;
  };

  const estiloSeccion = (fondo?: string) => {
    switch (fondo) {
      case "alterno":
        return { style: { backgroundColor: paleta.fondoAlterno }, oscuro: paleta.esOscura };
      case "contraste-primario":
        return { style: { backgroundColor: paleta.fondoContraste, color: "#FFFFFF" }, oscuro: true };
      case "cristal-tintado":
        return { style: { backgroundColor: `${paleta.secundario}14`, backdropFilter: "blur(12px)" }, oscuro: paleta.esOscura };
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

  const envolverModulo = (mod: ModuloPortadaConfig, idx: number, idHtml: string, contenido: React.ReactNode) => {
    const ext = mod as ModuloPortadaConfig & {
      fondoModo?: ModoFondoSeccion;
      fondoImagenUrl?: string;
      fondoVideoUrl?: string;
      fondoOverlayOpacidad?: number;
    };
    const sec = estiloSeccion(mod.fondo);
    return (
      <SectionTransitionWrapper
        key={`${mod.id}-${idx}`}
        idHtml={idHtml}
        style={sec.style}
        index={idx}
        tipoGlobal={estudio.transicionBloques || "editorial-rise"}
        tipoIndividual={mod.transicionBloque || "heredar-global"}
        intensidadGlobal={estudio.intensidadBloques || "moderada"}
        intensidadIndividual={mod.intensidadBloque || "heredar-global"}
        fondoModo={ext.fondoModo || "color"}
        fondoImagenUrl={ext.fondoImagenUrl}
        fondoVideoUrl={ext.fondoVideoUrl}
        fondoOverlayOpacidad={ext.fondoOverlayOpacidad ?? 70}
        coloresMovimiento={[paleta.fondoContraste, paleta.secundario, paleta.fondoAlterno]}
      >
        {contenido}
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
              <span style={{ color: paleta.acento }} className="text-xs font-semibold tracking-[0.18em] uppercase block text-center">
                Nuestra Visión & Fe
              </span>
              <ScrubVerse text={config.scrubCita} colorTexto={sec.oscuro ? "#FFFFFF" : paleta.primario} />
            </div>
            <div
              style={{ backgroundColor: paleta.fondoContraste, color: "#FFFFFF" }}
              className={`${claseEsquinas} p-7 sm:p-9 shadow-lg grid grid-cols-1 sm:grid-cols-3 gap-7 divide-y sm:divide-y-0 sm:divide-x divide-white/15`}
            >
              {config.metricas.map((m, i) => (
                <div key={`${m.label}-${i}`} className={i > 0 ? "pt-6 sm:pt-0 sm:pl-7" : ""}>
                  <KineticCounter target={m.target} suffix={m.suffix} label={m.label} sub={m.sub} colorNumero={paleta.secundario} colorSub="rgba(255,255,255,0.78)" />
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
            <EditorialSectionHeader eyebrow="Encuéntranos esta semana" title="Horarios de Reunión" subtitle={config.direccion} accentColor={paleta.acento} />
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
                        <span style={{ color: paleta.acento }} className="text-sm font-semibold flex items-center gap-1.5 tabular-nums">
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
            <EditorialSectionHeader eyebrow="Enseñanza & Reflexión" title={config.palabraTitulo} subtitle="Escucha y comparte el mensaje central de nuestra comunidad" accentColor={paleta.acento} />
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
                      <span style={{ color: paleta.acento }}>{config.palabraItem.cita}</span>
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
            <EditorialSectionHeader eyebrow="Comunidad en acción" title="Ministerios & Servicio" subtitle="Espacios diseñados para crecer en la fe, servir al prójimo y caminar acompañados" accentColor={paleta.acento} />
            {anim.hover === "acordeon-expandible" ? (
              <div className="space-y-3">
                {config.ministerios.map((m, i) => {
                  const abierto = acordeonAbierto === m.id;
                  return (
                    <div key={m.id} style={estiloSuperficie(abierto)} className={`${claseEsquinas} border overflow-hidden transition-all`}>
                      <button type="button" aria-expanded={abierto} onClick={() => setAcordeonAbierto(abierto ? null : m.id)} className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer">
                        <div className="flex items-center gap-4">
                          <span style={{ color: paleta.acento }} className="text-sm font-bold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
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

      case "noticias":
        return envolverModulo(
          mod,
          idx,
          "noticias",
          <EditorialEventsSection items={config.noticiasEventos} estiloEventos={estudio.estiloEventos || "agenda-editorial"} anim={anim} intensidad={intensidad} paleta={paleta} claseEsquinas={claseEsquinas} estiloTarjeta={estiloSuperficie} onSelectEvento={setNoticiaActiva} />
        );

      default:
        return null;
    }
  };

  return (
    <>
      <link rel="stylesheet" href={fuentesHref} />
      {fontFaceCss && <style>{fontFaceCss}</style>}
      <style>{`
        h1, h2, h3, h4 { font-family: var(--font-display); }
        button, a.uppercase { font-family: var(--font-button); }
      `}</style>

      <main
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
        />

        <header style={{ minHeight: `${alturaHeroVh}vh` }} className={`relative flex ${claseHeroV} overflow-hidden px-4 sm:px-8 py-20`}>
          {fondoHeroTipo !== "texto-vivo" && (
            <div className={`absolute inset-0 z-0 overflow-hidden${capa("fondo")}`}>
              {config.heroTipoMedio === "video" && config.heroImagen ? (
                <video src={config.heroImagen} autoPlay muted loop playsInline style={estiloMedioHero(config)} className="w-full h-full object-cover" />
              ) : (
                <img src={config.heroImagen || heroBgFallback} alt={config.nombreComunidad} fetchPriority="high" decoding="async" style={estiloMedioHero(config)} className="w-full h-full object-cover" />
              )}
              <div className="absolute inset-0" style={{ backgroundColor: paleta.fondoContraste, opacity: (config.heroOverlayOpacidad ?? 75) / 100 }} />
            </div>
          )}

          {mesh && <div aria-hidden="true" style={{ backgroundImage: mesh }} className={`absolute inset-0 z-0 pointer-events-none${capa("medio")}`} />}

          {(fondoHeroTipo === "texto-vivo" || fondoHeroTipo === "imagen-texto-vivo") && (
            <div className={`absolute inset-0 z-0 opacity-75 pointer-events-none${capa("frente")}`}>
              <FondoTextoVivo texto={textoFondoVivo} config={configFondoVivo} />
            </div>
          )}

          {estudio.animacionHero !== "ninguna" && (
            <div className="absolute inset-0 z-[1] pointer-events-none">
              <HeroCanvasAnimation tipo={estudio.animacionHero} colorPrincipal={paleta.secundario || "#D4AF37"} />
            </div>
          )}

          <div className={`relative z-10 max-w-[68rem] mx-auto w-full ${claseHeroTexto} space-y-6`} style={{ color: colorHero }}>
            <span style={{ color: paleta.secundario }} className="text-xs font-semibold uppercase tracking-[0.22em] inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" /> {config.subnombre}
            </span>
            <h1 style={{ fontFamily: fuenteDisplay }} className="text-4xl sm:text-6xl lg:text-7xl font-medium tracking-tight leading-[1.06]">
              {config.heroTitulo}{" "}
              {config.heroHighlight.length > 0 && <StaggerWordRotator palabras={config.heroHighlight} colorAcento={paleta.secundario} />}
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
          <section id="contacto" style={{ backgroundColor: paleta.fondoAlterno, backgroundImage: mesh }} className="w-full px-4 sm:px-8 py-16">
            <div className="max-w-[68rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {(modContacto?.activo ?? true) && (
                <form onSubmit={enviarSolicitud} style={estiloSuperficie(false)} className={`${claseEsquinas} lg:col-span-6 border p-6 sm:p-8 flex flex-col justify-between gap-4`}>
                  <div className="space-y-1">
                    <span style={{ color: paleta.acento }} className="text-xs font-semibold uppercase tracking-[0.18em] block">
                      Estamos para escucharte
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-medium">Peticiones & Acompañamiento</h2>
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
                    <span style={{ color: paleta.acento }} className="text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5" /> Generosidad
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-medium">{config.ofrendaTitulo}</h2>
                    <p style={{ color: colorTextoSuave }} className="text-sm leading-relaxed">
                      {config.ofrendaTexto}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className={`${claseEsquinas} border border-current/15 p-4 text-xs whitespace-pre-line font-mono`}>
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
          </section>
        )}

        <footer className="w-full mt-auto">
          <div style={{ ["--alto-mapa" as string]: `${alturaHeroVh}svh` }} className="w-full h-[60svh] md:h-[var(--alto-mapa)] min-h-80">
            <StyledLocationMap direccion={config.direccion} nombreComunidad={config.nombreComunidad} paleta={paleta} claseEsquinas="rounded-none" />
          </div>
          <div style={{ backgroundColor: paleta.fondoContraste, color: "#FFFFFF" }} className="w-full px-4 sm:px-8 py-5 text-center text-xs opacity-90">
            {config.nombreComunidad} · {config.direccion}
          </div>
        </footer>

        <DetalleModal abierto={Boolean(ministerioActivo)} onClose={() => setMinisterioActivo(null)} imagen={ministerioActivo?.imagen || heroBgFallback} titulo={ministerioActivo?.titulo || ""} eyebrow={ministerioActivo?.categoria || "Ministerio"} meta={ministerioActivo ? `${ministerioActivo.horario} · ${ministerioActivo.responsable}` : ""} detalle={ministerioActivo?.detalle || ""} paleta={paleta} claseEsquinas={claseEsquinas} />
        <DetalleModal abierto={Boolean(noticiaActiva)} onClose={() => setNoticiaActiva(null)} imagen={noticiaActiva?.imagen || heroBgFallback} titulo={noticiaActiva?.titulo || ""} eyebrow={noticiaActiva?.tipo || "Evento"} meta={noticiaActiva ? `${noticiaActiva.diaNumero} ${noticiaActiva.mesCorto} · ${noticiaActiva.lugarHora}` : ""} detalle={noticiaActiva?.detalle || noticiaActiva?.resumen || ""} paleta={paleta} claseEsquinas={claseEsquinas} />
      </main>
    </>
  );
}