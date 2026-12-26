// Almacén con expiración: Upstash Redis si está configurado; si no, memoria (solo para pruebas locales).
const URL_R = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const g = globalThis as unknown as { kv?: Map<string, { v: string; exp: number }> };
const mem = (g.kv ??= new Map());

export async function redis(cmd: (string | number)[]) {
  if (!URL_R || !TOKEN) return undefined;
  const r = await fetch(URL_R, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd), cache: "no-store" });
  if (!r.ok) throw new Error("Redis no disponible");
  return (await r.json()).result;
}
const vivo = (k: string) => { const e = mem.get(k); return e && e.exp > Date.now() ? e : undefined; };

export async function guardar(k: string, v: string, seg: number) {
  if (URL_R && TOKEN) await redis(["SET", k, v, "EX", seg]);
  else mem.set(k, { v, exp: Date.now() + seg * 1000 });
}
export async function leer(k: string): Promise<string | null> {
  if (URL_R && TOKEN) return (await redis(["GET", k])) ?? null;
  return vivo(k)?.v ?? null;
}
export async function borrar(k: string) {
  if (URL_R && TOKEN) await redis(["DEL", k]);
  else mem.delete(k);
}
/** Suma 1 y devuelve el total dentro de la ventana de tiempo. */
export async function contar(k: string, seg: number): Promise<number> {
  if (URL_R && TOKEN) {
    const n = Number(await redis(["INCR", k]));
    if (n === 1) await redis(["EXPIRE", k, seg]);
    return n;
  }
  const e = vivo(k) ?? { v: "0", exp: Date.now() + seg * 1000 };
  e.v = String(Number(e.v) + 1);
  mem.set(k, e);
  return Number(e.v);
}
