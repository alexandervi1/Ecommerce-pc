"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { 
  Package, ShoppingCart, DollarSign, Users, 
  TrendingUp, TrendingDown, AlertTriangle,
  ArrowRight, ShoppingBag, Activity, Settings
} from "lucide-react";
import { Card, Badge, Button } from "@/components/ui";
import { formatPrice } from "@/lib/utils";
import { adminApi } from "@/lib/api";

interface AnalyticsData {
  overview: {
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    totalCustomers: number;
    revenueChange: number;
  };
  ordersByStatus: { status: string; count: number }[];
  topProducts: { id: string; name: string; image: string; totalSold: number; totalRevenue: number }[];
  dailySales: { date: string; orders: number; revenue: number }[];
  lowStockProducts: { id: string; name: string; stock: number }[];
  period: number;
}

export default function AdminDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(30);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminApi.analytics.get(period) as AnalyticsData;
      setData(result);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="p-8 bg-white rounded-2xl shadow-sm border text-center max-w-md">
          <div className="bg-red-100 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error de acceso</h2>
          <p className="text-gray-600 mb-6">No pudimos cargar los datos del panel. Verifica que tengas permisos de administrador e intenta de nuevo.</p>
          <Button onClick={() => window.location.reload()} variant="primary">
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Resumen de tu tienda</p>
            </div>
            <select
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value={7}>Últimos 7 días</option>
              <option value={30}>Últimos 30 días</option>
              <option value={90}>Últimos 90 días</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pedidos</p>
                <p className="text-2xl font-bold text-gray-900">{data.overview.totalOrders}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <ShoppingBag className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ingresos</p>
                <p className="text-2xl font-bold text-gray-900">{formatPrice(data.overview.totalRevenue)}</p>
                <div className={`flex items-center gap-1 text-sm ${data.overview.revenueChange >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {data.overview.revenueChange >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  {Math.abs(data.overview.revenueChange)}% vs período anterior
                </div>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ticket Promedio</p>
                <p className="text-2xl font-bold text-gray-900">{formatPrice(data.overview.averageOrderValue)}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Clientes</p>
                <p className="text-2xl font-bold text-gray-900">{data.overview.totalCustomers}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Users className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </Card>
        </div>

        {data.lowStockProducts.length > 0 && (
          <Card className="mb-8 border-l-4 border-orange-500">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Alerta de Stock Bajo</h3>
                <p className="text-sm text-gray-500">{data.lowStockProducts.length} productos con stock bajo</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.lowStockProducts.slice(0, 5).map((product) => (
                <Badge key={product.id} variant="warning">
                  {product.name}: {product.stock} unidades
                </Badge>
              ))}
              {data.lowStockProducts.length > 5 && (
                <Link href="/admin/products" className="text-sm text-blue-600 hover:underline">
                  Ver todos ({data.lowStockProducts.length})
                </Link>
              )}
            </div>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card padding="none">
              <div className="p-6 border-b flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Productos Más Vendidos</h2>
                <Link href="/admin/products" className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
                  Ver todos <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="divide-y">
                {data.topProducts.length === 0 ? (
                  <p className="p-6 text-center text-gray-500">No hay ventas en este período</p>
                ) : (
                  data.topProducts.slice(0, 5).map((product, index) => (
                    <div key={product.id} className="p-4 flex items-center gap-4">
                      <span className="text-lg font-bold text-gray-300">#{index + 1}</span>
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Package className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-500">{product.totalSold} vendidos</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{formatPrice(product.totalRevenue)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
              <div className="space-y-2">
                <Link href="/admin/products" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                  <Package className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Nuevo Producto</span>
                </Link>
                <Link href="/admin/orders" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                  <ShoppingCart className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Ver Pedidos</span>
                </Link>
                <Link href="/admin/users" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                  <Users className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Gestionar Usuarios</span>
                </Link>
                <Link href="/admin/analytics" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                  <Activity className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Ver Analytics</span>
                </Link>
                <Link href="/admin/settings" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                  <Settings className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Configuración</span>
                </Link>
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Pedidos por Estado</h2>
              <div className="space-y-3">
                {data.ordersByStatus.map((item) => {
                  const variant: "success" | "info" | "warning" | "error" | "default" = 
                    item.status === "DELIVERED" ? "success" :
                    item.status === "SHIPPED" ? "info" :
                    item.status === "PENDING" ? "warning" :
                    item.status === "CANCELLED" ? "error" : "default";
                  return (
                    <div key={item.status} className="flex items-center justify-between">
                      <Badge variant={variant}>{item.status}</Badge>
                      <span className="font-medium text-gray-900">{item.count}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}