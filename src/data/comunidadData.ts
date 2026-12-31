import { TipoAnimacionHero } from "@/components/HeroCanvasAnimation";
import type { ModoFondoSeccion } from "@/components/SectionTransitionWrapper";
import type { ConfigEfecto, EfectoFondo } from "@/components/fondos-tech/FondoEfectos";

export type PerfilTradicion = "evangelica" | "catolica";
export type SeccionAdmin = "estadisticas" | "identidad" | "horarios" | "palabra" | "ministerios" | "redes" | "noticias" | "ofrendas" | "bandeja";
export type EstiloEsquinas = "cuadradas" | "suaves" | "redondeadas" | "squircle";
export type NivelTransparencia = "solido" | "cristal" | "sutil";
export type TipoEfectos = "destellos" | "glow" | "neon" | "aurora" | "cristal-prisma" | "ninguno";
export type EstiloMarquee = "estatico" | "marquee-infinito";
export type EstiloHeroTitular = "fijo" | "rotador-letras";
export type ModuloPortadaId = "identidad" | "horarios" | "palabra" | "ministerios" | "noticias" | "redes" | "contacto";
export type TipoFondoHero = "canvas" | "efecto-tecnologico" | "capas-profundidad";

/** Movimiento de las capas del hero. */
export type EfectoCapasHero =
  | "profundidad"
  | "direccion-horizontal"
  | "direccion-vertical"
  | "alternar"
  | "zoom"
  | "flip-3d"
  | "despliegue-3d"
  | "elastico"
  | "scroll"
  | "flotar";

export const EFECTOS_CAPAS_HERO: { id: EfectoCapasHero; nombre: string; descripcion: string }[] = [
  { id: "profundidad", nombre: "Profundidad 3D", descripcion: "Las capas se mueven con el cursor a distinta profundidad y el conjunto se inclina." },
  { id: "direccion-horizontal", nombre: "Dirección horizontal", descripcion: "Solo se mueven de lado a lado, siguiendo el cursor." },
  { id: "direccion-vertical", nombre: "Dirección vertical", descripcion: "Solo suben y bajan, siguiendo el cursor." },
  { id: "alternar", nombre: "Alternar", descripcion: "Las capas pares e impares se mueven en sentidos opuestos." },
  { id: "zoom", nombre: "Zoom", descripcion: "Las capas crecen cuando el cursor se acerca al centro." },
  { id: "flip-3d", nombre: "Giro 3D", descripcion: "Las capas giran en 3D según la posición del cursor." },
  { id: "despliegue-3d", nombre: "Despliegue 3D", descripcion: "Giran en sentidos alternados, como un abanico." },
  { id: "elastico", nombre: "Elástico", descripcion: "Como la profundidad 3D, pero con rebote al moverse." },
  { id: "scroll", nombre: "Parallax al bajar", descripcion: "Las capas se desplazan al hacer scroll, sin necesidad del cursor." },
  { id: "flotar", nombre: "Flotar", descripcion: "Movimiento continuo y suave, sin necesidad del cursor." },
];

/** Imagen PNG con transparencia que se mueve con parallax 3D en el hero. */
export interface CapaHero {
  id: string;
  imagen: string;
  /** 0 = fija en el fondo, 100 = la que más se mueve y más "avanza". */
  profundidad: number;
  /** Ancho de la capa en % del hero. */
  ancho: number;
  posX: number;
  posY: number;
  /** "cubrir" ocupa todo el hero; "contener" usa el ancho y alto propios de la imagen. */
  ajuste?: "contener" | "cubrir";
}
export type AlturaMenuTipo = "compacto" | "normal" | "amplio";

export type EstiloNavbarTipo =
  | "editorial-pill"
  | "transparent-morph"
  | "solo-letras-morph"
  | "underline-center"
  | "floating-island";

export type RedSocialId = "facebook" | "instagram" | "youtube" | "tiktok" | "x";

/** Redes que aparecen en la sección "redes", en este orden. El nombre es lo que se muestra; el logo oficial sale de simple-icons. */
export const REDES_SOCIALES_CATALOGO: { id: RedSocialId; nombre: string }[] = [
  { id: "facebook", nombre: "Facebook" },
  { id: "instagram", nombre: "Instagram" },
  { id: "youtube", nombre: "YouTube" },
  { id: "tiktok", nombre: "TikTok" },
  { id: "x", nombre: "X" },
];

/** Una tarjeta de la sección de redes: de una red del catálogo, o "otra" con nombre propio (blog, WhatsApp...). */
export interface TarjetaRed {
  id: string;
  red: RedSocialId | "otra";
  /** Nombre que se muestra cuando red es "otra". */
  nombreOtra: string;
  /** Si es false, la tarjeta se guarda pero no aparece en la web. */
  publicada: boolean;
  url: string;
  titulo: string;
  fecha: string;
  extracto: string;
  /** Miniatura: se obtiene del enlace o se pega a mano. */
  imagen: string;
}

/** Lista de tarjetas de redes. La edita el cliente en la pestaña "Redes sociales". */
export interface RedesSocialesConfig {
  items: TarjetaRed[];
}

export type ModoRedes = "seccion" | "pie";

export const MAX_TARJETAS_REDES = 12;

let contadorTarjetas = 0;
/** Tarjeta nueva, sin red elegida y sin publicar hasta que el cliente la complete. */
export function nuevaTarjetaRed(): TarjetaRed {
  contadorTarjetas += 1;
  return {
    id: `t${Date.now().toString(36)}${contadorTarjetas}`,
    red: "" as RedSocialId | "otra",
    nombreOtra: "",
    publicada: false,
    url: "",
    titulo: "",
    fecha: "",
    extracto: "",
    imagen: "",
  };
}

