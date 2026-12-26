# Cambios para comunidad-web

Reemplaza o agrega estos archivos respetando las rutas:

  app/page.tsx                                              (reemplaza)
  app/globals.css                                           (reemplaza)
  components/fondo-texto-vivo/FondoTextoVivo.tsx            (nuevo o reemplaza)
  components/fondo-texto-vivo/FondoTextoVivo.module.css     (nuevo o reemplaza)

app/layout.tsx y package.json no necesitan cambios.

## Qué cambió
- page.tsx: la portada parte en "texto vivo" (antes partía en "canvas" si no había nada guardado),
  y el fondo recibe `relleno` para ocupar todo el hero.
- globals.css: se agregan valores de respaldo de --fondo-bg y --fondo-tinta al final.
- FondoTextoVivo: cursor detectado en toda la ventana, panel abajo a la derecha por encima del
  contenido, y guardado con espera de 600 ms.

## Para ver el cambio
1. Detén el servidor, borra la carpeta .next y ejecuta `npm run dev`.
2. En el navegador: Ctrl+Shift+R (recarga sin caché).
3. Si la portada sigue igual, hay una configuración guardada que manda sobre el valor por defecto:
   abre las herramientas del navegador (F12) > Aplicación > Almacenamiento local, borra la clave
   del sitio (STORAGE_KEY_CMS) y recarga. O pulsa "Solo texto vivo" entre los botones del hero.
4. Abajo a la derecha aparece "Efectos del texto".
Prueba de despliegue automático
