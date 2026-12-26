import { NextResponse } from "next/server";
import crypto from "crypto";
import { COOKIE, HORAS, Rol, crearSesion, firmar, iguales, rolDe } from "@/lib/auth";
import { borrar, contar, guardar, leer } from "@/lib/kv";

const ID = `auth:${process.env.NEXT_PUBLIC_CLIENT_ID || "default"}`;
const error = (mensaje: string, status = 401) => NextResponse.json({ ok: false, error: mensaje }, { status });

function entrar(rol: Rol) {
  const res = NextResponse.json({ ok: true, rol });
  res.cookies.set(COOKIE, crearSesion(rol), {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: HORAS * 3600,
  });
  return res;
}

async function enviarCodigo(codigo: string) {
  const { RESEND_API_KEY, SUPER_ADMIN_EMAIL, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !SUPER_ADMIN_EMAIL) {
    if (process.env.NODE_ENV === "production") throw new Error("Correo sin configurar");
    console.log(`\n>>> Código de super admin (solo modo local): ${codigo}\n`);
    return;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: EMAIL_FROM || "onboarding@resend.dev",
      to: SUPER_ADMIN_EMAIL,
      subject: "Tu código de acceso",
      text: `Tu código es ${codigo}. Vence en 10 minutos. Si no lo pediste, cambia tu contraseña.`,
    }),
  });
  if (!r.ok) throw new Error("No se pudo enviar el correo");
}

export async function GET(req: Request) {
  return NextResponse.json({ rol: rolDe(req) });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}

export async function POST(req: Request) {
  try {
    const { rol, clave, codigo } = await req.json();
    if (rol !== "cliente" && rol !== "super") return error("Solicitud no válida", 400);

    // Segundo paso del super admin: verificar el código.
    if (rol === "super" && codigo) {
      const esperado = await leer(`${ID}:codigo`);
      if (!esperado) return error("El código venció. Vuelve a empezar.");
      if ((await contar(`${ID}:intentos`, 600)) > 5) {
        await borrar(`${ID}:codigo`);
        return error("Demasiados intentos. Vuelve a empezar.", 429);
      }
      if (!iguales(firmar(String(codigo).trim()), esperado)) return error("Código incorrecto");
      await borrar(`${ID}:codigo`);
      return entrar("super");
    }

    const correcta = rol === "super" ? process.env.SUPER_ADMIN_PASSWORD : process.env.ADMIN_PASSWORD;
    if (!correcta || correcta.length < 10) return error("Acceso sin configurar en el servidor", 500);
    if ((await contar(`${ID}:${rol}:fallos`, 900)) > 8) return error("Demasiados intentos. Espera 15 minutos.", 429);
    if (!iguales(String(clave ?? ""), correcta)) return error("Contraseña incorrecta");
    await borrar(`${ID}:${rol}:fallos`);
    if (rol === "cliente") return entrar("cliente");

    const nuevo = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
    await guardar(`${ID}:codigo`, firmar(nuevo), 600);
    await borrar(`${ID}:intentos`);
    await enviarCodigo(nuevo);
    return NextResponse.json({ ok: true, pideCodigo: true });
  } catch (e) {
    console.error(e);
    return error("No se pudo completar el acceso. Revisa la configuración del servidor.", 500);
  }
}
