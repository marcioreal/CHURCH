"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const CLAVE_SESION = "carga-cruz-vista";
const DURACION_MINIMA_MS = 1300;

/** Cruz latina que se dibuja al cargar la portada. Se muestra una vez por sesión. */
export default function CargaCruz({ colorFondo, colorTrazo }: { colorFondo: string; colorTrazo: string }) {
  const [visible, setVisible] = useState(true);
  const [saliendo, setSaliendo] = useState(false);
  const reducirMovimiento = useReducedMotion();

  useEffect(() => {
    let yaVista = false;
    try {
      yaVista = sessionStorage.getItem(CLAVE_SESION) === "1";
      sessionStorage.setItem(CLAVE_SESION, "1");
    } catch {
      // Sin sessionStorage (modo privado estricto) se muestra siempre.
    }
    if (yaVista) {
      setVisible(false);
      return;
    }
    const inicio = performance.now();
    const cerrar = () => {
      const resto = Math.max(0, DURACION_MINIMA_MS - (performance.now() - inicio));
      window.setTimeout(() => setSaliendo(true), resto);
    };
    if (document.readyState === "complete") cerrar();
    else window.addEventListener("load", cerrar, { once: true });
  }, []);

  if (!visible) return null;

  // Este script corre antes del primer pintado: si la sesión ya vio la portada, oculta el cargador sin parpadeo.
  const scriptAntesDePintar = `try{if(sessionStorage.getItem("${CLAVE_SESION}")==="1")document.documentElement.setAttribute("data-carga-vista","1")}catch(e){}`;

  const t = (s: number) => (reducirMovimiento ? { duration: 0 } : { duration: s, ease: [0.22, 1, 0.36, 1] as const });

  return (
    <>
    <style>{`html[data-carga-vista] #carga-cruz{display:none}`}</style>
    <script dangerouslySetInnerHTML={{ __html: scriptAntesDePintar }} />
    <AnimatePresence onExitComplete={() => setVisible(false)}>
      {!saliendo && (
        <motion.div
          key="carga-cruz"
          id="carga-cruz"
          role="status"
          aria-label="Cargando"
          className="fixed inset-0 z-[100] grid place-items-center"
          style={{ backgroundColor: colorFondo }}
          exit={{ opacity: 0, transition: t(0.6) }}
        >
          <svg viewBox="0 0 40 40" className="size-16" aria-hidden="true">
            <motion.rect
              x="17.5" y="4" width="5" height="32"
              fill={colorTrazo}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1, transition: t(0.55) }}
              style={{ originY: "50%", transformBox: "fill-box" }}
            />
            <motion.rect
              x="6" y="12" width="28" height="5"
              fill={colorTrazo}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1, transition: { ...t(0.45), delay: reducirMovimiento ? 0 : 0.45 } }}
              style={{ originX: "50%", transformBox: "fill-box" }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
