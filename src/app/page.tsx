import { leerDatos } from "@/lib/datos";
import Portada from "./Portada";

// Se lee lo guardado en cada visita: la primera imagen ya es la del sitio real.
export const dynamic = "force-dynamic";

export default async function Page() {
  const { config } = await leerDatos();
  return <Portada inicial={config ? JSON.stringify(config) : null} />;
}
