"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { AlturaMenuTipo, EstiloNavbarTipo, PaletaConfig } from "@/data/comunidadData";

const ALTURA_MENU: Record<AlturaMenuTipo, string> = {
  compacto: "h-12 sm:h-14",
  normal: "h-16 sm:h-20",
  amplio: "h-20 sm:h-28",
};

interface EditorialNavbarProps {
  nombreComunidad: React.ReactNode;
  subnombre: string;
  paleta: PaletaConfig;
  estiloNavbar?: EstiloNavbarTipo;
  /** Color del texto del menú cuando está sobre el hero (solo "solo-letras-morph"). */
  colorSobreHero?: string;
  menuAltura?: AlturaMenuTipo;
  /** Enlaces del menú; por defecto, las secciones de la portada. */
  enlaces?: { href: string; label: string }[];
  /** Texto del menú en reposo y al pasar el cursor; vacío = color por defecto. */
  colorReposo?: string;
  colorHover?: string;
  /** Sin el bloque que reserva el alto del menú: el hero empieza detrás de la barra. */
  sinEspaciador?: boolean;
}

const NAV_LINKS = [
  { href: "#horarios", label: "Horarios" },
  { href: "#palabra", label: "Palabra" },
  { href: "#ministerios", label: "Ministerios" },
  { href: "#noticias", label: "Eventos" },
  { href: "#contacto", label: "Oración" },
  { href: "#ubicacion", label: "Mapa" },
];

export function EditorialNavbar({
  nombreComunidad,
  subnombre,
  paleta,
  estiloNavbar = "editorial-pill",
  colorSobreHero,
  menuAltura = "normal",
  enlaces = NAV_LINKS,
  colorReposo,
  colorHover,
  sinEspaciador = false,
}: EditorialNavbarProps) {
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Enlaces internos: cierra el menú móvil y lleva a la sección con margen para la barra fija.
  const irASeccion = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (!href.startsWith("#")) return;
    const destino = document.getElementById(href.slice(1));
    if (!destino) return;
    e.preventDefault();
    if (window.lenisScroll) {
      window.lenisScroll.scrollTo(destino, { offset: -80 });
    } else {
      destino.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    history.replaceState(null, "", href);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isTransparentHero = estiloNavbar === "transparent-morph" && !scrolled;
  const isFloating = estiloNavbar === "floating-island";
  const surfaceAlpha = isTransparentHero ? (paleta.esOscura ? 0.72 : 0.78) : 0.96;

  // "Solo letras": sobre el hero no hay fondo ni borde, solo el texto. Al bajar (o al abrir el menú móvil)
  // aparece una barra de vidrio translúcido. Si el usuario ya bajó, el texto vuelve al color de la paleta.
  const soloLetras = estiloNavbar === "solo-letras-morph";
  const sobreHero = soloLetras && !scrolled && !mobileOpen;
  const colorBase = sobreHero ? colorSobreHero || paleta.primario : paleta.primario;
  const colorTexto = colorReposo || colorBase;
  const colorAlPasar = colorHover || paleta.secundario;
  const alturaFila = ALTURA_MENU[menuAltura] || ALTURA_MENU.normal;
  const vidrioSoloLetras = paleta.esOscura ? "rgba(18, 18, 18, 0.86)" : "rgba(255, 255, 255, 0.86)";

  const barStyleBase: React.CSSProperties = sobreHero
    ? { backgroundColor: "transparent", borderColor: "transparent", color: colorTexto }
    : soloLetras
    ? {
        backgroundColor: vidrioSoloLetras,
        borderColor: paleta.esOscura ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)",
        color: colorTexto,
      }
    : {
        backgroundColor: paleta.esOscura
          ? `rgba(18, 18, 18, ${surfaceAlpha})`
          : `rgba(255, 255, 255, ${surfaceAlpha})`,
        borderColor: paleta.esOscura ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)",
        color: colorTexto,
      };
  // Colores de reposo y de cursor por variables CSS: el cambio al pasar el cursor no depende de JavaScript.
  const barStyle = {
    ...barStyleBase,
    ["--menu-reposo" as string]: colorTexto,
    ["--menu-hover" as string]: colorAlPasar,
  } as React.CSSProperties;
  const claseBarra = sobreHero
    ? "w-full transition-all duration-300"
    : isFloating
    ? "max-w-6xl mx-auto rounded-2xl border shadow-xl backdrop-blur-md transition-all duration-300"
    : soloLetras
    ? "w-full border-b backdrop-blur-xl shadow-sm transition-all duration-300"
    : "w-full border-b backdrop-blur-md shadow-sm transition-all duration-300";

  return (
    <>
      <style>{`.menu-enlace:hover, .menu-enlace:focus-visible { color: var(--menu-hover); }`}</style>
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
          isFloating ? "pt-3 px-3 sm:px-6" : ""
        }`}
      >
        <nav
          aria-label="Navegación principal"
          style={barStyle}
          className={claseBarra}
        >
          <div
            className={`max-w-6xl mx-auto px-4 sm:px-8 ${
              scrolled && estiloNavbar === "transparent-morph" ? "h-14 sm:h-16" : alturaFila
            } flex items-center justify-between gap-4 transition-all duration-300`}
          >
            <a href="#" className="min-w-0 shrink-0">
              <span
                style={{ color: colorTexto }}
                className="font-semibold text-base sm:text-lg tracking-tight block truncate"
              >
                {nombreComunidad}
              </span>
              <span style={{ color: colorTexto }} className="text-xs opacity-80 block truncate">
                {subnombre}
              </span>
            </a>

            <div
              onMouseLeave={() => setHoveredHref(null)}
              className="hidden md:flex items-center gap-1 lg:gap-2"
            >
              {enlaces.map((item) => {
                const isHovered = hoveredHref === item.href;
                const usesUnderline = estiloNavbar !== "editorial-pill";
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => irASeccion(e, item.href)}
                    onMouseEnter={() => setHoveredHref(item.href)}
                    className="menu-enlace relative px-3 py-2 text-xs uppercase tracking-wider font-semibold transition-colors whitespace-nowrap"
                  >
                    {estiloNavbar === "editorial-pill" && isHovered && (
                      <motion.span
                        layoutId="nav-pill-bg"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        style={{ backgroundColor: `${paleta.secundario}26` }}
                        className="absolute inset-0 rounded-md -z-10"
                      />
                    )}
                    {usesUnderline && (
                      <motion.span
                        initial={false}
                        animate={{ scaleX: isHovered ? 1 : 0, opacity: isHovered ? 1 : 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        style={{ backgroundColor: paleta.secundario }}
                        className="absolute left-2.5 right-2.5 bottom-1 h-0.5 origin-center rounded-full"
                      />
                    )}
                    <span className="transition-colors duration-200">
                      {item.label}
                    </span>
                  </a>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileOpen}
              style={{ color: colorTexto }}
              className="md:hidden p-2 rounded-md border border-current/25 cursor-pointer shrink-0"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="md:hidden overflow-hidden border-t border-current/15 px-4 pb-4 pt-2"
              >
                <div className="flex flex-col gap-1">
                  {enlaces.map((item, idx) => (
                    <motion.a
                      key={item.href}
                      href={item.href}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: idx * 0.03 }}
                      onClick={(e) => irASeccion(e, item.href)}
                      className="menu-enlace py-2.5 px-3 rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-current/5 flex items-center justify-between"
                    >
                      <span>{item.label}</span>
                      <span style={{ color: paleta.secundario }}>→</span>
                    </motion.a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      {!sinEspaciador && <div className={`${alturaFila} w-full`} aria-hidden="true" />}
    </>
  );
}