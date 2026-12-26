"use client";

export default function ErrorPagina({ reset }: { reset: () => void }) {
  return (
    <main role="alert" className="min-h-dvh grid place-content-center gap-4 px-6 text-center">
      <h1 className="text-3xl">No pudimos cargar el sitio</h1>
      <button type="button" onClick={reset} className="justify-self-center rounded-md border px-5 py-2.5 text-sm font-semibold cursor-pointer">Reintentar</button>
    </main>
  );
}
