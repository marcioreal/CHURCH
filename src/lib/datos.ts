import fs from "fs/promises";
import path from "path";
import { redis } from "./kv";

export const CLIENT_ID = (process.env.NEXT_PUBLIC_CLIENT_ID || "default").toLowerCase().replace(/[^a-z0-9_-]/g, "_");
const enRedis = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
const clave = (k: "config" | "solicitudes") => `comunidad:${CLIENT_ID}:cms_${k}`;
const DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DIR, `${CLIENT_ID}.json`);

export type Datos = { config: Record<string, unknown> | null; solicitudes: unknown[] | null };

export async function leerDatos(): Promise<Datos> {
  if (enRedis) {
    const [c, s] = await Promise.all([redis(["GET", clave("config")]), redis(["GET", clave("solicitudes")])]);
    return { config: c ? JSON.parse(c) : null, solicitudes: s ? JSON.parse(s) : null };
  }
  try {
    return JSON.parse(await fs.readFile(FILE, "utf-8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return { config: null, solicitudes: null };
    throw e;
  }
}
export async function escribirDatos(cambios: Partial<Datos>) {
  if (enRedis) {
    for (const k of ["config", "solicitudes"] as const)
      if (cambios[k] !== undefined) await redis(["SET", clave(k), JSON.stringify(cambios[k])]);
    return;
  }
  const actual = await leerDatos();
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify({ ...actual, ...cambios }, null, 2), "utf-8");
}
export async function agregarSolicitud(s: unknown) {
  const { solicitudes } = await leerDatos();
  await escribirDatos({ solicitudes: [s, ...(solicitudes || [])] });
}
