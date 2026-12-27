// Cálculo de contraste WCAG para elegir un color de texto legible sobre un fondo.

function aRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().replace("#", "");
  const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

function luminancia(hex: string): number | null {
  const rgb = aRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function razonContraste(a: string, b: string): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  if (la === null || lb === null) return 1;
  const [claro, oscuro] = la > lb ? [la, lb] : [lb, la];
  return (claro + 0.05) / (oscuro + 0.05);
}

/** Devuelve el color preferido si cumple 4.5:1 sobre el fondo; si no, el de mejor contraste entre los candidatos. */
export function colorLegible(fondo: string, preferido: string): string {
  if (razonContraste(fondo, preferido) >= 4.5) return preferido;
  const candidatos = [preferido, "#FFFFFF", "#111111"];
  return candidatos.reduce((mejor, c) => (razonContraste(fondo, c) > razonContraste(fondo, mejor) ? c : mejor));
}
