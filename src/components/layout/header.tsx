"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { ShoppingCart, User, Menu, X, Cpu } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-context";

export function Header() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItems } = useCart();

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Cpu className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">TechStore</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            {session?.user?.role !== "AUDITOR" && (
              <>
                <Link href="/products" className="text-gray-600 hover:text-gray-900 transition">
                  Productos
                </Link>
                <Link href="/build" className="text-gray-600 hover:text-gray-900 transition">
                  Arma tu PC
                </Link>
                <Link href="/categories" className="text-gray-600 hover:text-gray-900 transition">
                  Categorías
                </Link>
              </>
            )}
            {session?.user?.role === "AUDITOR" && (
              <span className="text-blue-600 font-mono text-xs font-bold uppercase tracking-[0.3em] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                Módulo de Auditoría Forense
              </span>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {session?.user?.role !== "AUDITOR" && (
              <Link
                href="/cart"
                className="p-2 text-gray-600 hover:text-blue-600 transition relative"
              >
                <ShoppingCart className="h-6 w-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </Link>
            )}

            {status === "loading" ? (
              <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
            ) : session ? (
              <div className="relative group">
                <button className="flex items-center gap-2 p-2 text-gray-600 hover:text-blue-600 transition">
                  <User className="h-6 w-6" />
                  <span className="hidden md:inline">{session.user.name || session.user.email}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  {session.user.role !== "AUDITOR" && (
                    <>
                      <Link
                        href="/account"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Mi Cuenta
                      </Link>
                      <Link
                        href="/account/orders"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Mis Pedidos
                      </Link>
                    </>
                  )}
                  {session.user.role === "AUDITOR" && (
                    <Link
                      href="/auditor"
                      className="block px-4 py-2 text-sm text-blue-600 font-bold hover:bg-blue-50 transition-colors"
                    >
                      Portal de Auditoría
                    </Link>
                  )}
                  {session.user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Panel Admin
                    </Link>
                  )}
                  <button
                    onClick={() => signOut()}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <User className="h-5 w-5" />
                <span className="hidden md:inline">Iniciar Sesión</span>
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-4">
              <Link
                href="/products"
                className="text-gray-600 hover:text-gray-900 transition"
                onClick={() => setMobileMenuOpen(false)}
              >
                Productos
              </Link>
              <Link
                href="/build"
                className="text-gray-600 hover:text-gray-900 transition"
                onClick={() => setMobileMenuOpen(false)}
              >
                Arma tu PC
              </Link>
              <Link
                href="/categories"
                className="text-gray-600 hover:text-gray-900 transition"
                onClick={() => setMobileMenuOpen(false)}
              >
                Categorías
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
