import { TipoAnimacionHero } from "@/components/HeroCanvasAnimation";
import type { ConfigTextoVivo } from "@/components/fondo-texto-vivo/FondoTextoVivo";
import type { ModoFondoSeccion } from "@/components/SectionTransitionWrapper";
import type { ConfigEfecto, EfectoFondo } from "@/components/fondos-tech/FondoEfectos";

export type PerfilTradicion = "evangelica" | "catolica";
export type SeccionAdmin = "identidad" | "horarios" | "palabra" | "ministerios" | "noticias" | "ofrendas" | "bandeja";
export type EstiloEsquinas = "cuadradas" | "suaves" | "redondeadas" | "squircle";
export type NivelTransparencia = "solido" | "cristal" | "sutil";
export type TipoEfectos = "destellos" | "glow" | "neon" | "aurora" | "cristal-prisma" | "ninguno";
export type EstiloMarquee = "estatico" | "marquee-infinito";
export type EstiloHeroTitular = "fijo" | "rotador-letras";
export type ModuloPortadaId = "identidad" | "horarios" | "palabra" | "ministerios" | "noticias" | "contacto";
export type TipoFondoHero = "canvas" | "texto-vivo" | "imagen-texto-vivo";
export type EstiloNavbarTipo =
  | "editorial-pill"
  | "transparent-morph"
  | "underline-center"
  | "floating-island";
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
  // Título visible de la sección; si está vacío se usa el título por defecto.
  titulo?: string;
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
  textoFondoVivo?: string;
  configFondoVivo?: Partial<ConfigTextoVivo>;
  mostrarPanelFondoVivo?: boolean;
  estiloHeroTitular?: EstiloHeroTitular;
  estiloMarquee?: EstiloMarquee;
  estiloNavbar?: EstiloNavbarTipo;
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
  ofrendaTexto: string;
  datosCuentaOfrenda: string;
  estudioVisual: EstudioVisualConfig;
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
  muestras: [string, string, string, string];
}

