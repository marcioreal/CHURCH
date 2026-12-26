"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Rol = "cliente" | "super";
const RolCtx = createContext<Rol>("cliente");
export const useRol = () => useContext(RolCtx);

export function FormularioAcceso({ rol, alEntrar }: { rol: Rol; alEntrar: (r: Rol) => void }) {
  const [valor, setValor] = useState("");
  const [paso, setPaso] = useState<"clave" | "codigo">("clave");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setAviso("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rol, [paso]: valor }),
      });
      const data = await res.json();
      if (!data.ok) {
        setAviso(data.error || "No fue posible iniciar sesión.");
      } else if (data.pideCodigo) {
        setPaso("codigo");
        setValor("");
        setAviso("Revisa tu correo.");
      } else {
        alEntrar(data.rol);
      }
    } catch {
      setAviso("Sin conexión con el servidor.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 flex items-center justify-center p-4">
      <form
        onSubmit={enviar}
        className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 p-8 space-y-4 text-center"
      >
        <h1 className="text-lg font-bold">Acceso privado</h1>
        <label className="block text-xs text-slate-600">
          {paso === "clave" ? "Contraseña" : "Código de 6 dígitos"}
          <input
            key={paso}
            autoFocus
            required
            type={paso === "clave" ? "password" : "text"}
            inputMode={paso === "codigo" ? "numeric" : undefined}
            autoComplete={paso === "clave" ? "current-password" : "one-time-code"}
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-center text-slate-900"
          />
        </label>
        {aviso && (
          <p role="status" className="text-xs font-bold text-rose-600">
            {aviso}
          </p>
        )}
        <button
          type="submit"
          disabled={enviando}
          className="w-full py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
        >
          {enviando ? "Un momento…" : "Entrar"}
        </button>
        {paso === "codigo" && (
          <button
            type="button"
            onClick={() => {
              setPaso("clave");
              setValor("");
              setAviso("");
            }}
            className="text-xs underline cursor-pointer"
          >
            Volver a empezar
          </button>
        )}
      </form>
    </main>
  );
}

export function Protegido({ children }: { children: React.ReactNode }) {
  const [rol, setRol] = useState<Rol | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active) setRol(d?.rol ?? null);
      })
      .catch(() => {
        if (active) setRol(null);
      });
    return () => {
      active = false;
    };
  }, []);

  if (rol === undefined) return null;
  if (rol === null) return <FormularioAcceso rol="cliente" alEntrar={setRol} />;
  return <RolCtx.Provider value={rol}>{children}</RolCtx.Provider>;
}