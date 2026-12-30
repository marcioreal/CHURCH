import { NextResponse } from "next/server";
import { rolDe } from "@/lib/auth";

// Lee la página de una publicación y devuelve su imagen principal (og:image o twitter:image).
// Solo para el panel: requiere sesión y solo acepta direcciones http(s) con nombre de dominio.

const MAX_BYTES = 300 * 1024;
const TIMEOUT_MS = 8000;

function urlPublicaPermitida(raw: string): URL | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.toLowerCase();
  // Sin IPs literales ni nombres internos: evita que el servidor consulte la propia red.
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return null;
  if (/^[\d.]+$/.test(host) || host.includes(":")) return null;
  return u;
}

async function leerHasta(res: Response, max: number): Promise<string> {
  const lector = res.body?.getReader();
  if (!lector) return "";
  const trozos: Uint8Array[] = [];
  let total = 0;
  while (total < max) {
    const { done, value } = await lector.read();
    if (done || !value) break;
    trozos.push(value);
    total += value.byteLength;
  }
  await lector.cancel().catch(() => {});
  return new TextDecoder().decode(Buffer.concat(trozos.map((t) => Buffer.from(t))).subarray(0, max));
}

function extraerImagen(html: string): string | null {
  const etiquetas = html.match(/<meta\b[^>]*>/gi) || [];
  const buscar = (clave: RegExp) => {
    for (const etiqueta of etiquetas) {
      if (!clave.test(etiqueta)) continue;
      const contenido = etiqueta.match(/\bcontent\s*=\s*["']([^"']+)["']/i);
      if (contenido) return contenido[1];
    }
    return null;
  };
  return (
    buscar(/\bproperty\s*=\s*["']og:image(:secure_url)?["']/i) ||
    buscar(/\bname\s*=\s*["']twitter:image["']/i) ||
    buscar(/\bproperty\s*=\s*["']og:image:url["']/i)
  );
}

export async function GET(req: Request) {
  if (!rolDe(req)) return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  const destino = new URL(req.url).searchParams.get("url") || "";
  const u = urlPublicaPermitida(destino.trim());
  if (!u) return NextResponse.json({ ok: false, error: "Enlace no válido. Usa una dirección https://" }, { status: 400 });

  try {
    const res = await fetch(u, {
      redirect: "follow",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; CMS-Miniatura/1.0)", Accept: "text/html" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return NextResponse.json({ ok: false, error: `La página respondió ${res.status}.` }, { status: 502 });
    const html = await leerHasta(res, MAX_BYTES);
    const imagen = extraerImagen(html);
    if (!imagen) return NextResponse.json({ ok: false, error: "La página no tiene miniatura pública. Súbela a mano." }, { status: 404 });
    const absoluta = new URL(imagen, res.url || u);
    if (absoluta.protocol !== "https:" && absoluta.protocol !== "http:") throw new Error("imagen no válida");
    return NextResponse.json({ ok: true, imagen: absoluta.toString() });
  } catch {
    return NextResponse.json({ ok: false, error: "No se pudo leer la página (puede bloquear lecturas automáticas, como Instagram o Facebook)." }, { status: 502 });
  }
}
