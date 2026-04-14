import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/repositories";
import { formatPrice, getStockLabel } from "@/lib/utils";
import { Monitor, Shield, Truck, Wrench, ChevronRight, ArrowLeft } from "lucide-react";
import ReviewsSection from "@/components/reviews-section";
import { ProductActions } from "@/components/products/product-actions";
import { AddToCartButton } from "@/components/products/add-to-cart-button";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const buildableCategories = [
    "workstations", 
    "gaming-pc", 
    "office-pc", 
    "personal-pc", 
    "procesadores", 
    "placas-base", 
    "memorias-ram", 
    "tarjetas-graficas", 
    "almacenamiento", 
    "fuentes-poder", 
    "gabinetes", 
    "refrigeracion"
  ];
  
  const isBuildable = product.categorySlug ? buildableCategories.includes(product.categorySlug) : false;

  return (
    <div className="bg-gray-50 min-h-screen py-8 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link href="/" className="hover:text-gray-900 transition">Inicio</Link>
          <ChevronRight className="h-4 w-4" />
          <Link href="/products" className="hover:text-gray-900 transition">Productos</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900">{product.name}</span>
        </nav>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-8 p-8">
            <div className="aspect-square bg-gray-100 rounded-xl flex items-center justify-center">
              <Monitor className="h-48 w-48 text-gray-300" />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
              
              <p className="text-3xl font-bold text-gray-900 mb-4">
                {formatPrice(product.price)}
              </p>

              <p className="text-gray-600 mb-6">{product.description}</p>

              <div className="flex items-center gap-2 mb-6">
                {(() => {
                  const stock = getStockLabel(product.stock);
                  return (
                    <>
                      <div className={`w-3 h-3 rounded-full ${product.stock > 0 ? "bg-green-500" : "bg-red-500"}`}></div>
                      <span className={`font-medium ${product.stock > 0 ? "text-green-600" : "text-red-600"}`}>
                        {stock.label}
                      </span>
                    </>
                  );
                })()}
              </div>

              <div className="space-y-4">
                <AddToCartButton product={product} />
                
                <div className={`grid ${isBuildable ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                  <ProductActions product={product} />
                  {isBuildable && (
                    <Link
                      href="/build"
                      className="flex-1 border-2 border-blue-600 text-blue-600 py-2 px-4 rounded-xl font-semibold hover:bg-blue-50 transition text-center flex items-center justify-center text-base"
                    >
                      Armar PC Similar
                    </Link>
                  )}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t grid grid-cols-3 gap-4">
                <div className="text-center">
                  <Truck className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Envío Gratis</p>
                </div>
                <div className="text-center">
                  <Wrench className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Ensamblaje Incluido</p>
                </div>
                <div className="text-center">
                  <Shield className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Garantía 2 Años</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t p-8">
            <ReviewsSection productId={product.id} />
          </div>

          <div className="border-t p-8">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver a productos
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
