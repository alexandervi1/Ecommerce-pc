"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { adminApi } from "@/lib/api";
import { Card, Button, Badge, EmptyState, Modal, LoadingSpinner } from "@/components/ui";
import { formatPrice, formatDateTime } from "@/lib/utils";

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  productName: string;
  productImage: string | null;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  userName: string | null;
  userEmail: string;
  userPhone: string | null;
  createdAt: Date;
  shippingAddress: {
    fullName: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string | null;
  };
  notes: string | null;
  items: OrderItem[];
}

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pendiente" },
  { value: "PAID", label: "Pagado" },
  { value: "PROCESSING", label: "Procesando" },
  { value: "SHIPPED", label: "Enviado" },
  { value: "DELIVERED", label: "Entregado" },
  { value: "CANCELLED", label: "Cancelado" },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const data = await adminApi.orders.list(params) as Order[];
      setOrders(data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const openOrderDetails = async (orderId: string) => {
    try {
      const data = await adminApi.orders.get(orderId) as Order;
      setSelectedOrder(data);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Error fetching order details:", error);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!selectedOrder) return;
    setSaving(true);

    try {
      const updatedOrder = await adminApi.orders.updateStatus(selectedOrder.id, newStatus) as Order;
      setSelectedOrder(updatedOrder);
      fetchOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
    } finally {
      setSaving(false);
    }
  };

  const getStatusLabel = (status: string) => 
    STATUS_OPTIONS.find(s => s.value === status)?.label || status;

  const getStatusVariant = (status: string): "success" | "info" | "warning" | "error" | "default" => {
    switch (status) {
      case "DELIVERED": return "success";
      case "SHIPPED": return "info";
      case "PENDING": return "warning";
      case "CANCELLED": return "error";
      default: return "default";
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/admin" className="p-2 hover:bg-gray-100 rounded-lg transition">←</Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestionar Pedidos</h1>
              <p className="text-gray-600">{orders.length} pedidos</p>
            </div>
          </div>

          <div className="flex gap-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Todos los estados</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner text="Cargando pedidos..." />
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="No hay pedidos"
            description="Los pedidos aparecerán cuando se realicen"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} hover>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{order.orderNumber}</h3>
                      <Badge variant={getStatusVariant(order.status)}>
                        {getStatusLabel(order.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      {order.userName || order.userEmail} • {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-900">{formatPrice(Number(order.total))}</p>
                    <Button variant="ghost" size="sm" onClick={() => openOrderDetails(order.id)} className="mt-2">
                      Ver Detalles
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Pedido ${selectedOrder?.orderNumber}`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="text-sm text-gray-500 mb-1">Estado del Pedido</p>
                <p className="font-medium text-gray-900">
                  {getStatusLabel(selectedOrder.status)}
                </p>
              </div>
              <select
                value={selectedOrder.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={saving}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Cliente</h4>
              <p className="text-gray-600">{selectedOrder.userName || "Sin nombre"}</p>
              <p className="text-gray-600">{selectedOrder.userEmail}</p>
              {selectedOrder.userPhone && <p className="text-gray-600">{selectedOrder.userPhone}</p>}
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Dirección de Envío</h4>
              <p className="text-gray-600">
                {selectedOrder.shippingAddress.fullName}<br />
                {selectedOrder.shippingAddress.street}<br />
                {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}
                {selectedOrder.shippingAddress.phone && <><br />Tel: {selectedOrder.shippingAddress.phone}</>}
              </p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Productos</h4>
              <div className="space-y-3">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
{item.productImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                        <ShoppingCart className="h-6 w-6 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.productName}</p>
                      <p className="text-sm text-gray-500">{item.quantity} x {formatPrice(item.price)}</p>
                    </div>
                    <p className="font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 flex justify-between">
              <span className="font-medium text-gray-900">Total</span>
              <span className="text-xl font-bold text-gray-900">{formatPrice(Number(selectedOrder.total))}</span>
            </div>

            {selectedOrder.notes && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Notas</h4>
                <p className="text-gray-600">{selectedOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}