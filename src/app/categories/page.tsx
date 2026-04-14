import Link from "next/link";
import { getCategories, getProducts } from "@/lib/repositories";
import { formatPrice } from "@/lib/utils";
import { Monitor } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getCategories();
  const products = await getProducts();

  const productsByCategory = categories.map((cat) => ({
    ...cat,
    products: products.filter((p) => (p as unknown as { categoryId: string }).categoryId === cat.id),
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Categorías</h1>

        <div className="space-y-12">
          {productsByCategory.map((category) => (
            <div key={category.id} className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <Monitor className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{category.name}</h2>
                  {category.description && (
                    <p className="text-gray-500">{category.description}</p>
                  )}
                </div>
              </div>

              {category.products.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {category.products.map((product: unknown) => {
                    const prod = product as { id: string; name: string; slug: string; price: number; compareAtPrice: number | null; image: string | null };
                    return (
                      <Link
                        key={prod.id}
                        href={`/products/${prod.slug}`}
                        className="group"
                      >
                        <div className="bg-gray-100 rounded-lg aspect-square mb-3 overflow-hidden">
                          {prod.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Monitor className="h-12 w-12 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition">
                          {prod.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-lg font-bold text-gray-900">
                            {formatPrice(prod.price)}
                          </span>
                          {prod.compareAtPrice && (
                            <span className="text-sm text-gray-500 line-through">
                              {formatPrice(prod.compareAtPrice)}
                            </span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No hay productos en esta categoría
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}