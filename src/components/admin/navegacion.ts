import type { SeccionAdmin } from "@/data/comunidadData";

export type DestinoAdmin = SeccionAdmin | "superadmin";

export interface DestinoNavegacion {
  id: DestinoAdmin;
  label: string;
}

export interface GrupoNavegacion {
  id: "inicio" | "portada" | "atencion" | "diseno";
  titulo: string;
  destinos: DestinoNavegacion[];
}

/**
 * Orden por tarea, no por pantalla: primero lo que se revisa cada día (resumen y solicitudes),
 * luego el contenido de la portada, y al final el diseño, que solo ve el super admin.
 */
export function gruposNavegacion(opciones: { esSuper: boolean; solicitudesPendientes: number }): GrupoNavegacion[] {
  const grupos: GrupoNavegacion[] = [
    { id: "inicio", titulo: "Inicio", destinos: [{ id: "estadisticas", label: "Resumen" }] },
    {
      id: "atencion",
      titulo: "Atención",
      destinos: [{ id: "bandeja", label: `Solicitudes${opciones.solicitudesPendientes ? ` (${opciones.solicitudesPendientes})` : ""}` }],
    },
    {
      id: "portada",
      titulo: "Contenido de la portada",
      destinos: [
        { id: "identidad", label: "Identidad y hero" },
        { id: "horarios", label: "Horarios" },
        { id: "palabra", label: "Palabra y video" },
        { id: "ministerios", label: "Ministerios" },
        { id: "noticias", label: "Eventos y noticias" },
        { id: "redes", label: "Redes sociales" },
        { id: "ofrendas", label: "Ofrendas y contacto" },
      ],
    },
  ];
  if (opciones.esSuper) {
    grupos.push({ id: "diseno", titulo: "Diseño (super admin)", destinos: [{ id: "superadmin", label: "Estudio visual" }] });
  }
  return grupos;
}
