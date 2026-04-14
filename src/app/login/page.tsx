"use client";

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Cpu } from "lucide-react";
import { Button, Card } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { data: session, status: sessionStatus } = useSession();

  useEffect(() => {
    // Redirigir si ya está autenticado (evita ver el form de login)
    if (sessionStatus === "authenticated" && session?.user) {
      if (session.user.role === "AUDITOR") {
        router.replace("/auditor");
      } else if (session.user.role === "ADMIN") {
        router.replace("/admin");
      } else {
        router.replace("/account");
      }
    }
  }, [session, sessionStatus, router]);

  const searchParams = useSearchParams();
  const callbackUrl = searchParams?.get("callbackUrl") || "/";

  useEffect(() => {
    // Redirigir si ya está autenticado (evita ver el form de login)
    if (sessionStatus === "authenticated" && session?.user) {
      if (session.user.role === "AUDITOR") {
        router.replace("/auditor");
      } else if (session.user.role === "ADMIN") {
        router.replace("/admin");
      } else {
        router.replace(callbackUrl);
      }
    }
  }, [session, sessionStatus, router, callbackUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error === "CredentialsSignin" ? "Email o contraseña incorrectos" : result.error);
        setIsLoading(false);
        return;
      }

      if (result?.ok) {
        const sessionRes = await fetch("/api/auth/session");
        const session = await sessionRes.json();
        
        if (session?.user?.role === "AUDITOR") {
          window.location.href = "/auditor";
        } else if (session?.user?.role === "ADMIN") {
          window.location.href = "/admin";
        } else {
          window.location.href = callbackUrl;
        }
        return;
      }

      setError("Error inesperado");
      setIsLoading(false);
    } catch (err) {
      console.error("Login exception:", err);
      setError("Ocurrió un error. Intenta de nuevo.");
      setIsLoading(false);
    }
  };

  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600 animate-pulse">Verificando sesión...</div>
      </div>
    );
  }

  // Si ya está autenticado, no mostrar el formulario mientras se procesa la redirección del useEffect
  if (sessionStatus === "authenticated") {
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-md w-full">
        <Card padding="lg">
          <div className="text-center mb-6">
            <div className="flex justify-center">
              <div className="bg-blue-600 p-3 rounded-xl">
                <Cpu className="h-10 w-10 text-white" />
              </div>
            </div>
            <h2 className="mt-6 text-3xl font-bold text-gray-900">Iniciar Sesión</h2>
            <p className="mt-2 text-sm text-gray-600">
              ¿No tienes cuenta?{" "}
              <Link href="/register" className="text-blue-600 hover:text-blue-500 font-medium">
                Regístrate aquí
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="tu@correo.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              fullWidth
              isLoading={isLoading}
              className="mt-6"
            >
              Iniciar Sesión
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Credenciales de prueba</span>
              </div>
            </div>
            <div className="mt-4 bg-gray-50 rounded-lg p-4 text-sm">
              <p className="font-medium text-gray-700 mb-1">Admin:</p>
              <p className="text-gray-600">admin@techstore.com / Admin123!</p>
              <p className="font-medium text-gray-700 mt-2 mb-1">Auditor:</p>
              <p className="text-gray-600">auditor@ecommerce.pc / Auditor2024!</p>
              <p className="font-medium text-gray-700 mt-2 mb-1">Cliente:</p>
              <p className="text-gray-600">cliente@ejemplo.com / Client123!</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}