/** Formato anterior: una entrada por red (activa) o varias publicaciones por red. Solo para migrar. */
type RedLegada = Partial<Omit<TarjetaRed, "publicada">> & {
  activa?: boolean;
  publicada?: boolean;
  publicaciones?: Array<Partial<TarjetaRed> & { id?: string }>;
  publicacionDestacada?: string;
};

export interface RedesSocialesLegadas {
  modo?: string;
  items?: RedLegada[];
}

/** Normaliza la lista de tarjetas y migra los formatos anteriores. Sin datos, la lista va vacía. */
export function normalizarRedes(r?: { items?: unknown } | null): RedesSocialesConfig {
  const lista = Array.isArray(r?.items) ? (r!.items as RedLegada[]) : [];
  const items: TarjetaRed[] = [];
  lista.forEach((previa, i) => {
    if (!previa || typeof previa !== "object") return;
    const elegida = previa.publicaciones?.length
      ? previa.publicaciones.find((p) => p.id === previa.publicacionDestacada) ?? previa.publicaciones[0]
      : undefined;
    const f = { ...previa, ...elegida };
    const red = REDES_SOCIALES_CATALOGO.some((c) => c.id === f.red) || f.red === "otra" ? (f.red as RedSocialId | "otra") : ("" as RedSocialId | "otra");
    const publicada = typeof f.publicada === "boolean" ? f.publicada : Boolean(previa.activa);
    const url = String(f.url ?? "");
    // Formato anterior: cada red tenía una entrada aunque estuviera vacía. Esas no son tarjetas.
    // Las tarjetas nuevas (con "publicada") se conservan siempre, aunque el cliente aún no las haya completado.
    const legada = typeof f.publicada !== "boolean";
    if (legada && !previa.activa && !url.trim()) return;
    items.push({
      id: typeof previa.id === "string" && previa.id ? previa.id : `${red || "tarjeta"}-${i}`,
      red,
      nombreOtra: String(f.nombreOtra ?? ""),
      publicada,
      url,
      titulo: String(f.titulo ?? ""),
      fecha: String(f.fecha ?? ""),
      extracto: String(f.extracto ?? ""),
      imagen: String(f.imagen ?? ""),
    });
  });
  return { items: items.slice(0, MAX_TARJETAS_REDES) };
}

export type EstiloEventosTipo =
  | "agenda-editorial"
  | "destacado-mas-lista"
  | "tarjetas-grid";
export type TransicionBloqueTipo =
  | "heredar-global"
  | "editorial-rise"
  | "curtain-wipe"
  | "depth-zoom"
  | "slide-alternating"
  | "sticky-stack"
  | "ninguna";
export type IntensidadAnimacionBloque =
  | "heredar-global"
  | "sutil"
  | "moderada"
  | "intensa"
  | "dramatica";
export type FondoSeccionTipo =
  | "heredar"
  | "base"
  | "alterno"
  | "contraste-primario"
  | "cristal-tintado"
  | "degradado-suave"
  | "mesh-gradiente";
export type TipoEntradaTarjeta =
  | "subir"
  | "fade"
  | "izquierda"
  | "derecha"
  | "alternar"
  | "zoom"
  | "flip"
  | "elastico"
  | "despliegue-3d"
  | "ninguna";
export type RitmoCascada = "simultaneo" | "rapido" | "pausado" | "onda";
export type EfectoHoverTarjeta =
  | "elevar"
  | "holo-tilt-glare"
  | "bento-parallax"
  | "numerada-ictef"
  | "acordeon-expandible"
  | "spotlight-cursor"
  | "borde-animado"
  | "foil-shimmer"
  | "poster-pop-3d"
  | "inclinacion-3d"
  | "escalar"
  | "brillo-neon"
  | "ninguno";

export interface AnimacionModuloConfig {
  entrada: TipoEntradaTarjeta;
  cascada: RitmoCascada;
  hover: EfectoHoverTarjeta;
}

export interface ModuloPortadaConfig {
  id: ModuloPortadaId;
  nombre: string;
  // Textos visibles de la sección; si están vacíos se usan los textos por defecto.
  titulo?: string;
  eyebrow?: string;
  subtitulo?: string;
  activo: boolean;
  fondo?: FondoSeccionTipo;
  transicionBloque?: TransicionBloqueTipo;
  intensidadBloque?: IntensidadAnimacionBloque;
  animacion?: AnimacionModuloConfig;
  colorFondo?: string;
  colorTexto?: string;
  fondoModo?: ModoFondoSeccion;
  fondoImagenUrl?: string;
  fondoVideoUrl?: string;
  fondoOverlayOpacidad?: number;
  /** Efecto de canvas cuando fondoModo es "efecto-tecnologico". */
  fondoEfecto?: EfectoFondo;
  configEfecto?: Partial<ConfigEfecto>;
}

/** Secciones que muestran el gradient mesh. Sin lista guardada, respeta el interruptor antiguo. */
export function seccionesMesh(estudio: { meshActivo?: boolean; meshSecciones?: string[] }): string[] {
  return estudio.meshSecciones ?? (estudio.meshActivo ? ["hero", "cierre"] : []);
}

