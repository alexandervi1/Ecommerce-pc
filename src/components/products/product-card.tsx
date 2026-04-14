"use client";

import Link from "next/link";
import { formatPrice, getStockLabel } from "@/lib/utils";
import { Monitor, Scale, ShoppingCart } from "lucide-react";
import { useCompare } from "@/components/compare/compare-context";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge, PriceBadge, StockBadge } from "@/components/ui/badge";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice: number | null;
    description: string | null;
    stock: number;
    isFeatured: boolean;
    image: string | null;
    categoryId: string | null;
    category?: { name: string; slug: string } | null;
  };
  viewMode?: "grid" | "list";
}

export function ProductCard({ product, viewMode = "grid" }: ProductCardProps) {
  const { addProduct, removeProduct, isInCompare, canAdd, isCompareMode } = useCompare();
  const inCompare = isInCompare(product.id);

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (inCompare) {
      removeProduct(product.id);
    } else if (canAdd) {
      addProduct({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category?.name || null,
      });
    }
  };

  const stock = getStockLabel(product.stock);
  const discount = product.compareAtPrice 
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const isList = viewMode === "list";

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group flex ${isList ? 'flex-col sm:flex-row' : 'flex-col h-full'}`}>
      <Link href={`/products/${product.slug}`} className={`relative block overflow-hidden ${isList ? 'w-full sm:w-1/3 aspect-[4/3] sm:aspect-square' : 'aspect-[4/3]'}`}>
        {product.image ? (
          <SmartImage 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gray-50 flex items-center justify-center p-8">
            <Monitor className="h-20 w-20 text-gray-200 group-hover:scale-110 transition-transform duration-500" />
          </div>
        )}
        
        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.isFeatured && (
            <Badge variant="info" className="text-[10px] py-0.5 px-2">
              Destacado
            </Badge>
          )}
          <PriceBadge price={product.price} originalPrice={product.compareAtPrice || undefined} className="text-[10px] py-0.5 px-2" />
        </div>
      </Link>

      <div className={`p-5 flex flex-col flex-1 ${isList ? 'sm:justify-center' : ''}`}>
        <div className="flex-1">
          <div className="flex items-center gap-1.5 mb-2">
            {product.category && (
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded">
                {product.category.name}
              </span>
            )}
            <StockBadge stock={product.stock} className="text-[10px] py-0.5 px-2" />
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className={`font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors leading-tight ${isList ? 'text-xl' : 'line-clamp-1'}`}>
              {product.name}
            </h3>
          </Link>
          
          <p className={`text-xs text-gray-400 mb-4 leading-relaxed ${isList ? 'line-clamp-3' : 'line-clamp-2 min-h-[32px]'}`}>
            {product.description}
          </p>
        </div>

        <div className={`${isList ? 'flex items-center justify-between gap-6' : 'mt-auto'}`}>
          <div className={`flex items-baseline gap-2 ${isList ? '' : 'mb-4'}`}>
            <span className={`${isList ? 'text-3xl' : 'text-2xl'} font-black text-gray-900 leading-none`}>
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-sm text-gray-400 line-through font-medium">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          {isCompareMode ? (
            <div className={`${isList ? 'w-48' : 'animate-in slide-in-from-bottom-2 duration-300'}`}>
              <button
                onClick={handleCompareClick}
                disabled={!inCompare && !canAdd}
                className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 border-2 ${
                  inCompare
                    ? "bg-blue-50 text-blue-600 border-blue-200"
                    : canAdd
                    ? "bg-white text-gray-100 border-gray-100 hover:border-blue-600 hover:text-blue-600 hover:bg-blue-50/10 shadow-sm"
                    : "bg-gray-50 text-gray-400 cursor-not-allowed border-gray-100"
                }`}
              >
                <Scale className={`h-4 w-4 ${inCompare ? 'fill-current' : ''}`} />
                {inCompare ? "SELECCIONADO" : canAdd ? "COMPA" : "LLENO"}
              </button>
            </div>
          ) : isList ? (
             <Link href={`/products/${product.slug}`}>
                <button className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-xs hover:bg-blue-700 transition shadow-lg shadow-blue-500/20">
                   VER DETALLES
                </button>
             </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}