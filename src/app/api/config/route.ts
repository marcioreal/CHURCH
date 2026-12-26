import { NextResponse } from "next/server";
import { rolDe } from "@/lib/auth";
import { CLIENT_ID, escribirDatos, leerDatos } from "@/lib/datos";

// Ajustes que solo el super admin puede cambiar.
const SOLO_SUPER = ["estudioVisual", "tradicion", "pestanasHabilitadas"];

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
