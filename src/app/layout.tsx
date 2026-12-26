import type { Metadata } from "next";
import "./globals.css";
import { SITE_URL, NOMBRE, DESCRIPCION } from "./site";
import SmoothScroll from "@/components/SmoothScroll";

const titulo = `${NOMBRE} — Comunidad Cristiana`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: DESCRIPCION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "es_CL", url: "/", siteName: NOMBRE, title: titulo, description: DESCRIPCION },
};

const datos = {
  "@context": "https://schema.org",
  "@type": "Church",
  name: NOMBRE,
  description: DESCRIPCION,
  url: SITE_URL,
  address: { "@type": "PostalAddress", streetAddress: "Av. Providencia 3554", addressLocality: "Santiago", addressCountry: "CL" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CL">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos) }} />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
