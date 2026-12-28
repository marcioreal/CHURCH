// Juegos de tipografía del Estudio visual. Fuente única para la portada y el panel de administración.
// Las fuentes se cargan desde public/fonts/google/fonts.css (ver también FuentesLocales en Portada.tsx).

export type JuegoTipografia = {
  id: string;
  nombre: string;
  display: string;
  body: string;
  button: string;
};

export const JUEGOS_TIPOGRAFIA: JuegoTipografia[] = [
  { id: "editorial-clasica", nombre: "Editorial Clásica", display: '"Cormorant Garamond", Georgia, serif', body: '"Source Serif 4", Georgia, serif', button: '"Source Serif 4", Georgia, serif' },
  { id: "swiss-grid", nombre: "Swiss Grid", display: '"Inter", system-ui, sans-serif', body: '"Inter", system-ui, sans-serif', button: '"Inter", system-ui, sans-serif' },
  { id: "alta-costura", nombre: "Alta Costura", display: '"Playfair Display", Georgia, serif', body: '"Lato", system-ui, sans-serif', button: '"Lato", system-ui, sans-serif' },
  { id: "tradicion-impresa", nombre: "Tradición Impresa", display: '"Libre Baskerville", Georgia, serif', body: '"Lora", Georgia, serif', button: '"Source Sans 3", system-ui, sans-serif' },
  { id: "humanista-calida", nombre: "Humanista Cálida", display: '"Merriweather", Georgia, serif', body: '"Open Sans", system-ui, sans-serif', button: '"Open Sans", system-ui, sans-serif' },
  { id: "arquitectura-geo", nombre: "Arquitectura Geo", display: '"Montserrat", system-ui, sans-serif', body: '"Roboto", system-ui, sans-serif', button: '"Montserrat", system-ui, sans-serif' },
  { id: "monumental-lapidaria", nombre: "Monumental Lapidaria", display: '"Cinzel", Georgia, serif', body: '"EB Garamond", Georgia, serif', button: '"Cinzel", Georgia, serif' },
  { id: "periodismo-digital", nombre: "Periodismo Digital", display: '"Oswald", system-ui, sans-serif', body: '"PT Serif", Georgia, serif', button: '"Oswald", system-ui, sans-serif' },
  { id: "literaria-contemporanea", nombre: "Literaria Contemporánea", display: '"Fraunces", Georgia, serif', body: '"Work Sans", system-ui, sans-serif', button: '"Work Sans", system-ui, sans-serif' },
  { id: "tecnica-editorial", nombre: "Técnica Editorial", display: '"IBM Plex Serif", Georgia, serif', body: '"IBM Plex Sans", system-ui, sans-serif', button: '"IBM Plex Mono", monospace' },
  { id: "elegancia-cercana", nombre: "Elegancia cercana", display: '"EB Garamond", Georgia, serif', body: '"Inter", system-ui, sans-serif', button: '"Inter", system-ui, sans-serif' },
  { id: "alteix-local", nombre: "Alteix Sans (/public/fonts)", display: '"Alteix Sans Demo", system-ui, sans-serif', body: '"Inter", system-ui, sans-serif', button: '"Alteix Sans Demo", system-ui, sans-serif' },
  { id: "local-public-fonts", nombre: "Fuente Local Personalizada", display: '"FuenteLocalDisplay", Georgia, serif', body: '"FuenteLocalBody", Georgia, serif', button: '"FuenteLocalDisplay", Georgia, serif' },
];

/** Acceso por id, con el juego editorial clásico como respaldo. */
export const JUEGOS_PORTADA: Record<string, JuegoTipografia> = Object.fromEntries(JUEGOS_TIPOGRAFIA.map((j) => [j.id, j]));

export const OPCIONES_FUENTE_ROL = [
  { label: "Heredar del juego elegido", value: "" },
  { label: "Alteix Sans Demo (local)", value: '"Alteix Sans Demo", system-ui, sans-serif' },
  { label: "Cormorant Garamond", value: '"Cormorant Garamond", Georgia, serif' },
  { label: "Playfair Display", value: '"Playfair Display", Georgia, serif' },
  { label: "Libre Baskerville", value: '"Libre Baskerville", Georgia, serif' },
  { label: "Fraunces", value: '"Fraunces", Georgia, serif' },
  { label: "Source Serif 4", value: '"Source Serif 4", Georgia, serif' },
  { label: "Lora", value: '"Lora", Georgia, serif' },
  { label: "Inter", value: '"Inter", system-ui, sans-serif' },
  { label: "Plus Jakarta Sans", value: '"Plus Jakarta Sans", system-ui, sans-serif' },
  { label: "IBM Plex Sans", value: '"IBM Plex Sans", system-ui, sans-serif' },
  { label: "IBM Plex Mono", value: '"IBM Plex Mono", monospace' },
];
