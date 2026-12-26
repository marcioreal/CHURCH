import crypto from "crypto";

export type Rol = "cliente" | "super";
export const COOKIE = "sesion";
export const HORAS = 8;

function secreto() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("Falta SESSION_SECRET (mínimo 32 caracteres)");
  return s;
}
export const firmar = (t: string) => crypto.createHmac("sha256", secreto()).update(t).digest("base64url");

export function iguales(a: string, b: string) {
  return crypto.timingSafeEqual(Buffer.from(firmar(a)), Buffer.from(firmar(b)));
}
export function crearSesion(rol: Rol) {
  const datos = `${rol}.${Date.now() + HORAS * 3600_000}`;
  return `${datos}.${firmar(datos)}`;
}
export function rolDe(req: Request): Rol | null {
  try {
    const valor = req.headers.get("cookie")?.match(/(?:^|;\s*)sesion=([^;]+)/)?.[1];
    if (!valor) return null;
    const [rol, exp, firma] = valor.split(".");
    if ((rol !== "cliente" && rol !== "super") || !firma || Number(exp) < Date.now()) return null;
    return iguales(firma, firmar(`${rol}.${exp}`)) ? rol : null;
  } catch {
    return null;
  }
}
