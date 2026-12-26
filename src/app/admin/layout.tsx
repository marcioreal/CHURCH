import type { Metadata } from "next";
import { Protegido } from "@/components/admin/Acceso";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Protegido>{children}</Protegido>;
}