export interface EstudioVisualConfig {
  paletaId: string;
  esquinas: EstiloEsquinas;
  transparencia: NivelTransparencia;
  superficie?: "normal" | "vidrio" | "neumorfismo";
  sombraTarjetas?: "ninguna" | "suave" | "media" | "marcada";
  bordeTarjetas?: "sin" | "fino" | "marcado";
  espaciadoSecciones?: "compacto" | "normal" | "amplio";
  bentoHorarios?: boolean;
  meshActivo?: boolean;
  meshColores?: string[];
  /** Secciones con gradient mesh: "hero", "cierre" o el id de un módulo. */
  meshSecciones?: string[];
  parallaxHero?: boolean;
  efectos: TipoEfectos;
  animacionHero: TipoAnimacionHero;
  fondoHeroTipo?: TipoFondoHero;
  heroCapas?: CapaHero[];
  /** Cuánto se mueven las capas con el cursor, 0-100. */
  heroCapasIntensidad?: number;
  heroCapasEfecto?: EfectoCapasHero;
  /** Ritmo de las secciones: "clasica" (actual, por defecto) o "editorial" (relleno y márgenes del encargo editorial). */
  diagramacion?: "clasica" | "editorial";
  heroEfecto?: EfectoFondo;
  heroConfigEfecto?: Partial<ConfigEfecto>;
  estiloHeroTitular?: EstiloHeroTitular;
  estiloMarquee?: EstiloMarquee;
  estiloNavbar?: EstiloNavbarTipo;
  /** El hero ocupa toda la altura de la pantalla (100svh) en vez de la altura configurada. */
  heroPantallaCompleta?: boolean;
  /** Alto de la barra del menú. */
  menuAltura?: AlturaMenuTipo;
  /** Color del texto del menú en reposo y al pasar el cursor; vacío = color por defecto. */
  menuColorReposo?: string;
  menuColorHover?: string;
  /** Cómo se muestran las redes: tarjetas en la página o solo logos en el pie. Lo edita el super admin. */
  redesModo?: ModoRedes;
  /** Formato anterior, solo para migrar. */
  redesSociales?: RedesSocialesLegadas;
  estiloEventos?: EstiloEventosTipo;
  transicionBloques?: TransicionBloqueTipo;
  intensidadBloques?: Exclude<IntensidadAnimacionBloque, "heredar-global">;
  heroAlto?: number;
  modulosPortada: ModuloPortadaConfig[];
}

export interface MinisterioItem {
  id: number;
  titulo: string;
  categoria: string;
  responsable: string;
  horario: string;
  resumen: string;
  detalle: string;
  imagen: string;
}

export interface NoticiaEventoItem {
  id: number;
  tipo: "Evento" | "Noticia" | "Actividad";
  diaNumero: string;
  mesCorto: string;
  titulo: string;
  lugarHora: string;
  resumen: string;
  detalle: string;
  imagen: string;
  destacado?: boolean;
}

export interface ConfiguracionComunidadData {
  tradicion: PerfilTradicion;
  pestanasHabilitadas: SeccionAdmin[];
  etiquetaSuperior: string;
  nombreComunidad: string;
  subnombre: string;
  heroTitulo: string;
  heroHighlight: string[];
  /** Color de las palabras rotatorias del hero; vacío = color secundario de la paleta. */
  heroPalabraColor?: string;
  heroBajada: string;
  heroImagen?: string;
  heroOpacidad?: number;
  heroOverlayOpacidad?: number;
  heroTipoMedio?: "imagen" | "video";
  heroPosX?: number;
  heroPosY?: number;
  heroZoom?: number;
  heroFiltro?: "ninguno" | "color" | "grises" | "sepia" | "desenfoque";
  heroFiltroColor?: string;
  heroFiltroIntensidad?: number;
  heroBrillo?: number;
  ctaPrimario: string;
  ctaSecundario: string;
  enVivoActivo: boolean;
  enVivoTexto: string;
  urlTransmision: string;
  direccion: string;
  marqueeItems: string[];
  scrubCita: string;
  metricas: { target: number; suffix: string; label: string; sub: string }[];
  horarios: { dia: string; hora: string; titulo: string; lugar: string; desc: string }[];
  palabraTitulo: string;
  palabraItem: {
    serie: string;
    titulo: string;
    predicador: string;
    cita: string;
    resumen: string;
    imagen: string;
    urlVideo?: string;
  };
  ministerios: MinisterioItem[];
  noticiasEventos: NoticiaEventoItem[];
  tiposSolicitud: string[];
  ofrendaTitulo: string;
  ofrendaEtiqueta?: string;
  mapaEtiqueta?: string;
  mapaTitulo?: string;
  mapaSubtitulo?: string;
  ofrendaTexto: string;
  datosCuentaOfrenda: string;
  estudioVisual: EstudioVisualConfig;
  /** Redes sociales de la iglesia (las edita el cliente). */
  redes?: RedesSocialesConfig;
}

export interface SolicitudPastoralItem {
  id: number;
  tipo: string;
  nombre: string;
  contacto: string;
  mensaje: string;
  fecha: string;
  atendido: boolean;
}

export interface PaletaConfig {
  id: string;
  nombre: string;
  categoria: "Editorial & Iglesia" | "Oscura & Contraste";
  esOscura: boolean;
  primario: string;
  secundario: string;
  acento: string;
  fondo: string;
  fondoAlterno: string;
  fondoContraste: string;
  /** Color del acento cuando se usa como texto pequeño (debe cumplir contraste); vacío = acento. */
  acentoTexto?: string;
  muestras: [string, string, string, string];
}

