"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, Trash2, ShoppingCart, Package } from "lucide-react";
import { Card, Button, EmptyState, LoadingSpinner } from "@/components/ui";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/components/cart/cart-context";

interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string | null;
  slug: string;
  stock: number;
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const res = await fetch("/api/wishlist");
      const data = await res.json();
      setItems(data);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId: string) => {
    setRemoving(productId);
    try {
      await fetch(`/api/wishlist?productId=${productId}`, { method: "DELETE" });
      setItems(items.filter(item => item.productId !== productId));
    } catch (error) {
      console.error("Error removing from wishlist:", error);
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner text="Cargando wishlist..." />
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Mi Wishlist</h1>
          <p className="text-gray-600">{items.length} producto(s) guardado(s)</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Tu wishlist está vacía"
            description="Guarda productos que te interesen para verlos después"
            actionLabel="Explorar Productos"
            actionHref="/products"
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {items.map((item) => (
              <Card key={item.id} className="flex gap-4">
                <Link href={`/products/${item.slug}`} className="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0">
                  {item.image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <Package className="w-full h-full p-4 text-gray-400" />
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.slug}`}>
                    <h3 className="font-medium text-gray-900 hover:text-blue-600 truncate">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-lg font-bold text-gray-900 mt-1">
                    {formatPrice(item.price)}
                  </p>
                  <p className={`text-sm ${item.stock > 0 ? "text-green-600" : "text-red-600"}`}>
                    {item.stock > 0 ? `${item.stock} disponibles` : "Agotado"}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeFromWishlist(item.productId)}
                    disabled={removing === item.productId}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                  {item.stock > 0 && (
                    <Button
                      size="sm"
                      leftIcon={<ShoppingCart className="h-4 w-4" />}
                      onClick={() => addToCart({
                        productId: item.productId,
                        name: item.name,
                        price: item.price,
                        image: item.image,
                        stock: item.stock,
                      })}
                    >
                      Agregar
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}