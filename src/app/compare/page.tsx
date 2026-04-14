"use client";

import { useCompare } from "@/components/compare/compare-context";
import { formatPrice } from "@/lib/utils";
import { Monitor, X, ArrowLeft, Scale } from "lucide-react";
import Link from "next/link";
import { Button, Card, EmptyState } from "@/components/ui";
import { useEffect, useState } from "react";

interface CompareProductFull {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  description: string | null;
  specifications: Record<string, unknown>;
  category: { name: string } | null;
}

export default function ComparePage() {
  const { products, removeProduct, clearAll } = useCompare();
  const [fullProducts, setFullProducts] = useState<CompareProductFull[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      if (products.length === 0) {
        setFullProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const ids = products.map(p => p.id);
        const res = await fetch(`/api/compare?ids=${ids.join(",")}`);
        if (res.ok) {
          const data = await res.json();
          setFullProducts(data);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [products]);

  if (products.length === 0 && !loading) {
    return (
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link 
              href="/products" 
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver a productos
            </Link>
          </div>

          <EmptyState
            icon={Scale}
            title="No hay productos para comparar"
            description="Agrega productos desde la página de productos para comparar sus características."
            actionLabel="Ver productos"
            actionHref="/products"
          />
        </div>
      </div>
    );
  }

  const allSpecKeys = Array.from(
    new Set(
      fullProducts.flatMap(p => Object.keys(p.specifications || {}))
    )
  );

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link 
              href="/products" 
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition mb-4"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver a productos
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Comparar Productos</h1>
            <p className="text-gray-600 mt-1">
              Compara hasta 4 productos lado a lado
            </p>
          </div>
          {products.length > 0 && (
            <Button variant="outline" onClick={clearAll}>
              Limpiar todo
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${Math.max(fullProducts.length, 1)}, 1fr)` }}>
            {fullProducts.map((product) => (
              <Card key={product.id} className="relative">
                <button
                  onClick={() => removeProduct(product.id)}
                  className="absolute top-2 right-2 p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition z-10"
                  aria-label="Remover producto"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>

                <div className="aspect-square bg-gray-100 flex items-center justify-center mb-4 rounded-lg">
                  <Monitor className="h-24 w-24 text-gray-300" />
                </div>

                <Link href={`/products/${product.slug}`}>
                  <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition line-clamp-2 mb-2">
                    {product.name}
                  </h3>
                </Link>

                <p className="text-sm text-gray-500 mb-2">
                  {product.category?.name || "Sin categoría"}
                </p>

                <div className="mb-4">
                  <span className="text-2xl font-bold text-gray-900">
                    {formatPrice(product.price)}
                  </span>
                  {product.compareAtPrice && (
                    <span className="ml-2 text-sm text-gray-500 line-through">
                      {formatPrice(product.compareAtPrice)}
                    </span>
                  )}
                </div>

                {product.description && (
                  <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                    {product.description}
                  </p>
                )}

                <Link href={`/products/${product.slug}`}>
                  <Button className="w-full">Ver detalles</Button>
                </Link>
              </Card>
            ))}

            {products.length < 4 && (
              <Card className="flex flex-col items-center justify-center border-dashed border-2 border-gray-300 bg-gray-50">
                <Link href="/products" className="text-center p-8">
                  <div className="bg-gray-200 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Scale className="h-6 w-6 text-gray-400" />
                  </div>
                  <p className="text-gray-600 font-medium">Agregar otro producto</p>
                  <p className="text-sm text-gray-500 mt-1">
                    ({products.length}/4 productos)
                  </p>
                </Link>
              </Card>
            )}
          </div>
        )}

        {!loading && fullProducts.length > 0 && allSpecKeys.length > 0 && (
          <div className="mt-8">
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Especificaciones</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700 bg-gray-50">
                        Característica
                      </th>
                      {fullProducts.map((product) => (
                        <th key={product.id} className="py-3 px-4 text-left text-sm font-semibold text-gray-700 bg-gray-50">
                          {product.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allSpecKeys.map((key) => (
                      <tr key={key} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-700">
                          {key}
                        </td>
                        {fullProducts.map((product) => (
                          <td key={product.id} className="py-3 px-4 text-sm text-gray-600">
                            {String(product.specifications[key] ?? "-")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {!loading && fullProducts.length > 0 && allSpecKeys.length === 0 && (
          <div className="mt-8">
            <Card>
              <p className="text-gray-500 text-center py-8">
                No hay especificaciones disponibles para comparar
              </p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}