"use client";

import type { CSSProperties, ReactNode } from "react";
import FondoTextoVivo, { type ConfigTextoVivo } from "./FondoTextoVivo";
import FondoEfectos, {
  type ConfigEfecto,
  type EfectoFondo,
} from "./FondoEfectos";
import styles from "./FondoSeccion.module.css";

type Comun = {
  children?: ReactNode;
  className?: string;
  /** Permite definir la paleta desde cada sección. */
  fondo?: string;
  tinta?: string;
};

type Props = Comun &
  (
    | { tipo: "imagen"; src: string; alt?: string; poster?: never }
    | { tipo: "video"; src: string; poster?: string; alt?: never }
    | {
        tipo: "texto-vivo";
        texto?: string;
        config?: Partial<ConfigTextoVivo>;
        editable?: boolean;
        storageKey?: string;
        onCambio?: (v: { texto: string; config: ConfigTextoVivo }) => void;
      }
    | {
        tipo: EfectoFondo;
        /** Parámetros del efecto para esta sección. Los que no pongas usan CONFIG_EFECTO. */
        config?: Partial<ConfigEfecto>;
        estatico?: boolean;
        /** Muestra el panel de parámetros editables en esta sección. */
        editable?: boolean;
        /** Clave de localStorage para recordar lo que se cambie en el panel. */
        storageKey?: string;
        onCambio?: (v: { config: ConfigEfecto }) => void;
      }
  );

export default function FondoSeccion(props: Props) {
  const style = {
    "--fondo-bg": props.fondo ?? "#0b1423",
    "--fondo-tinta": props.tinta ?? "#e8f1ff",
  } as CSSProperties;

  if (props.tipo === "texto-vivo") {
    const { tipo, children, className, fondo, tinta, ...resto } = props;
    return (
      <section className={`${styles.seccion} ${className ?? ""}`} style={style}>
        <FondoTextoVivo className={styles.textoVivo} {...resto}>
          {children}
        </FondoTextoVivo>
      </section>
    );
  }

  if (
    props.tipo === "particulas" ||
    props.tipo === "constelacion" ||
    props.tipo === "matriz" ||
    props.tipo === "ondas" ||
    props.tipo === "orbital" ||
    props.tipo === "texto-digital"
  ) {
    const {
      tipo, children, className, fondo, tinta,
      config, estatico, editable, storageKey, onCambio,
    } = props;
    return (
      <section className={`${styles.seccion} ${className ?? ""}`} style={style}>
        <FondoEfectos
          efecto={tipo}
          config={config}
          estatico={estatico}
          editable={editable}
          storageKey={storageKey}
          onCambio={onCambio}
        />
        <div className={styles.veloTech} aria-hidden="true" />
        <div className={styles.contenido}>{children}</div>
      </section>
    );
  }

  // Aquí solo llegan "imagen" y "video"; la narrowing de TypeScript no lo deduce solo.
  const media = props as Comun &
    (
      | { tipo: "imagen"; src: string; alt?: string }
      | { tipo: "video"; src: string; poster?: string }
    );
  const { children, className } = media;
  return (
    <section className={`${styles.seccion} ${className ?? ""}`} style={style}>
      {media.tipo === "imagen" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={styles.media} src={media.src} alt={media.alt ?? ""} />
      ) : (
        <video
          className={styles.media}
          src={media.src}
          poster={media.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      )}
      <div className={styles.velo} aria-hidden="true" />
      <div className={styles.contenido}>{children}</div>
    </section>
  );
}
