import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { query, table } from "@/lib/db";
import { formatPrice, formatDateTime } from "@/lib/utils";
import { TrendingUp, ShoppingBag, Users, DollarSign, Package, Activity, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  // Ventas por día (últimos 30 días)
  const dailySales = await query<{ date: string; orders: number; revenue: number }>(
    `SELECT 
      DATE("createdAt")::text AS date,
      COUNT(*) AS orders,
      COALESCE(SUM(total), 0) AS revenue
     FROM ${table("orders")}
     WHERE "createdAt" >= NOW() - INTERVAL '30 days'
     GROUP BY DATE("createdAt")
     ORDER BY date DESC
     LIMIT 15`
  );

  // Resumen general
  const overview = await query<{
    total_orders: number; total_revenue: number; total_customers: number;
  }>(
    `SELECT
      COUNT(DISTINCT o.id) AS total_orders,
      COALESCE(SUM(o.total), 0) AS total_revenue,
      COUNT(DISTINCT o."userId") AS total_customers
     FROM ${table("orders")} o
     WHERE o."createdAt" >= NOW() - INTERVAL '30 days'`
  );

  // Productos más vendidos
  const topProducts = await query<{ name: string; total_sold: number; total_revenue: number }>(
    `SELECT p.name, SUM(oi.quantity) AS total_sold, SUM(oi.price * oi.quantity) AS total_revenue
     FROM ${table("order_items")} oi
     JOIN ${table("products")} p ON oi."productId" = p.id
     GROUP BY p.name
     ORDER BY total_sold DESC
     LIMIT 5`
  );

  const stats = overview[0] || { total_orders: 0, total_revenue: 0, total_customers: 0 };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-6 w-6" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
                <p className="text-gray-600">Métricas de rendimiento — últimos 30 días</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pedidos (30 días)</p>
                <p className="text-3xl font-bold text-gray-900">{Number(stats.total_orders)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <ShoppingBag className="h-7 w-7 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ingresos (30 días)</p>
                <p className="text-3xl font-bold text-gray-900">{formatPrice(Number(stats.total_revenue))}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <DollarSign className="h-7 w-7 text-green-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Clientes Activos</p>
                <p className="text-3xl font-bold text-gray-900">{Number(stats.total_customers)}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-xl">
                <Users className="h-7 w-7 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Top Productos */}
        <Card>
          <div className="flex items-center gap-2 mb-6">
            <Package className="h-5 w-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900">Productos Más Vendidos</h2>
          </div>
          {topProducts.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Sin ventas en este período</p>
          ) : (
            <div className="divide-y">
              {topProducts.map((p, i) => (
                <div key={i} className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-gray-200">#{i + 1}</span>
                    <div>
                      <p className="font-medium text-gray-900">{p.name}</p>
                      <p className="text-sm text-gray-500">{Number(p.total_sold)} unidades vendidas</p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">{formatPrice(Number(p.total_revenue))}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Ventas por Día */}
        <Card>
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="h-5 w-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900">Ventas Diarias (Últimos Disponibles)</h2>
          </div>
          {dailySales.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Sin datos en este período</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="py-3 text-left font-medium text-gray-600">Fecha</th>
                    <th className="py-3 text-right font-medium text-gray-600">Pedidos</th>
                    <th className="py-3 text-right font-medium text-gray-600">Ingresos</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {dailySales.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="py-3 text-gray-700">{row.date}</td>
                      <td className="py-3 text-right font-medium text-gray-900">{Number(row.orders)}</td>
                      <td className="py-3 text-right font-semibold text-green-700">{formatPrice(Number(row.revenue))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