export const PALETAS_PANTONE: PaletaConfig[] = [
  { id: "futuramo", nombre: "Futuramo (Noche, Fucsia & Turquesa)", categoria: "Oscura & Contraste", esOscura: true, primario: "#CCCCCC", secundario: "#14A098", acento: "#CCCCCC", fondo: "#0F292F", fondoAlterno: "#501F3A", fondoContraste: "#CB2D6F", muestras: ["#0F292F", "#501F3A", "#CB2D6F", "#14A098"] },
  { id: "panic", nombre: "Panic (Menta & Chicle)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#111111", secundario: "#0B8A69", acento: "#439F76", fondo: "#16FFBD", fondoAlterno: "#F070A1", fondoContraste: "#C34271", muestras: ["#16FFBD", "#F070A1", "#C34271", "#0B8A69"] },
  { id: "muss", nombre: "Muss (Pizarra, Terracota & Celeste)", categoria: "Oscura & Contraste", esOscura: true, primario: "#FFFFFF", secundario: "#86B3D1", acento: "#AAA0A0", fondo: "#474853", fondoAlterno: "#844D36", fondoContraste: "#8E8268", muestras: ["#474853", "#844D36", "#8E8268", "#86B3D1"] },
  { id: "twelve", nombre: "Twelve (Amarillo, Celeste & Salmón)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#111111", secundario: "#B94A4C", acento: "#90CCF4", fondo: "#ECECEC", fondoAlterno: "#F3D250", fondoContraste: "#5DA2D5", muestras: ["#ECECEC", "#F3D250", "#5DA2D5", "#B94A4C"] },
  { id: "adidas-ace", nombre: "Adidas Ace (Verde Lima & Oliva)", categoria: "Oscura & Contraste", esOscura: true, primario: "#D6CE15", secundario: "#D6CE15", acento: "#A4A71E", fondo: "#1F2605", fondoAlterno: "#1F6521", fondoContraste: "#53900F", muestras: ["#1F2605", "#1F6521", "#53900F", "#D6CE15"] },
  { id: "sputnik", nombre: "Sputnik (Ciruela, Petróleo & Malva)", categoria: "Oscura & Contraste", esOscura: true, primario: "#FFFFFF", secundario: "#0677A1", acento: "#895061", fondo: "#59253A", fondoAlterno: "#78244C", fondoContraste: "#2D4159", muestras: ["#59253A", "#78244C", "#2D4159", "#0677A1"] },
  { id: "diadora", nombre: "Diadora (Violeta Oscuro & Amarillo)", categoria: "Oscura & Contraste", esOscura: true, primario: "#FAED26", secundario: "#FAED26", acento: "#9B786F", fondo: "#46344E", fondoAlterno: "#5A5560", fondoContraste: "#9D8D8F", muestras: ["#46344E", "#5A5560", "#9D8D8F", "#FAED26"] },
  { id: "reputation-squad", nombre: "Reputation Squad (Carbón & Lima)", categoria: "Oscura & Contraste", esOscura: true, primario: "#86C232", secundario: "#86C232", acento: "#61892F", fondo: "#222629", fondoAlterno: "#474B4F", fondoContraste: "#6B6E70", muestras: ["#222629", "#474B4F", "#6B6E70", "#86C232"] },
  { id: "wrk", nombre: "WRK (Celeste, Coral & Azul Marino)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#24305E", secundario: "#374785", acento: "#F8E9A1", fondo: "#A8D0E6", fondoAlterno: "#F76C6C", fondoContraste: "#24305E", muestras: ["#A8D0E6", "#F76C6C", "#24305E", "#374785"] },
  { id: "serio", nombre: "Serio (Turquesa & Grafito)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#17252A", secundario: "#2B7A78", acento: "#FEFFFF", fondo: "#3AAFA9", fondoAlterno: "#DEF2F1", fondoContraste: "#17252A", muestras: ["#3AAFA9", "#DEF2F1", "#17252A", "#2B7A78"] },
  { id: "type-terms", nombre: "Type Terms (Azul Noche & Celeste)", categoria: "Oscura & Contraste", esOscura: true, primario: "#AAABB8", secundario: "#29648A", acento: "#AAABB8", fondo: "#25274D", fondoAlterno: "#464866", fondoContraste: "#2E9CCA", muestras: ["#25274D", "#464866", "#2E9CCA", "#29648A"] },
  { id: "help-arrived", nombre: "Help Has Arrived (Menta & Tierra)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#112D32", secundario: "#254E58", acento: "#4F4A41", fondo: "#88BDBC", fondoAlterno: "#6E6658", fondoContraste: "#112D32", muestras: ["#88BDBC", "#6E6658", "#112D32", "#254E58"] },
  { id: "haus", nombre: "Haus (Pizarra, Rosa & Verde Bosque)", categoria: "Oscura & Contraste", esOscura: true, primario: "#FFFFFF", secundario: "#DA7B93", acento: "#1C3334", fondo: "#2F4454", fondoAlterno: "#376E6F", fondoContraste: "#2E151B", muestras: ["#2F4454", "#376E6F", "#2E151B", "#DA7B93"] },
  { id: "assiko", nombre: "Assiko (Carbón, Naranja & Amarillo)", categoria: "Oscura & Contraste", esOscura: true, primario: "#FFE400", secundario: "#FF652F", acento: "#FFE400", fondo: "#272727", fondoAlterno: "#747474", fondoContraste: "#14A76C", muestras: ["#272727", "#747474", "#14A76C", "#FF652F"] },
  { id: "culture", nombre: "Culture (Rojo Vino, Hueso & Fucsia)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#5D001E", secundario: "#EE4C7C", acento: "#9A1750", fondo: "#E3E2DF", fondoAlterno: "#E3AFBC", fondoContraste: "#5D001E", muestras: ["#E3E2DF", "#E3AFBC", "#5D001E", "#EE4C7C"] },
  { id: "zumtobel", nombre: "Zumtobel (Gris Rosado & Verde Lima)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#111111", secundario: "#A8435C", acento: "#AFD275", fondo: "#C2CAD0", fondoAlterno: "#C2B9B0", fondoContraste: "#7E685A", muestras: ["#C2CAD0", "#C2B9B0", "#7E685A", "#A8435C"] },
  { id: "fay", nombre: "Fay (Beige, Azul Acero & Gris)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#111111", secundario: "#5D5C61", acento: "#379683", fondo: "#B1A296", fondoAlterno: "#7395AE", fondoContraste: "#557A95", muestras: ["#B1A296", "#7395AE", "#557A95", "#5D5C61"] },
  { id: "editorial-calida", nombre: "Editorial cálida (Marfil, Verde profundo & Ocre)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#24332F", secundario: "#173F3B", acento: "#B99A58", acentoTexto: "#7A5E2C", fondo: "#F7F5EF", fondoAlterno: "#DFE8DF", fondoContraste: "#173F3B", muestras: ["#F7F5EF", "#DFE8DF", "#173F3B", "#B99A58"] },
];

