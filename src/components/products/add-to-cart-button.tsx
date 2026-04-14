"use client";

import { useCart } from "@/components/cart/cart-context";
import { ShoppingCart, Check } from "lucide-react";
import { useState } from "react";

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    price: number;
    image: string | null;
    stock: number;
  };
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addToCart } = useCart();
  const [agregado, setAgregado] = useState(false);

  const handleClick = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
    });
    setAgregado(true);
    setTimeout(() => setAgregado(false), 2000);
  };

  return (
    <button
      onClick={handleClick}
      disabled={product.stock === 0}
      className={`w-full py-4 px-6 rounded-xl font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
        agregado
          ? "bg-green-600 text-white hover:bg-green-700"
          : "bg-blue-600 text-white hover:bg-blue-700"
      }`}
    >
      {agregado ? (
        <>
          <Check className="h-5 w-5" />
          ¡Agregado!
        </>
      ) : (
        <>
          <ShoppingCart className="h-5 w-5" />
          {product.stock > 0 ? "Agregar al Carrito" : "Agotado"}
        </>
      )}
    </button>
  );
}
