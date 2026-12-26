# Sistema de diseño — Comunidad web (iglesias evangélicas y católicas)

Este documento define cómo se ve y se comporta el sitio, y qué puede cambiar el super admin desde el **Estudio visual**. La fuente de verdad técnica es `src/data/comunidadData.ts` (tipos `EstudioVisualConfig`, `PaletaConfig`) y el código de `src/app`.

## 1. Principios

1. **Cada comunidad se ve propia.** El diseño base es sobrio; la identidad sale de la paleta, la tipografía y el logo de la iglesia.
2. **Legible antes que bonito.** Todo texto cumple contraste WCAG AA (4,5:1 en texto normal, 3:1 en texto grande).
3. **Movimiento con propósito.** Las animaciones acompañan, no distraen, y se desactivan con "reducir movimiento".
4. **Configurable, pero sin romper.** Cualquier combinación que el admin elija debe seguir siendo legible y navegable.

## 2. Color

Los colores vienen de una **paleta** (`PaletaConfig`) con estos roles:

| Rol | Campo | Uso |
|---|---|---|
| Primario | `primario` | Títulos destacados, enlaces, íconos principales |
| Secundario | `secundario` | Botones de acción principal |
| Acento | `acento` | Detalles y pequeños realces |
| Fondo | `fondo` | Fondo general de la página |
| Fondo alterno | `fondoAlterno` | Secciones alternadas, tarjetas |
| Fondo de contraste | `fondoContraste` | Bloques destacados (p. ej. llamada a la acción) |

- Hay **28 paletas** en `PALETAS_PANTONE`, en dos categorías: *Editorial & Iglesia* y *Oscura & Contraste*.
- Cada paleta indica `esOscura`. Si es oscura, el texto sobre fondo usa tonos claros; el código ya lo resuelve en los botones (`#090D16` sobre secundario claro, `#FFFFFF` sobre oscuro).
- **Regla de validación:** antes de guardar una paleta personalizada, el admin debe mostrar si el texto sobre cada fondo cumple 4,5:1. Si no cumple, avisar y ofrecer un tono cercano que sí cumpla.
- Nunca usar color como único indicador de estado (por ejemplo, un error en rojo debe llevar también texto o ícono).

## 3. Tipografía

- **Familias base:** Jost (cuerpo y navegación, fallback `system-ui`) y Cormorant Garamond (títulos editoriales en la hoja de estilos base).
- **Fuentes del estudio:** el admin elige entre fuentes del sistema, fuentes incluidas en `public/fonts` (Alteix Sans Demo) y fuentes propias por URL (`fuenteLocalDisplayUrl`, `fuenteLocalBodyUrl`).
- **Escala:** tamaño base 16 px en cuerpo; titulares de 36 px a 72 px en escritorio, reducidos en móvil. Interlineado 1,5 para cuerpo, 1,06 a 1,2 para titulares.
- **Longitud de línea:** máximo ~70 caracteres en bloques de texto.
- **Carga de fuentes:** hoy `Portada.tsx` carga Google Fonts según el juego de fuentes elegido (`fuentesHref`). Pendiente recomendado: alojar las fuentes en el propio sitio para mejorar velocidad y privacidad.

## 4. Forma, superficie y profundidad

Opciones del estudio que afectan a todo el sitio:

- **Esquinas** (`esquinas`): `cuadradas`, `suaves`, `redondeadas`, `squircle`.
- **Transparencia** (`transparencia`): `solido`, `cristal`, `sutil`.
- **Superficie** (`superficie`): `normal`, `vidrio`, `neumorfismo`.
- **Efectos de fondo** (`efectos`): `destellos`, `glow`, `neon`, `aurora`, `cristal-prisma`, `ninguno`.

Regla: los efectos decorativos (`glow`, `neon`, `aurora`) nunca reducen el contraste del texto. Si el texto queda sobre un efecto, el fondo debajo debe mantenerse sólido.

## 5. Espaciado y rejilla

- Escala de 4 px: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Separación entre secciones: 96 px en escritorio, 64 px en móvil.
- Ancho máximo de contenido: 1280 px.
- Mínimo 8 px entre elementos interactivos.
- Áreas táctiles de 44 × 44 px como mínimo.

## 6. Navegación

Estilos de la barra superior (`estiloNavbar`):

- `editorial-pill`: cápsula centrada, por defecto.
- `transparent-morph`: transparente sobre la portada, se vuelve sólida al hacer scroll.
- `underline-center`: enlaces con subrayado centrado.
- `floating-island`: barra flotante.

