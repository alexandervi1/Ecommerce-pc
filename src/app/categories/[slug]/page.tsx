import Link from "next/link";
import { getCategoryBySlug, getProducts } from "@/lib/repositories";
import { formatPrice } from "@/lib/utils";
import { Monitor } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  
  if (!category) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Categoría no encontrada</h1>
          <Link href="/categories" className="text-blue-600 hover:underline">
            Volver a categorías
          </Link>
        </div>
      </div>
    );
  }

  const products = await getProducts();
  const categoryProducts = products.filter(
    (p) => (p as unknown as { categoryId: string }).categoryId === category.id
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link href="/categories" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Volver a categorías
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
          {category.description && (
            <p className="text-gray-600 mt-2">{category.description}</p>
          )}
        </div>

        {categoryProducts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categoryProducts.map((product) => (
              <ProductCard key={product.id} product={product as any} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Monitor className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No hay productos en esta categoría</p>
          </div>
        )}
      </div>
    </div>
  );
}