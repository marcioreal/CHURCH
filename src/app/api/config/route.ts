import { NextResponse } from "next/server";
import { rolDe } from "@/lib/auth";
import { CLIENT_ID, escribirDatos, leerDatos } from "@/lib/datos";

// Ajustes que solo el super admin puede cambiar.
// Ajustes de diseño: solo el super admin los cambia (el cliente ve estos valores, pero el servidor no los acepta de él).
const SOLO_SUPER = [
  "estudioVisual",
  "tradicion",
  "pestanasHabilitadas",
  "heroTextoColor",
  "heroPalabraColor",
  "heroPosicionH",
  "heroPosicionV",
  "heroAlturaVh",
  "heroZoom",
  "heroPosX",
  "heroPosY",
  "heroBrillo",
  "heroOpacidad",
  "heroOverlayOpacidad",
  "heroFiltro",
  "heroFiltroColor",
  "heroFiltroIntensidad",
];
const MAX_BYTES = 2_000_000;

export async function GET(req: Request) {
  try {
    const { config, solicitudes } = await leerDatos();
    // Los pedidos de oración solo se entregan con sesión iniciada.
    return NextResponse.json({ clientId: CLIENT_ID, config, solicitudes: rolDe(req) ? solicitudes : null });
  } catch {
    return NextResponse.json({ clientId: CLIENT_ID, config: null, solicitudes: null }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rol = rolDe(req);
  if (!rol) return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  try {
    const { config, solicitudes } = await req.json();
    if (config !== undefined && (config === null || typeof config !== "object" || Array.isArray(config)))
      return NextResponse.json({ ok: false, error: "Configuración no válida" }, { status: 400 });
    if (solicitudes !== undefined && !Array.isArray(solicitudes))
      return NextResponse.json({ ok: false, error: "Solicitudes no válidas" }, { status: 400 });
    if (JSON.stringify({ config, solicitudes }).length > MAX_BYTES)
      return NextResponse.json({ ok: false, error: "Los datos son demasiado grandes" }, { status: 413 });
    if (config && rol !== "super") {
      const actual = (await leerDatos()).config || {};
      for (const k of SOLO_SUPER) {
        if (actual[k] === undefined) delete config[k];
        else config[k] = actual[k];
      }
    }
    await escribirDatos({
      ...(config && { config }),
      ...(Array.isArray(solicitudes) && { solicitudes }),
    });
    return NextResponse.json({ ok: true, clientId: CLIENT_ID });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
