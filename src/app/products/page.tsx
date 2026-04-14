import Link from "next/link";
import { getProducts, getCategories } from "@/lib/repositories";
import { EmptyState } from "@/components/ui";
import { Monitor, Filter, Grid, List } from "lucide-react";
import { ProductCatalogue } from "@/components/products/product-catalogue";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="bg-gray-50 min-h-screen pb-24">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Productos</h1>
          <p className="mt-2 text-gray-600">
            Encuentra las mejores computadoras y componentes para tu setup
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProductCatalogue products={products} categories={categories} />
      </div>
    </div>
  );
}