export const ANIMACION_MODULO_DEFAULT: AnimacionModuloConfig = {
  entrada: "subir",
  cascada: "rapido",
  hover: "elevar",
};

// Efectos de nodos válidos para el hero (el módulo de efectos es "use client", así que no se importa aquí).
const EFECTOS_HERO: EfectoFondo[] = ["constelacion", "constelacion-orbita", "constelacion-lluvia", "constelacion-ondas", "constelacion-palabras"];

export const ESTUDIO_VISUAL_DEFAULT: EstudioVisualConfig = {
  paletaId: "futuramo",
  esquinas: "suaves",
  transparencia: "solido",
  efectos: "ninguno",
  animacionHero: "cruz-particulas",
  fondoHeroTipo: "canvas",
  heroEfecto: "constelacion",
  estiloHeroTitular: "rotador-letras",
  estiloMarquee: "marquee-infinito",
  estiloNavbar: "editorial-pill",
  heroPantallaCompleta: false,
  redesModo: "seccion",
  estiloEventos: "agenda-editorial",
  transicionBloques: "editorial-rise",
  intensidadBloques: "moderada",
  modulosPortada: [
    { id: "identidad", nombre: "Identidad & Métricas de Impacto", activo: true, fondo: "base", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "subir", cascada: "rapido", hover: "elevar" } },
    { id: "horarios", nombre: "Servicios y Horarios de Reunión", activo: true, fondo: "alterno", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "alternar", cascada: "onda", hover: "numerada-ictef" } },
    { id: "palabra", nombre: "Mensaje Destacado / Prédica", activo: true, fondo: "base", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "izquierda", cascada: "rapido", hover: "elevar" } },
    { id: "ministerios", nombre: "Ministerios & Comunidad", activo: true, fondo: "alterno", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "subir", cascada: "rapido", hover: "bento-parallax" } },
    { id: "noticias", nombre: "Upcoming Events & Noticias", activo: true, fondo: "base", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "subir", cascada: "rapido", hover: "elevar" } },
    { id: "redes", nombre: "Redes Sociales & Últimas Publicaciones", activo: true, fondo: "alterno", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "subir", cascada: "rapido", hover: "elevar" } },
    { id: "contacto", nombre: "Oración, Intenciones & Ofrendas", activo: true, fondo: "alterno", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "fade", cascada: "pausado", hover: "ninguno" } },
  ],
};

export const CONTENIDO_POR_TRADICION: Record<
  PerfilTradicion,
  Omit<ConfiguracionComunidadData, "tradicion" | "pestanasHabilitadas" | "enVivoActivo" | "urlTransmision" | "direccion" | "datosCuentaOfrenda" | "heroImagen" | "heroOpacidad" | "heroOverlayOpacidad" | "estudioVisual">