Reglas comunes:
- La barra se mantiene visible y con foco visible al navegar con teclado.
- Enlaces de ancla (`#horarios`, `#contacto`) compensan la altura de la barra (`scroll-margin-top`).
- En móvil, el menú se abre con un botón con etiqueta accesible.

## 7. Secciones y módulos de la portada

Módulos configurables (`modulosPortada`, en orden): **identidad, horarios, palabra, ministerios, noticias, contacto**. Cada uno puede activarse o desactivarse y reordenarse.

Opciones por sección:
- **Eventos** (`estiloEventos`): `agenda-editorial`, `destacado-mas-lista`, `tarjetas-grid`.
- **Fondo de sección** (`FondoSeccionTipo`): `heredar`, `base`, `alterno`, `contraste-primario`, `cristal-tintado`, `degradado-suave`.
- **Transición entre bloques** (`transicionBloques`): `editorial-rise`, `curtain-wipe`, `depth-zoom`, `slide-alternating`, `sticky-stack`, `ninguna`.
- **Intensidad** (`intensidadBloques`): `sutil`, `moderada`, `intensa`, `dramatica`.
- **Entrada de tarjetas** (`TipoEntradaTarjeta`): subir, fade, izquierda, derecha, alternar, zoom, flip, elástico, despliegue 3D, ninguna.
- **Hero:** altura (`heroAlto`), imagen o video, opacidad, filtro (`ninguno`, `color`, `grises`, `sepia`, `desenfoque`), posición y zoom, y fondo de texto vivo (`canvas`, `texto-vivo`, `imagen-texto-vivo`).
- **Titular del hero:** `fijo` o `rotador-letras`.
- **Marquee:** `estatico` o `marquee-infinito`.

## 8. Movimiento

- Duración estándar: 150 a 300 ms para microinteracciones, 400 a 700 ms para transiciones de bloque.
- Usar solo `transform` y `opacity` para animar (evita saltos de diseño).
- **Scroll suave:** Lenis se activa por defecto y se desactiva si el visitante tiene "reducir movimiento" (`src/components/SmoothScroll.tsx`). *Estado: en la rama `lenis-scroll`, pendiente de merge a `main`.*
- **Reducir movimiento:** con esa preferencia activa, las animaciones se reducen a un cambio instantáneo o fundido (ya aplicado en `globals.css`).
- Ninguna animación debe parpadear más de tres veces por segundo.

## 9. Accesibilidad (obligatoria)

- Contraste AA en todo texto y controles (ver §2).
- Foco visible en todos los elementos interactivos (`:focus-visible`, 2 px de contorno).
- Todas las imágenes con texto alternativo; las decorativas con `alt=""`.
- Íconos sin texto llevan etiqueta accesible (`aria-label`).
- Formularios: etiquetas visibles, errores junto al campo y en texto, no solo en color.
- Navegación completa por teclado y enlace para saltar al contenido.

## 10. Íconos e imágenes

- Íconos vectoriales (Lucide, ya instalado). **Nunca emojis como íconos estructurales.**
- Tamaño de íconos: 16, 20 o 24 px, con grosor de trazo uniforme.
- Imágenes con dimensiones reservadas para evitar saltos de diseño.
- Carga diferida (`loading="lazy"`) en todo lo que está fuera de la primera pantalla; la imagen del hero tiene prioridad alta.

## 11. Modo oscuro

- Las paletas oscuras se marcan con `esOscura: true`.
- No se usa negro puro (#000) como fondo; usar tonos grafito.
- Las sombras se reemplazan por bordes sutiles o cambios de fondo.

## 12. Responsive

Puntos de quiebre: 375 px (móvil), 768 px (tablet), 1024 px (escritorio pequeño), 1440 px (escritorio).
- Sin scroll horizontal en ningún ancho.
- El zoom del navegador nunca se bloquea.
- En móvil, tipografía y espacios se reducen proporcionalmente; las tarjetas pasan a una columna.

## 13. Lista de verificación antes de publicar

- [ ] Todo texto cumple contraste AA con la paleta elegida.
- [ ] Navegación completa con teclado, con foco visible.
- [ ] Probado en 375, 768, 1024 y 1440 px.
- [ ] "Reducir movimiento" desactiva Lenis y las animaciones.
- [ ] Sin emojis como íconos.
- [ ] Las fuentes elegidas cargan correctamente (Google Fonts o las propias).
- [ ] Las imágenes tienen texto alternativo y dimensiones reservadas.
- [ ] `npm run build` pasa sin errores.
