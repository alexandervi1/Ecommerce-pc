import Link from "next/link";
import { Cpu, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Cpu className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">TechStore</span>
            </div>
            <p className="text-sm">
              Tu tienda de confianza para computadoras y componentes. Calidad, garantía y servicio excepcional.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Enlaces Rápidos</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-white transition">
                  Productos
                </Link>
              </li>
              <li>
                <Link href="/build" className="hover:text-white transition">
                  Arma tu PC
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white transition">
                  Categorías
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-white transition">
                  Comparar Productos
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Categorías</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/categories/gaming" className="hover:text-white transition">
                  Gaming
                </Link>
              </li>
              <li>
                <Link href="/categories/workstation" className="hover:text-white transition">
                  Workstation
                </Link>
              </li>
              <li>
                <Link href="/categories/equipos-escritorio" className="hover:text-white transition">
                  Equipos de Escritorio
                </Link>
              </li>
              <li>
                <Link href="/build" className="hover:text-white transition">
                  Arma tu PC
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Contacto</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>+593 99 123 4567</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>info@techstore.com</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-1" />
                <span>Quito, Ecuador</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
          <p>&copy; {new Date().getFullYear()} TechStore. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