> = {
  evangelica: {
    etiquetaSuperior: "Iglesia Cristiana · Una Familia en Cristo",
    nombreComunidad: "Casa de Gracia",
    subnombre: "Comunidad Cristiana",
    heroTitulo: "Un lugar donde encuentras",
    heroHighlight: ["familia", "gracia", "restauración", "esperanza"],
    heroBajada: "Te esperamos cada domingo para adorar juntos, estudiar la Palabra de Dios y caminar en comunidad.",
    ctaPrimario: "Horarios de culto",
    ctaSecundario: "Enviar pedido de oración",
    enVivoTexto: "Culto dominical en vivo · 11:00 hrs",
    marqueeItems: ["Adoración & Palabra", "Grupos en Casas", "Escuela Dominical", "Jóvenes & Adolescentes", "Oración e Intercesión", "Acción Social"],
    scrubCita: "Somos una iglesia centrada en Cristo, comprometida con enseñar las Escrituras con claridad, restaurar familias y servir con amor práctico a nuestra ciudad.",
    metricas: [
      { target: 25, suffix: "+", label: "Grupos en casas", sub: "Comunión semanal en toda la ciudad" },
      { target: 12, suffix: "", label: "Ministerios activos", sub: "Para niños, jóvenes, matrimonios y adultos" },
      { target: 100, suffix: "%", label: "Puertas abiertas", sub: "Un ambiente cálido para tu primera visita" },
    ],
    horarios: [
      { dia: "Domingo", hora: "09:30 hrs", titulo: "Primer Culto & Escuela Dominical", lugar: "Templo Principal", desc: "Alabanza congregacional, enseñanza bíblica expositiva y clases simultáneas para niños." },
      { dia: "Domingo", hora: "11:30 hrs", titulo: "Segundo Culto Familiar", lugar: "Templo Principal", desc: "Reunión general para toda la familia con recepción especial para visitas nuevas." },
      { dia: "Miércoles", hora: "20:00 hrs", titulo: "Noche de Oración y Estudio Bíblico", lugar: "Salón Multiuso / Zoom", desc: "Tiempo de intercesión por las familias, enfermos y profundización en la Palabra." },
      { dia: "Sábado", hora: "18:30 hrs", titulo: "Reunión de Jóvenes", lugar: "Auditorio Juvenil", desc: "Música en vivo, amistad genuina y conversaciones relevantes sobre la fe hoy." },
    ],
    palabraTitulo: "Última Prédica",
    palabraItem: {
      serie: "Fundamentos Inconmovibles",
      titulo: "Caminando en fe cuando no vemos el camino completo",
      predicador: "Pastor Andrés Morales",
      cita: "Hebreos 11:1-6",
      resumen: "Descubre cómo la confianza diaria en las promesas de Dios sostiene nuestro corazón en medio de los cambios y desafíos familiares.",
      imagen: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1200&q=80",
      urlVideo: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    },
    ministerios: [
      { id: 1, titulo: "Grupos en Casas", categoria: "Comunidad", responsable: "Pr. Rodrigo y Camila Díaz", horario: "Jueves 20:00 hrs", resumen: "Reuniones semanales en hogares para compartir la Palabra y orar unos por otros.", detalle: "Nuestros grupos pequeños se reúnen en distintos sectores de la comuna para estudiar la Biblia en un ambiente cercano, compartir un café y acompañarnos en la vida diaria.", imagen: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80" },
      { id: 2, titulo: "Generación Viva", categoria: "Juventud", responsable: "Matías Fuentes", horario: "Sábados 18:30 hrs", resumen: "Un espacio vibrante para estudiantes y jóvenes profesionales que buscan propósito.", detalle: "Noches de adoración, campamentos, discipulado y servicio comunitario diseñados para formar jóvenes apasionados por Jesús.", imagen: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80" },
      { id: 3, titulo: "Kids & Escuela Dominical", categoria: "Niñez", responsable: "Tía Carolina Méndez", horario: "Domingos 09:30 y 11:30 hrs", resumen: "Enseñanza bíblica creativa y segura por edades mientras los padres participan del culto.", detalle: "Contamos con salas acondicionadas por rangos de edad y un equipo capacitado para enseñar valores cristianos con alegría y cuidado.", imagen: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80" },
      { id: 4, titulo: "Matrimonios & Familia", categoria: "Hogar", responsable: "Héctor y Elena Rivas", horario: "Primer viernes de mes", resumen: "Herramientas prácticas y consejería bíblica para fortalecer el matrimonio y la crianza.", detalle: "Encuentros mensuales, cenas de matrimonios y acompañamiento pastoral para construir hogares sanos sobre la Roca.", imagen: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=900&q=80" },
    ],
    noticiasEventos: [
      { id: 201, tipo: "Evento", diaNumero: "24", mesCorto: "Dic", titulo: "Noche de Adoración y Cena Comunitaria", lugarHora: "Templo Principal · 19:30 hrs", resumen: "Celebraremos juntos el nacimiento de Jesús con villancicos, coro y compartir fraterno.", detalle: "Invitamos a toda la congregación y vecinos del sector a una noche especial de alabanza acústica, lectura bíblica y cena comunitaria en el patio central.", imagen: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80", destacado: true },
      { id: 202, tipo: "Noticia", diaNumero: "12", mesCorto: "Ene", titulo: "Inscripciones Abiertas: Campamento Juvenil", lugarHora: "Sector Precordillera · 3 Días", resumen: "Ya están disponibles los cupos y becas para nuestro retiro anual de jóvenes.", detalle: "Un fin de semana completo de naturaleza, talleres bíblicos, fogatas y amistad genuina para jóvenes entre 15 y 28 años.", imagen: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80" },
      { id: 203, tipo: "Actividad", diaNumero: "18", mesCorto: "Ene", titulo: "Operativo Solidario y Entrega de Canastas", lugarHora: "Plaza Central · 10:00 hrs", resumen: "Unidos como iglesia bendecimos a 80 familias de nuestra comuna con alimentos y apoyo.", detalle: "Puedes colaborar trayendo alimentos no perecibles este domingo o inscribiéndote como voluntario en el mesón de recepción.", imagen: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=80" },
    ],
    tiposSolicitud: ["Pedido de Oración", "Primera Visita", "Consejería Pastoral", "Bautismos / Discipulado"],
    ofrendaTitulo: "Diezmos y Ofrendas",
    ofrendaTexto: "Tu generosidad sostiene la obra misionera, la ayuda social a familias vulnerables y el crecimiento de nuestra iglesia local.",
  },
  catolica: {
    etiquetaSuperior: "Parroquia · Comunidad Eucarística y Misionera",
    nombreComunidad: "San José Obrero",
    subnombre: "Comunidad Parroquial",
    heroTitulo: "Una casa abierta donde vives",
    heroHighlight: ["eucaristía", "comunidad", "servicio", "esperanza"],
    heroBajada: "Participa de la Santa Misa, la catequesis familiar y nuestras obras de caridad al servicio de toda la comunidad.",
    ctaPrimario: "Horarios de misa",
    ctaSecundario: "Intenciones y sacramentos",
    enVivoTexto: "Santa Misa dominical en vivo · 12:00 hrs",
    marqueeItems: ["Eucaristía Dominical", "Confesiones & Adoración", "Catequesis Familiar", "Pastoral Juvenil", "Cáritas Parroquial", "Liturgia & Coro"],
    scrubCita: "Somos una comunidad parroquial viva, llamada a anunciar el Evangelio con alegría, celebrar los sacramentos y acompañar especialmente a los más necesitados.",
    metricas: [
      { target: 6, suffix: "", label: "Eucaristías semanales", sub: "Celebradas en templo sede y capillas" },
      { target: 14, suffix: "", label: "Pastorales y movimientos", sub: "Catequesis, liturgia, juventud y acción social" },
      { target: 180, suffix: "+", label: "Familias acompañadas", sub: "A través de Cáritas y ayuda fraterna mensual" },
    ],
    horarios: [
      { dia: "Domingo", hora: "10:00 hrs", titulo: "Santa Misa Comunitaria", lugar: "Templo Parroquial", desc: "Eucaristía dominical con participación del coro parroquial y bendición especial de familias." },
      { dia: "Domingo", hora: "12:00 hrs", titulo: "Misa Mayor y Catequesis", lugar: "Templo Parroquial", desc: "Celebración principal con transmisión en vivo y encuentro de niños de Primera Comunión." },
      { dia: "Jueves", hora: "19:00 hrs", titulo: "Adoración al Santísimo y Confesiones", lugar: "Capilla del Sagrario", desc: "Hora Santa de oración silenciosa, reconciliación sacramental y vísperas comunitarias." },
      { dia: "Sábado", hora: "19:30 hrs", titulo: "Misa Precepto Vespertina", lugar: "Capilla Nuestra Señora de Lourdes", desc: "Eucaristía anticipada del domingo para toda la comunidad del sector norte." },
    ],
    palabraTitulo: "Evangelio y Homilía",
    palabraItem: {
      serie: "Reflexión Dominical",
      titulo: "Ser sal y luz en el corazón de nuestros barrios",
      predicador: "Pbro. Francisco Javier Valdés",
      cita: "Mateo 5:13-16",
      resumen: "El Señor nos invita a vivir una fe concreta, cercana y misericordiosa, transformando nuestra vida cotidiana en testimonio de esperanza.",
      imagen: "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=1200&q=80",
      urlVideo: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    },
    ministerios: [
      { id: 1, titulo: "Catequesis Familiar", categoria: "Formación", responsable: "Equipo de Catequistas", horario: "Sábados 10:30 hrs", resumen: "Preparación para Bautismo, Primera Comunión y Confirmación junto a padres e hijos.", detalle: "Acompañamos a las familias en el camino de iniciación cristiana mediante encuentros semanales dinámicos y vivenciales.", imagen: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80" },
      { id: 2, titulo: "Cáritas y Acción Social", categoria: "Caridad", responsable: "Sra. Marta Contreras", horario: "Martes y Jueves 16:00 hrs", resumen: "Comedor fraterno, entrega de canastas familiares y visita a enfermos y adultos mayores.", detalle: "Organizamos la solidaridad de toda la parroquia para asistir con dignidad y cercanía a las familias más vulnerables del sector.", imagen: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=80" },
      { id: 3, titulo: "Pastoral Juvenil", categoria: "Juventud", responsable: "Sebastián Rojas", horario: "Sábados 17:00 hrs", resumen: "Misiones, retiros espirituales, formación y amistad cristiana para jóvenes.", detalle: "Un espacio de encuentro donde los jóvenes crecen en su fe, participan en misiones de verano y sirven en la liturgia.", imagen: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80" },
      { id: 4, titulo: "Liturgia, Acólitos y Coro", categoria: "Celebración", responsable: "Diácono Luis Alberto Soto", horario: "Ensayos Viernes 19:30 hrs", resumen: "Servicio al altar, proclamación de la Palabra y animación musical de las celebraciones.", detalle: "Preparamos con dedicación cada Eucaristía para que toda la asamblea viva un encuentro profundo con el Señor.", imagen: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80" },
    ],
    noticiasEventos: [
      { id: 201, tipo: "Evento", diaNumero: "24", mesCorto: "Dic", titulo: "Misa de Nochebuena y Bendición del Pesebre", lugarHora: "Templo Parroquial · 21:00 hrs", resumen: "Celebración solemne de la Natividad del Señor junto a las familias y el coro parroquial.", detalle: "Invitamos a traer la imagen del Niño Jesús de sus hogares para ser bendecida durante la Eucaristía de Nochebuena.", imagen: "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=1000&q=80", destacado: true },
      { id: 202, tipo: "Noticia", diaNumero: "10", mesCorto: "Ene", titulo: "Misiones Parroquiales de Verano en Capillas Rurales", lugarHora: "Salida desde Secretaría · 08:30 hrs", resumen: "Jóvenes y familias misioneras visitarán las comunidades más apartadas de la diócesis.", detalle: "Estaremos llevando la Palabra, visita a enfermos y talleres recreativos para niños durante toda la semana.", imagen: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80" },
      { id: 203, tipo: "Actividad", diaNumero: "19", mesCorto: "Ene", titulo: "Colecta Fraterna para el Comedor San José", lugarHora: "Salón Parroquial · Todo el día", resumen: "Aporta con alimentos y útiles de aseo para sostener nuestros almuerzos solidarios.", detalle: "Gracias a la generosidad de toda la comunidad entregamos más de 120 almuerzos semanales a adultos mayores.", imagen: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=80" },
    ],
    tiposSolicitud: ["Intención de Santa Misa", "Oración por Enfermos", "Bautismo / Matrimonio / Catequesis", "Secretaría Parroquial"],
    ofrendaTitulo: "Contribución a la Parroquia (1%)",
    ofrendaTexto: "Con tu aporte fraterno sostenemos la evangelización, el mantenimiento del templo y las obras de caridad parroquial.",
  },
};

const CLIENT_NAMESPACE = (process.env.NEXT_PUBLIC_CLIENT_ID || "default")
  .toLowerCase()
  .replace(/[^a-z0-9_-]/g, "_");

export const STORAGE_KEY_CMS = `cms_comunidad_${CLIENT_NAMESPACE}_v1`;
export const STORAGE_KEY_SOLICITUDES = `cms_solicitudes_${CLIENT_NAMESPACE}_v1`;

export function obtenerPlantillaBase(tradicion: PerfilTradicion): ConfiguracionComunidadData {
  const base = CONTENIDO_POR_TRADICION[tradicion];
  return {
    tradicion,
    pestanasHabilitadas: ["identidad", "horarios", "palabra", "ministerios", "redes", "noticias", "ofrendas", "bandeja"],
    ...base,
    redes: normalizarRedes(null),
    heroImagen: "",
    heroOpacidad: 55,
    heroOverlayOpacidad: 75,
    enVivoActivo: true,
    urlTransmision: "https://youtube.com",
    direccion: "Av. Principal 1450 · Entrada Liberada",
    datosCuentaOfrenda: "Banco Estado · Cuenta Corriente 123-45678-90 · RUT 65.123.456-7 · contacto@comunidad.cl",
    estudioVisual: ESTUDIO_VISUAL_DEFAULT,
  };
}

export function hidratarConfiguracion(raw: string | null): ConfiguracionComunidadData {
  const fallback = obtenerPlantillaBase("evangelica");
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<ConfiguracionComunidadData>;
    const tradicion: PerfilTradicion = parsed.tradicion === "catolica" ? "catolica" : "evangelica";
    const base = obtenerPlantillaBase(tradicion);
    const modulosGuardados = parsed.estudioVisual?.modulosPortada?.length
      ? parsed.estudioVisual.modulosPortada.map((m) => ({
          ...m,
          fondo: m.fondo || "heredar",
          transicionBloque: m.transicionBloque || "heredar-global",
          intensidadBloque: m.intensidadBloque || "heredar-global",
          animacion: { ...ANIMACION_MODULO_DEFAULT, ...(m.animacion || {}) },
        }))
      : ESTUDIO_VISUAL_DEFAULT.modulosPortada;
    const ev: Partial<EstudioVisualConfig> = parsed.estudioVisual || {};
    // Configuraciones guardadas antes de existir la sección "redes": se agrega antes de "contacto".
    const modulosConRedes = modulosGuardados.some((m) => m.id === "redes")
      ? modulosGuardados
      : (() => {
          const redes = ESTUDIO_VISUAL_DEFAULT.modulosPortada.find((m) => m.id === "redes")!;
          const pos = modulosGuardados.findIndex((m) => m.id === "contacto");
          const copia = [...modulosGuardados];
          copia.splice(pos < 0 ? copia.length : pos, 0, redes);
          return copia;
        })();
    return {
      ...base,
      ...parsed,
      // Formato anterior: las redes estaban dentro de estudioVisual.
      redes: normalizarRedes(parsed.redes ?? parsed.estudioVisual?.redesSociales),
      tradicion,
      pestanasHabilitadas: parsed.pestanasHabilitadas?.length ? parsed.pestanasHabilitadas : base.pestanasHabilitadas,
      noticiasEventos: parsed.noticiasEventos || base.noticiasEventos,
      estudioVisual: {
        ...ESTUDIO_VISUAL_DEFAULT,
        ...ev,
        fondoHeroTipo: ev.fondoHeroTipo === "efecto-tecnologico" || ev.fondoHeroTipo === "capas-profundidad" ? ev.fondoHeroTipo : "canvas",
        heroCapas: Array.isArray(ev.heroCapas) ? ev.heroCapas.slice(0, 8) : [],
        diagramacion: ev.diagramacion === "editorial" ? "editorial" : "clasica",
        heroCapasEfecto: EFECTOS_CAPAS_HERO.some((e) => e.id === ev.heroCapasEfecto) ? ev.heroCapasEfecto : "profundidad",
        heroEfecto: EFECTOS_HERO.includes(ev.heroEfecto as EfectoFondo) ? (ev.heroEfecto as EfectoFondo) : "constelacion",
        intensidadBloques: ev.intensidadBloques || "moderada",
        heroPantallaCompleta: Boolean(ev.heroPantallaCompleta),
        redesModo: ev.redesModo === "pie" || ev.redesSociales?.modo === "pie" ? "pie" : "seccion",
        modulosPortada: modulosConRedes,
      },
    };
  } catch {
    return fallback;
  }
}

export function obtenerPaletaActiva(paletaId: string): PaletaConfig {
  return PALETAS_PANTONE.find((p) => p.id === paletaId) || PALETAS_PANTONE[0];
}

export function estiloMedioHero(c: Partial<ConfiguracionComunidadData>) {
  const filtros: string[] = [];
  if (c.heroFiltro === "grises") filtros.push("grayscale(1)");
  if (c.heroFiltro === "sepia") filtros.push("sepia(0.85)");
  if (c.heroFiltro === "desenfoque") filtros.push("blur(4px)");
  filtros.push(`brightness(${c.heroBrillo ?? 100}%)`);
  return {
    objectPosition: `${c.heroPosX ?? 50}% ${c.heroPosY ?? 50}%`,
    transform: `scale(${(c.heroZoom ?? 100) / 100})`,
    transformOrigin: `${c.heroPosX ?? 50}% ${c.heroPosY ?? 50}%`,
    filter: filtros.join(" "),
  } as const;
}