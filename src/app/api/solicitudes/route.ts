import { NextResponse } from "next/server";
import { contar } from "@/lib/kv";
import { agregarSolicitud } from "@/lib/datos";

const texto = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

// Única escritura pública: agrega un pedido; no permite leer ni modificar los demás.
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const nombre = texto(b.nombre, 100);
    const mensaje = texto(b.mensaje, 2000);
    if (!nombre || !mensaje) return NextResponse.json({ ok: false }, { status: 400 });
    // Vercel agrega la IP real al final de x-forwarded-for; el primer valor lo puede falsificar el visitante.
    const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "local";
    if ((await contar(`envios:${ip}`, 600)) > 5) return NextResponse.json({ ok: false }, { status: 429 });
    await agregarSolicitud({
      id: Date.now(), tipo: texto(b.tipo, 80) || "Consulta", nombre, mensaje,
      contacto: texto(b.contacto, 120) || "Sin teléfono/correo", fecha: new Date().toLocaleDateString("es-CL"), atendido: false,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
