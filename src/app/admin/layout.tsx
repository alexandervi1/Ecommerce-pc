"use client";

import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { LoadingSpinner } from "@/components/ui";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    const role = session?.user?.role;

    if (role === "AUDITOR") {
      // Si es auditor, solo puede estar en /auditor
      if (pathname !== "/auditor") {
        router.push("/auditor");
      }
    } else if (role !== "ADMIN") {
      // Si no es admin ni auditor, fuera de aquí
      router.push("/");
    }
  }, [session, status, router, pathname]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner text="Verificando permisos de seguridad..." />
      </div>
    );
  }

  // Prevención de flash de contenido no autorizado
  const role = session?.user?.role;
  if (role === "AUDITOR" && pathname !== "/auditor") {
    return null;
  }
  if (role !== "ADMIN" && role !== "AUDITOR") {
    return null;
  }

  return <>{children}</>;
}
