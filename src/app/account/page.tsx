import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { User, Package, Settings, Box } from "lucide-react";
import { Card } from "@/components/ui";
import { LogoutButton } from "@/components/account/logout-button";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {session.user.name || "Usuario"}
              </h1>
              <p className="text-gray-600">{session.user.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-6">
          <Link
            href="/account/orders"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-center"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Mis Pedidos</h3>
            <p className="text-sm text-gray-500">Ver historial de compras</p>
          </Link>

          <Link
            href="/account/builds"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-center"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Box className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Mis Builds</h3>
            <p className="text-sm text-gray-500">PCs personalizadas guardadas</p>
          </Link>

          <Link
            href="/account/settings"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-center"
          >
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Settings className="h-6 w-6 text-gray-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Configuración</h3>
            <p className="text-sm text-gray-500">Datos y preferencias</p>
          </Link>
        </div>

        <Card className="mt-8">
          <h2 className="font-semibold text-gray-900 mb-4">Información de la Cuenta</h2>
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Nombre</span>
              <span className="text-gray-900">{session.user.name || "No definido"}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Email</span>
              <span className="text-gray-900">{session.user.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Rol</span>
              <span className="text-gray-900 capitalize">{session.user.role.toLowerCase()}</span>
            </div>
          </div>

          <LogoutButton />
        </Card>
      </div>
    </div>
  );
}