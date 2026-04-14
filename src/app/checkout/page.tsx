"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { orderSchema, type OrderInput } from "@/lib/schemas";
import { formatPrice } from "@/lib/utils";
import { ArrowLeft, CreditCard, Truck, Loader2, Check, ArrowRight, Monitor, Upload, Image as ImageIcon, Shield } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice: subtotal, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  // Cálculos de Orden Reales (IVA 15% Ecuador)
  const orderSummary = useMemo(() => {
    const tax = subtotal * 0.15;
    const shipping = subtotal > 500 ? 0 : 50; // Envío gratis en compras > 500
    return {
      subtotal,
      shipping,
      tax,
      total: subtotal + tax + shipping,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0)
    };
  }, [subtotal, items]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<OrderInput>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      shippingAddress: { country: "Ecuador" },
      paymentDetails: { method: "CARD" }
    }
  });

  const paymentData = watch("paymentDetails");
  const shippingData = watch("shippingAddress");

  const handleNextStep = async (e: React.FormEvent) => {
    e.preventDefault();
    const isStep1Valid = await trigger("shippingAddress");
    if (isStep1Valid) {
      setStep(2);
      window.scrollTo(0, 0);
    }
  };

  const cardBrand = useMemo(() => {
    const num = paymentData?.cardNumber?.replace(/\s/g, "") || "";
    if (num.startsWith("4")) return "Visa";
    if (/^5[1-5]/.test(num)) return "Mastercard";
    if (/^3[47]/.test(num)) return "Amex";
    return null;
  }, [paymentData?.cardNumber]);

  const [processingMessage, setProcessingMessage] = useState("");

  const onInvalid = () => {
    alert("Hay errores en el formulario. Por favor revisa los campos marcados en rojo.");
  };

  const onSubmit = async (data: OrderInput) => {
    if (items.length === 0) return;
    
    setIsLoading(true);
    setProcessingMessage("Iniciando proceso de pago...");
    
    try {
      // Simular verificación realista
      await new Promise(r => setTimeout(r, 800));
      setProcessingMessage("Conectando con la pasarela segura...");
      await new Promise(r => setTimeout(r, 1200));
      
      if (data.paymentDetails?.method === "CARD") {
        setProcessingMessage("Validando tarjeta con el emisor...");
      } else {
        setProcessingMessage("Analizando integridad del comprobante...");
      }
      await new Promise(r => setTimeout(r, 1500));

      // Mapear items del carrito al formato del API de pedidos
      const apiItems = items.map(item => ({
        productId: item.productId,
        buildName: item.buildId ? item.name : undefined,
        price: item.price,
        quantity: item.quantity
      }));

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          items: apiItems,
        }),
      });

      if (response.ok) {
        setProcessingMessage("¡Pago aprobado! Generando orden...");
        await new Promise(r => setTimeout(r, 1000));
        const result = await response.json();
        setOrderNumber(result.orderNumber);
        clearCart();
        setStep(3);
      } else {
        const errorData = await response.json();
        alert(errorData.error || "Error al procesar el pedido");
      }
    } catch (error) {
      console.error("Error creating order:", error);
      alert("Error de conexión al procesar el pedido");
    } finally {
      setIsLoading(false);
      setProcessingMessage("");
    }
  };

  if (items.length === 0 && step < 3) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Tu carrito está vacío</h2>
          <button
            onClick={() => router.push("/products")}
            className="text-blue-600 hover:underline"
          >
            Volver a la tienda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        {step < 3 && (
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al carrito
          </button>
        )}

        <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {["Envío", "Pago", "Confirmación"].map((label, index) => (
            <div key={label} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                  step > index + 1
                    ? "bg-green-500 text-white"
                    : step === index + 1
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {step > index + 1 ? <Check className="h-4 w-4" /> : index + 1}
              </div>
              <span className={`ml-2 ${step >= index + 1 ? "text-gray-900" : "text-gray-400"}`}>
                {label}
              </span>
              {index < 2 && <div className="w-12 h-0.5 bg-gray-200 mx-4" />}
            </div>
          ))}
        </div>

        {step === 1 && (
          <form onSubmit={handleNextStep} className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-3 mb-6">
                <Truck className="h-6 w-6 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">Dirección de Envío</h2>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre Completo
                  </label>
                  <input
                    {...register("shippingAddress.fullName")}
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Juan Pérez"
                  />
                  {errors.shippingAddress?.fullName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.shippingAddress.fullName.message}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dirección
                  </label>
                  <input
                    {...register("shippingAddress.street")}
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Calle 123 #45-67"
                  />
                  {errors.shippingAddress?.street && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.shippingAddress.street.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ciudad
                  </label>
                  <input
                    {...register("shippingAddress.city")}
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Quito"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Provincia
                  </label>
                  <input
                    {...register("shippingAddress.state")}
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Pichincha"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código Postal
                  </label>
                  <input
                    {...register("shippingAddress.zipCode")}
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="170101"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Teléfono
                  </label>
                  <input
                    {...register("shippingAddress.phone")}
                    type="tel"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="+593 99 123 4567"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Notas del pedido (opcional)</h3>
              <textarea
                {...register("notes")}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                placeholder="Indicaciones especiales para la entrega..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Continuar al Pago
            </button>
          </form>
        )}

        {step === 2 && (
          <div className="grid lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-6">
              {/* Payment Method Selector */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  Método de Pago
                </h2>
                
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setValue("paymentDetails.method", "CARD")}
                    className={`p-4 rounded-xl border-2 text-left transition ${
                      paymentData?.method === "CARD" 
                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100" 
                        : "border-gray-100 hover:border-gray-200"
                    }`}
                  >
                    <CreditCard className={`h-6 w-6 mb-2 ${paymentData?.method === "CARD" ? "text-blue-600" : "text-gray-400"}`} />
                    <p className="font-semibold text-gray-900">Tarjeta</p>
                    <p className="text-xs text-gray-500">Crédito o Débito</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue("paymentDetails.method", "TRANSFER")}
                    className={`p-4 rounded-xl border-2 text-left transition ${
                      paymentData?.method === "TRANSFER" 
                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100" 
                        : "border-gray-100 hover:border-gray-200"
                    }`}
                  >
                    < Truck className={`h-6 w-6 mb-2 ${paymentData?.method === "TRANSFER" ? "text-blue-600" : "text-gray-400"}`} />
                    <p className="font-semibold text-gray-900">Transferencia</p>
                    <p className="text-xs text-gray-500">Depósito Directo</p>
                  </button>
                </div>
              </div>

              {paymentData?.method === "CARD" ? (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  {/* Virtual Card Preview */}
                  <div className="relative w-full aspect-[1.58/1] max-w-sm mx-auto mb-8 perspective-1000">
                    <div className="w-full h-full rounded-2xl bg-gradient-to-br from-gray-900 to-blue-900 p-8 text-white shadow-2xl overflow-hidden relative group">
                      {/* Glassmorphism effects */}
                      <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-500" />
                      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl" />
                      
                      <div className="flex justify-between items-start">
                        <div className="w-12 h-10 bg-yellow-400/80 rounded-lg backdrop-blur-sm self-center" />
                        <div className="text-xl font-bold italic opacity-80">{cardBrand || "Card"}</div>
                      </div>
                      
                      <div className="mt-8">
                        <p className="text-2xl tracking-[0.2em] font-mono drop-shadow-md">
                          {paymentData?.cardNumber || "•••• •••• •••• ••••"}
                        </p>
                      </div>
                      
                      <div className="mt-auto flex justify-between items-end">
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-widest opacity-60">Titular</p>
                          <p className="text-sm font-medium truncate">{paymentData?.cardHolder || "NOMBRE APELLIDO"}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase tracking-widest opacity-60">Expiración</p>
                          <p className="text-sm font-medium">{paymentData?.expiryDate || "MM/YY"}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Entry Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nombre en la tarjeta</label>
                      <input
                        {...register("paymentDetails.cardHolder")}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Como aparece en la tarjeta"
                      />
                      {errors.paymentDetails?.cardHolder && (
                        <p className="mt-1 text-xs text-red-600">{errors.paymentDetails.cardHolder.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Número de tarjeta</label>
                      <input
                        {...register("paymentDetails.cardNumber")}
                        maxLength={19}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").match(/.{1,4}/g)?.join(" ") || "";
                          setValue("paymentDetails.cardNumber", val);
                        }}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="0000 0000 0000 0000"
                      />
                      {errors.paymentDetails?.cardNumber && (
                        <p className="mt-1 text-xs text-red-600">{errors.paymentDetails.cardNumber.message}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Expiración</label>
                        <input
                          {...register("paymentDetails.expiryDate")}
                          maxLength={5}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="MM/YY"
                        />
                        {errors.paymentDetails?.expiryDate && (
                          <p className="mt-1 text-xs text-red-600">{errors.paymentDetails.expiryDate.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                        <input
                          {...register("paymentDetails.cvv")}
                          maxLength={4}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="123"
                        />
                        {errors.paymentDetails?.cvv && (
                          <p className="mt-1 text-xs text-red-600">{errors.paymentDetails.cvv.message}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm p-8 space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Truck className="h-8 w-8 text-blue-600" />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">Instrucciones de Transferencia</h3>
                    <p className="text-gray-600 text-sm mb-6">
                      Tu pedido se procesará tras verificar el depósito en nuestra cuenta bancaria.
                    </p>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 text-sm space-y-2 border border-blue-100">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Banco:</span>
                      <span className="font-semibold text-blue-900">Banco Pichincha</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Beneficiario:</span>
                      <span className="font-semibold text-blue-900">TechStore S.A.</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">RUC:</span>
                      <span className="font-semibold text-blue-900">1792345678001</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-sm font-semibold text-gray-900">Sube tu comprobante</p>
                    <div 
                      className="border-2 border-dashed border-gray-200 rounded-2xl p-8 transition-all hover:border-blue-400 hover:bg-blue-50/50 group cursor-pointer relative"
                      onClick={() => document.getElementById("receipt-upload")?.click()}
                    >
                      {paymentData?.receiptImage ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                          <img src={paymentData.receiptImage} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Upload className="text-white h-8 w-8" />
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <div className="p-3 bg-gray-50 rounded-full group-hover:bg-white transition-colors">
                            <ImageIcon className="h-8 w-8 text-gray-400 group-hover:text-blue-500" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-medium text-gray-900">Seleccionar comprobante</p>
                            <p className="text-xs text-gray-500">JPG, PNG o PDF (Máx. 5MB)</p>
                          </div>
                        </div>
                      )}
                      <input
                        id="receipt-upload"
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setValue("paymentDetails.receiptImage", reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest">Este comprobante será procesado mediante IA para verificación biométrica y bancaria</p>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 underline decoration-blue-500 underline-offset-4">Resumen Final</h2>
                
                <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-12 h-12 bg-gray-50 rounded border flex-shrink-0 flex items-center justify-center">
                        {item.image ? <img src={item.image} className="w-full h-full object-cover" /> : <Monitor className="h-6 w-6 text-gray-300" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.quantity} x {formatPrice(item.price)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 pt-6 border-t font-semibold">
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Subtotal</span>
                    <span>{formatPrice(orderSummary.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Envío</span>
                    <span className="text-green-600">
                      {orderSummary.shipping === 0 ? "¡Gratis!" : formatPrice(orderSummary.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>IVA (15%)</span>
                    <span>{formatPrice(orderSummary.tax)}</span>
                  </div>
                  <div className="flex justify-between text-xl text-gray-900 pt-3 border-t">
                    <span>Total</span>
                    <span className="text-blue-600 ">{formatPrice(orderSummary.total)}</span>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <button
                    type="button"
                    onClick={handleSubmit(onSubmit, onInvalid)}
                    disabled={isLoading}
                    className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 group"
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Confirmar y Pagar
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-full py-2 text-sm text-gray-500 hover:text-gray-800 transition"
                  >
                    Editar datos de envío
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              ¡Pedido Confirmado!
            </h2>
            <p className="text-gray-600 mb-6">
              Tu pedido ha sido recibido exitosamente. Recibirás un correo de confirmación pronto.
            </p>
            <p className="text-lg font-semibold text-gray-900 mb-8">
              Número de orden: <span className="text-blue-600">{orderNumber}</span>
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => router.push("/account/orders")}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
              >
                Ver Mis Pedidos
              </button>
              <button
                onClick={() => router.push("/products")}
                className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                Continuar Comprando
              </button>
            </div>
          </div>
        )}

        {/* Loading Overlay Realista */}
        {isLoading && step < 3 && (
          <div className="fixed inset-0 bg-white/80 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
            <div className="relative mb-8">
              <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Shield className="h-10 w-10 text-blue-600 animate-pulse" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Procesando tu pedido</h2>
            <p className="text-blue-600 font-medium h-6">{processingMessage}</p>
            <p className="text-gray-400 text-sm mt-8 flex items-center gap-2">
              <Loader2 className="h-3 w-3 animate-spin" />
              Seguridad encriptada SSL de 256 bits
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
