import { AlertTriangle, CheckCircle2, Clock, Coins, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDashboard, formatPEN, resolveAssetUrl } from '../lib/api';
import type { DashboardData, OrderStatus } from '../types';

const STATUS_BADGE: Record<OrderStatus, string> = {
  PENDIENTE: 'bg-amber-100 text-amber-800',
  CONFIRMADO: 'bg-blue-100 text-blue-800',
  EN_PREPARACION: 'bg-purple-100 text-purple-800',
  ENVIADO: 'bg-cyan-100 text-cyan-800',
  ENTREGADO: 'bg-emerald-100 text-emerald-800',
  CANCELADO: 'bg-rose-100 text-rose-800',
};

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-white" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1E2421]">
          Dashboard Navideño beadi
        </h1>
        <p className="text-sm text-neutral-600">
          Resumen de ventas en Soles (PEN), pedidos de WhatsApp e inventario de Hama Beads.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 shadow-xs border border-neutral-200/70">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-bold uppercase">Ingresos Totales</span>
            <Coins className="h-5 w-5 text-[#B81D13]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#B81D13]">
            {formatPEN(data.kpis.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {data.kpis.totalOrders} pedidos registrados
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xs border border-neutral-200/70">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-bold uppercase">Pedidos por Atender</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E2421]">
            {data.kpis.pendingOrders}
          </p>
          <Link to="/pedidos" className="mt-1 inline-block text-xs font-bold text-[#2E5339] hover:underline">
            Gestionar pedidos →
          </Link>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xs border border-neutral-200/70">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-bold uppercase">Pedidos Entregados</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E2421]">
            {data.kpis.completedOrders}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Completados con éxito</p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xs border border-neutral-200/70">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-bold uppercase">Catálogo Activo</span>
            <Package className="h-5 w-5 text-[#2E5339]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E2421]">
            {data.kpis.activeProducts} / {data.kpis.totalProducts}
          </p>
          <p className="mt-1 text-xs text-amber-700 font-semibold">
            {data.kpis.lowStockCount} con stock bajo (≤10)
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Últimos Pedidos */}
        <div className="rounded-2xl bg-white p-6 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#2E5339]">
              Últimos Pedidos por WhatsApp
            </h2>
            <Link to="/pedidos" className="text-xs font-bold text-[#B81D13] hover:underline">
              Ver todos
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                  <th className="pb-2">Orden</th>
                  <th className="pb-2">Cliente</th>
                  <th className="pb-2">Estado</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {data.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 font-bold text-[#1E2421]">{order.orderNumber}</td>
                    <td className="py-3">
                      <p className="font-medium">{order.customerName}</p>
                      {order.customerPhone && (
                        <p className="text-xs text-neutral-500">{order.customerPhone}</p>
                      )}
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          STATUS_BADGE[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-extrabold text-[#B81D13]">
                      {formatPEN(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alertas de Stock Bajo + Top Productos */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <h2 className="font-display text-xl font-bold text-[#1E2421]">
                Stock Bajo (≤ 10)
              </h2>
            </div>

            {data.lowStockProducts.length === 0 ? (
              <p className="text-sm text-neutral-500">Todo el inventario está saludable.</p>
            ) : (
              <div className="space-y-3">
                {data.lowStockProducts.map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <img
                      src={resolveAssetUrl(p.imageUrl)}
                      alt={p.name}
                      className="h-10 w-10 rounded-lg object-cover bg-[#B81D13]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{p.name}</p>
                      <p className="text-xs text-neutral-500">Hama {p.beadSize}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800">
                      {p.stock} u.
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-xs">
            <h2 className="mb-4 font-display text-xl font-bold text-[#2E5339]">
              Más Solicitados
            </h2>
            {data.topProducts.length === 0 ? (
              <p className="text-sm text-neutral-500">Aún no hay ventas registradas.</p>
            ) : (
              <div className="space-y-2.5">
                {data.topProducts.map((item) => (
                  <div key={item.productName} className="flex items-center justify-between text-sm">
                    <span className="truncate pr-2 font-medium">{item.productName}</span>
                    <span className="shrink-0 font-bold text-[#B81D13]">
                      {item.unitsSold} u. ({formatPEN(item.revenue)})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
