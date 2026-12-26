# Fondo de texto vivo: instalación

1. Copia estos archivos a una carpeta de tu proyecto, por ejemplo `components/fondo-texto-vivo/`:
   - FondoTextoVivo.tsx
   - FondoTextoVivo.module.css
   - FondoSeccion.tsx
   - FondoSeccion.module.css

2. En tu CSS global define los colores:

   :root { --fondo-bg: #f0ede6; --fondo-tinta: #1d1c1a; }

3. Usa el componente en una página:

   <FondoSeccion tipo="texto-vivo" editable storageKey="portada-texto-vivo">
     ...tu título y botones...
   </FondoSeccion>

   Cambia `tipo` por "imagen" o "video" para usar foto o video en esa sección.

4. Abre "Efectos del texto" (arriba a la derecha), ajusta, pulsa "Copiar configuración",
   pega los valores en las propiedades `texto` y `config`, y quita `editable`.

Notas:
- Si el alias "@/" no existe en tu proyecto, ajusta la ruta del import.
- Si tu proyecto es JavaScript, renombra a .jsx y borra los tipos.
- No dejes `editable` activo en el sitio público.