export const PALETAS_PANTONE: PaletaConfig[] = [
  { id: "autumn-luxe", nombre: "Autumn Luxe (Gris, Dorado & Negro)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#151515", secundario: "#8A6A23", acento: "#76591C", fondo: "#F7F6F3", fondoAlterno: "#FFFFFF", fondoContraste: "#151515", muestras: ["#151515", "#8A6A23", "#F7F6F3", "#FFFFFF"] },
  { id: "jade-pebble-morning", nombre: "Jade Pebble Morning (Verdes Jade)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#1F3D36", secundario: "#3F7F6E", acento: "#2E6A5A", fondo: "#F1F6F3", fondoAlterno: "#FFFFFF", fondoContraste: "#1F3D36", muestras: ["#1F3D36", "#3F7F6E", "#F1F6F3", "#FFFFFF"] },
  { id: "woodland", nombre: "Woodland (Café & Chartreuse)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#2F2A22", secundario: "#6E7A12", acento: "#5A6410", fondo: "#F4F1E8", fondoAlterno: "#FFFFFF", fondoContraste: "#2F2A22", muestras: ["#2F2A22", "#6E7A12", "#F4F1E8", "#FFFFFF"] },
  { id: "graphite", nombre: "Graphite (Gris Frío, Verde & Rosa)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#2F3A46", secundario: "#4F7A6E", acento: "#4F6D8A", fondo: "#F1F3F4", fondoAlterno: "#FFFFFF", fondoContraste: "#2F3A46", muestras: ["#2F3A46", "#4F7A6E", "#F1F3F4", "#FFFFFF"] },
  { id: "sorbet", nombre: "Sorbet (Beige & Verde Suave)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#4A4038", secundario: "#6B7A4C", acento: "#7A6A4F", fondo: "#F6F1EA", fondoAlterno: "#FFFFFF", fondoContraste: "#4A4038", muestras: ["#4A4038", "#6B7A4C", "#F6F1EA", "#FFFFFF"] },
  { id: "rose-quartz-evening", nombre: "Rose Quartz Evening (Granate & Rosa)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#4A1620", secundario: "#8B2332", acento: "#A33A4A", fondo: "#FBF0F1", fondoAlterno: "#FFFFFF", fondoContraste: "#4A1620", muestras: ["#4A1620", "#8B2332", "#FBF0F1", "#FFFFFF"] },
  { id: "lapis-velvet-evening", nombre: "Lapis Velvet Evening (Azul Profundo & Ciruela)", categoria: "Oscura & Contraste", esOscura: true, primario: "#EDE6DA", secundario: "#A9B4E8", acento: "#C7A6D9", fondo: "#121A3A", fondoAlterno: "#1A2350", fondoContraste: "#0B1028", muestras: ["#EDE6DA", "#A9B4E8", "#121A3A", "#1A2350"] },
  { id: "emerald-lavender-lake", nombre: "Emerald Lavender Lake (Esmeralda & Lila)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#23403A", secundario: "#3E7D68", acento: "#6F5A9E", fondo: "#F2F6F4", fondoAlterno: "#F4F0FA", fondoContraste: "#23403A", muestras: ["#23403A", "#3E7D68", "#F2F6F4", "#F4F0FA"] },
  { id: "sage-peridot-morning", nombre: "Sage Peridot Morning (Salvia & Peridoto)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#2B3A2A", secundario: "#5C7F3B", acento: "#4A6B2E", fondo: "#F3F6EC", fondoAlterno: "#FFFFFF", fondoContraste: "#2B3A2A", muestras: ["#2B3A2A", "#5C7F3B", "#F3F6EC", "#FFFFFF"] },
  { id: "amethyst-dawn-haze", nombre: "Amethyst Dawn Haze (Amatista & Amarillo)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#3A2A52", secundario: "#6E4FA0", acento: "#8A6700", fondo: "#F5F1FA", fondoAlterno: "#FFFFFF", fondoContraste: "#3A2A52", muestras: ["#3A2A52", "#6E4FA0", "#F5F1FA", "#FFFFFF"] },
  { id: "frosted-aura", nombre: "Frosted Aura (Grises Escarchados)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#26323F", secundario: "#4A6178", acento: "#5B6B7A", fondo: "#F3F5F7", fondoAlterno: "#FFFFFF", fondoContraste: "#26323F", muestras: ["#26323F", "#4A6178", "#F3F5F7", "#FFFFFF"] },
  { id: "neptune", nombre: "Neptune (Azules Océano)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#12384A", secundario: "#1B7487", acento: "#2A6F97", fondo: "#EFF7F9", fondoAlterno: "#FFFFFF", fondoContraste: "#12384A", muestras: ["#12384A", "#1B7487", "#EFF7F9", "#FFFFFF"] },
  { id: "jelly-shoes", nombre: "Jelly Shoes (Rosas & Moras)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#4A2B55", secundario: "#A34B94", acento: "#7B4FA8", fondo: "#FCF3F8", fondoAlterno: "#F5EFFB", fondoContraste: "#4A2B55", muestras: ["#4A2B55", "#A34B94", "#FCF3F8", "#F5EFFB"] },
  { id: "opaline", nombre: "Opaline (Grises con Cinabrio)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#2A2A2D", secundario: "#C8462B", acento: "#B03A22", fondo: "#F5F5F4", fondoAlterno: "#FFFFFF", fondoContraste: "#2A2A2D", muestras: ["#2A2A2D", "#C8462B", "#F5F5F4", "#FFFFFF"] },
  { id: "lemon-granite-morning", nombre: "Lemon Granite Morning (Granito & Limón)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#2E343B", secundario: "#9A7B00", acento: "#6F5800", fondo: "#F4F5F5", fondoAlterno: "#FFFFFF", fondoContraste: "#2E343B", muestras: ["#2E343B", "#9A7B00", "#F4F5F5", "#FFFFFF"] },
  { id: "arctic-reflection", nombre: "Arctic Reflection (Azul Ártico)", categoria: "Editorial & Iglesia", esOscura: false, primario: "#1E3A4C", secundario: "#46758C", acento: "#3B6A82", fondo: "#EEF4F7", fondoAlterno: "#FFFFFF", fondoContraste: "#1E3A4C", muestras: ["#1E3A4C", "#46758C", "#EEF4F7", "#FFFFFF"] },
];

