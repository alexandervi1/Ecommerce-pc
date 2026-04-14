"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { EmptyState } from "@/components/ui";
import { ShoppingCart, Trash2, Plus, Minus, Monitor, ArrowRight } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";

export default function CartPage() {
  const { items, totalPrice, updateQuantity, removeFromCart } = useCart();

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Carrito de Compras</h1>

        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Tu carrito está vacío"
            description="Explora nuestros productos y encuentra lo que necesitas"
            actionLabel="Ver Productos"
            actionHref="/products"
          />
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-6 border-b last:border-b-0 flex items-center gap-6"
                >
                  <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <Monitor className="h-12 w-12 text-gray-300" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-500">{formatPrice(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-gray-300 rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 text-gray-600 hover:text-gray-900"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="px-4 font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 text-gray-600 hover:text-gray-900"
                        disabled={item.quantity >= item.stock}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <span className="font-bold text-gray-900 w-32 text-right">
                      {formatPrice(item.price * item.quantity)}
                    </span>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-600">Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} artículos)</span>
                <span className="text-2xl font-bold text-gray-900">
                  {formatPrice(totalPrice)}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-6">
                Impuestos y envío calculados en checkout
              </p>
              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition"
              >
                Proceder al Pago
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/products"
                className="block text-center text-gray-600 hover:text-gray-900 mt-4 transition"
              >
                Continuar Comprando
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
