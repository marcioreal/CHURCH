import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { rolDe } from "@/lib/auth";

const EXT_PERMITIDAS = ["mp4", "webm", "jpg", "jpeg", "png", "webp"];
const MAX_BYTES = 200 * 1024 * 1024;

// Guarda el archivo en la carpeta public/uploads (solo en tu computador, no en el sitio publicado).
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ ok: false, error: "La subida de archivos solo funciona en modo local." }, { status: 403 });
  }
  if (!rolDe(req)) return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  try {
    const form = await req.formData();
    const archivo = form.get("archivo");
    if (!(archivo instanceof File)) return NextResponse.json({ ok: false, error: "No llegó ningún archivo." }, { status: 400 });
    const ext = (archivo.name.split(".").pop() || "").toLowerCase();
    if (!EXT_PERMITIDAS.includes(ext)) return NextResponse.json({ ok: false, error: "Formato no permitido. Usa mp4, webm, jpg, png o webp." }, { status: 400 });
    if (archivo.size > MAX_BYTES) return NextResponse.json({ ok: false, error: "El archivo pesa más de 200 MB." }, { status: 413 });
    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    const nombre = `${crypto.randomUUID()}.${ext}`;
    await fs.writeFile(path.join(dir, nombre), Buffer.from(await archivo.arrayBuffer()));
    return NextResponse.json({ ok: true, url: `/uploads/${nombre}` });
  } catch {
    return NextResponse.json({ ok: false, error: "No se pudo guardar el archivo." }, { status: 500 });
  }
}
