import type { ReactNode } from "react";
import FondoTextoVivo, { type ConfigTextoVivo } from "./FondoTextoVivo";
import styles from "./FondoSeccion.module.css";

type Comun = { children?: ReactNode; className?: string };

type Props = Comun &
  (
    | { tipo: "imagen"; src: string; alt?: string }
    | { tipo: "video"; src: string; poster?: string }
    | {
        tipo: "texto-vivo";
        texto?: string;
        config?: Partial<ConfigTextoVivo>;
        editable?: boolean;
        storageKey?: string;
        onCambio?: (v: { texto: string; config: ConfigTextoVivo }) => void;
      }
  );

/**
 * Fondo de sección con tres opciones: imagen, video o texto vivo.
 * Se cambia solo el valor de `tipo`; el contenido (children) queda igual encima.
 */
export default function FondoSeccion(props: Props) {
  if (props.tipo === "texto-vivo") {
    const { tipo, children, className, ...resto } = props;
    return (
      <FondoTextoVivo className={className} {...resto}>
        {children}
      </FondoTextoVivo>
    );
  }

  return (
    <section className={`${styles.seccion} ${props.className ?? ""}`}>
      {props.tipo === "imagen" ? (
        // Si usas next/image, cámbialo por <Image fill ... className={styles.media} />
        // eslint-disable-next-line @next/next/no-img-element
        <img className={styles.media} src={props.src} alt={props.alt ?? ""} />
      ) : (
        <video className={styles.media} src={props.src} poster={props.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
      )}
      <div className={styles.velo} aria-hidden="true" />
      <div className={styles.contenido}>{props.children}</div>
    </section>
  );
}
