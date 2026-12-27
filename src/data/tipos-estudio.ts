import type { ConfiguracionComunidadData } from "@/data/comunidadData";

// Configuración extendida del sitio: lo que guarda el panel de administración y lee la portada.
export type ExtConfig = ConfiguracionComunidadData & {
  logoUrl?: string;
  faviconUrl?: string;
  heroTextoColor?: string;
  heroAlturaVh?: number;
  heroPosicionH?: "izquierda" | "centro" | "derecha";
  heroPosicionV?: "arriba" | "centro" | "abajo";
  ofrendaUrlExterna?: string;
  ofrendaBotonTexto?: string;
  heroImagenes?: string[];
  heroCarrusel?: boolean;
  heroCarruselSegundos?: number;
  mapaLat?: number;
  mapaLng?: number;
  mapaFotoUrl?: string;
};
