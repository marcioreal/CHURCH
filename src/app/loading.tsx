export default function Loading() {
  return (
    <div role="status" className="min-h-dvh grid place-items-center">
      <span aria-hidden="true" className="size-9 rounded-full border-2 border-current/20 border-t-current animate-spin motion-reduce:animate-none" />
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