export const ANIMACION_MODULO_DEFAULT: AnimacionModuloConfig = {
  entrada: "subir",
  cascada: "rapido",
  hover: "elevar",
};

export const ESTUDIO_VISUAL_DEFAULT: EstudioVisualConfig = {
  paletaId: "autumn-luxe",
  esquinas: "suaves",
  transparencia: "solido",
  efectos: "ninguno",
  animacionHero: "cruz-particulas",
  fondoHeroTipo: "canvas",
  textoFondoVivo:
    "En el principio era el Verbo, y el Verbo era con Dios, y el Verbo era Dios. Este era en el principio con Dios. Todas las cosas por él fueron hechas, y sin él nada de lo que es hecho, fué hecho. En él estaba la vida, y la vida era la luz de los hombres. Y la luz en las tinieblas resplandece; mas las tinieblas no la comprendieron.",
  configFondoVivo: {
    radio: 0.28,
    intensidad: 0.05,
    suavidad: 0.84,
    liberacion: 0.025,
    palabrasPorGrupo: 4,
    giro: 1,
    movimiento: 30,
    dispersion: 0.32,
    variacionTamano: 1,
    desenfoque: 0,
    mostrarAnillo: true,
  },
  mostrarPanelFondoVivo: true,
  estiloHeroTitular: "rotador-letras",
  estiloMarquee: "marquee-infinito",
  estiloNavbar: "editorial-pill",
  estiloEventos: "agenda-editorial",
  transicionBloques: "editorial-rise",
  intensidadBloques: "moderada",
  modulosPortada: [
    { id: "identidad", nombre: "Identidad & Métricas de Impacto", activo: true, fondo: "base", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "subir", cascada: "rapido", hover: "elevar" } },
    { id: "horarios", nombre: "Servicios y Horarios de Reunión", activo: true, fondo: "alterno", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "alternar", cascada: "onda", hover: "numerada-ictef" } },
    { id: "palabra", nombre: "Mensaje Destacado / Prédica", activo: true, fondo: "base", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "izquierda", cascada: "rapido", hover: "elevar" } },
    { id: "ministerios", nombre: "Ministerios & Comunidad", activo: true, fondo: "alterno", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "subir", cascada: "rapido", hover: "bento-parallax" } },
    { id: "noticias", nombre: "Upcoming Events & Noticias", activo: true, fondo: "base", transicionBloque: "heredar-global", intensidadBloque: "heredar-global", animacion: { entrada: "subir", cascada: "rapido", hover: "elevar" } },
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
    pestanasHabilitadas: ["identidad", "horarios", "palabra", "ministerios", "noticias", "ofrendas", "bandeja"],
    ...base,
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
    return {
      ...base,
      ...parsed,
      tradicion,
      pestanasHabilitadas: parsed.pestanasHabilitadas?.length ? parsed.pestanasHabilitadas : base.pestanasHabilitadas,
      noticiasEventos: parsed.noticiasEventos || base.noticiasEventos,
      estudioVisual: {
        ...ESTUDIO_VISUAL_DEFAULT,
        ...ev,
        fondoHeroTipo:
          ev.fondoHeroTipo === "texto-vivo" || ev.fondoHeroTipo === "imagen-texto-vivo"
            ? ev.fondoHeroTipo
            : "canvas",
        textoFondoVivo:
          typeof ev.textoFondoVivo === "string"
            ? ev.textoFondoVivo
            : ESTUDIO_VISUAL_DEFAULT.textoFondoVivo,
        configFondoVivo: {
          ...ESTUDIO_VISUAL_DEFAULT.configFondoVivo,
          ...(ev.configFondoVivo || {}),
        },
        mostrarPanelFondoVivo:
          typeof ev.mostrarPanelFondoVivo === "boolean"
            ? ev.mostrarPanelFondoVivo
            : true,
        intensidadBloques: ev.intensidadBloques || "moderada",
        modulosPortada: modulosGuardados,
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