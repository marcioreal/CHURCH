"use client";
import { useRouter } from "next/navigation";
import { FormularioAcceso } from "@/components/admin/Acceso";

export default function Estudio() {
  const router = useRouter();
  return <FormularioAcceso rol="super" alEntrar={() => router.replace("/admin")} />;
}
