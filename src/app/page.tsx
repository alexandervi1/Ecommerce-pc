import Link from "next/link";
import { getFeaturedProducts, getCategories } from "@/lib/repositories";
import { formatPrice } from "@/lib/utils";
import { ArrowRight, Cpu, Monitor, Shield, Truck, Wrench, Zap } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(4),
    getCategories(),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold leading-tight mb-6">
                Tu PC perfecta te espera
              </h1>
              <p className="text-xl text-blue-100 mb-8">
                Computadoras de alto rendimiento y componentes de última generación. 
                ¿No encuentras lo que necesitas? ¡Arma tu propia PC!
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition"
                >
                  Ver Productos
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/build"
                  className="inline-flex items-center justify-center gap-2 border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/10 transition"
                >
                  Arma tu PC
                </Link>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/20 rounded-xl p-6">
                    <Monitor className="h-10 w-10 mb-4" />
                    <h3 className="font-semibold">PCs Gamer</h3>
                    <p className="text-sm text-blue-100">Desde {formatPrice(599)}</p>
                  </div>
                  <div className="bg-white/20 rounded-xl p-6">
                    <Cpu className="h-10 w-10 mb-4" />
                    <h3 className="font-semibold">Componentes</h3>
                    <p className="text-sm text-blue-100">Las mejores marcas</p>
                  </div>
                  <div className="bg-white/20 rounded-xl p-6">
                    <Wrench className="h-10 w-10 mb-4" />
                    <h3 className="font-semibold">Ensamblaje</h3>
                    <p className="text-sm text-blue-100">Gratis en todas las PCs</p>
                  </div>
                  <div className="bg-white/20 rounded-xl p-6">
                    <Shield className="h-10 w-10 mb-4" />
                    <h3 className="font-semibold">Garantía</h3>
                    <p className="text-sm text-blue-100">2 años de cobertura</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Categorías</h2>
            <p className="text-gray-600">Encuentra exactamente lo que necesitas</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group bg-gray-50 rounded-xl p-6 hover:bg-blue-50 transition text-center"
              >
                <div className="bg-blue-100 group-hover:bg-blue-200 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 transition">
                  <Monitor className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900">{category.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{category.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Productos Destacados</h2>
              <p className="text-gray-600">Los más vendidos y mejor valorados</p>
            </div>
            <Link
              href="/products"
              className="hidden md:flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition"
            >
              Ver todos
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="bg-white rounded-xl shadow-sm hover:shadow-lg transition overflow-hidden group"
              >
                <div className="aspect-square bg-gray-100 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Monitor className="h-24 w-24 text-gray-300 group-hover:scale-110 transition" />
                  </div>
                  {product.compareAtPrice && (
                    <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                      Oferta
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-gray-900">
                      {formatPrice(product.price)}
                    </span>
                    {product.compareAtPrice && (
                      <span className="text-sm text-gray-500 line-through">
                        {formatPrice(product.compareAtPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center md:hidden">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-blue-600 font-semibold"
            >
              Ver todos los productos
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* PC Builder CTA */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Wrench className="h-8 w-8" />
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                ¿No encuentras tu PC ideal?
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                Usa nuestro configurador y arma tu propia computadora con los componentes 
                que tú elijas. Validamos la compatibilidad y te entregamos tu PC lista para usar.
              </p>
              <Link
                href="/build"
                className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition"
              >
                <Zap className="h-5 w-5" />
                Comenzar a Armar
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Procesadores", desc: "AMD e Intel" },
                { label: "Tarjetas Gráficas", desc: "NVIDIA y AMD" },
                { label: "Memoria RAM", desc: "DDR4 y DDR5" },
                { label: "Almacenamiento", desc: "SSD NVMe" },
              ].map((item) => (
                <div key={item.label} className="bg-white/10 rounded-xl p-4">
                  <h4 className="font-semibold">{item.label}</h4>
                  <p className="text-sm text-blue-100">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Envío Gratis</h3>
              <p className="text-gray-600">En pedidos mayores a {formatPrice(150)} en Quito</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Garantía de 2 Años</h3>
              <p className="text-gray-600">En todos nuestros productos y ensamblajes</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wrench className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Soporte Técnico</h3>
              <p className="text-gray-600">Asesoría gratuita antes y después de tu compra</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
