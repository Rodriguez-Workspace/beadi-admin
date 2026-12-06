import { Eye, MessageCircle, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchAdminOrders, formatPEN, updateOrderStatus } from '../lib/api';
import type { Order, OrderStatus } from '../types';

const STATUSES: OrderStatus[] = [
  'PENDIENTE',
  'CONFIRMADO',
  'EN_PREPARACION',
  'ENVIADO',
  'ENTREGADO',
  'CANCELADO',
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  PENDIENTE: 'bg-amber-100 text-amber-800',
  CONFIRMADO: 'bg-blue-100 text-blue-800',
  EN_PREPARACION: 'bg-purple-100 text-purple-800',
  ENVIADO: 'bg-cyan-100 text-cyan-800',
  ENTREGADO: 'bg-emerald-100 text-emerald-800',
  CANCELADO: 'bg-rose-100 text-rose-800',
};

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);
  const [restoreStock, setRestoreStock] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetchAdminOrders({ status: statusFilter, q: search })
      .then((list) => {
        setOrders(list);
        if (selected) {
          const updated = list.find((o) => o.id === selected.id) || null;
          setSelected(updated);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [statusFilter, search]);

  const handleChangeStatus = async (orderId: number, nextStatus: OrderStatus) => {
    setStatusError('');
    try {
      await updateOrderStatus(orderId, nextStatus, nextStatus === 'CANCELADO' && restoreStock);
      load();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'No se pudo cambiar el estado.');
    }
  };

  const customerWhatsappUrl = (order: Order) => {
    const digits = order.customerPhone.replace(/[^\d]/g, '');
    if (!digits) return null;
    const msg = `¡Hola ${order.customerName}! Te escribimos de beadi sobre tu pedido ${order.orderNumber} (Total ${formatPEN(order.total)}).`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1E2421]">
          Pedidos y Ventas WhatsApp
        </h1>
        <p className="text-sm text-neutral-600">
          Revisa los resúmenes enviados por tus clientes, actualiza su estado o restaura stock al
          cancelar.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            maxLength={80}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código (#BD-...), cliente o teléfono..."
            className="w-full rounded-full border border-neutral-200 bg-[#F4F1EC] py-2 pr-4 pl-10 text-sm outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-neutral-200 bg-[#F4F1EC] px-4 py-2 text-sm font-medium outline-none"
        >
          <option value="">Todos los estados</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Lista móvil en tarjetas */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-neutral-500">
            Cargando pedidos...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-neutral-500">
            No hay pedidos registrados con ese filtro.
          </div>
        ) : (
          orders.map((order) => {
            const waLink = customerWhatsappUrl(order);
            return (
              <div key={order.id} className="rounded-2xl bg-white p-4 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#1E2421]">{order.orderNumber}</p>
                    <p className="truncate text-sm font-bold">{order.customerName}</p>
                    <p className="truncate text-xs text-neutral-500">
                      {order.customerPhone || 'Sin teléfono'} · {order.shippingAddress || 'Sin dirección'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      STATUS_BADGE[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <p className="line-clamp-2 text-xs text-neutral-600">
                  {order.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                </p>

                <div className="flex items-center justify-between border-t border-neutral-100 pt-2.5">
                  <span className="text-base font-extrabold text-[#B81D13]">
                    {formatPEN(order.total)}
                  </span>

                  <div className="flex items-center gap-2">
                    {waLink && (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#25D366]/15 px-3 py-1.5 text-xs font-bold text-[#128C7E]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setStatusError('');
                        setSelected(order);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#2E5339] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Eye className="h-3.5 w-3.5" /> Detalle
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tabla desktop */}
      <div className="hidden overflow-hidden rounded-2xl bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#1F3B28]/5 text-xs uppercase text-neutral-600">
              <tr>
                <th className="px-4 py-3">Orden</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Productos</th>
                <th className="px-4 py-3">Total (S/)</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                    Cargando pedidos...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                    No hay pedidos registrados con ese filtro.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const waLink = customerWhatsappUrl(order);
                  return (
                    <tr key={order.id} className="hover:bg-neutral-50/70">
                      <td className="px-4 py-3 font-bold text-[#1E2421]">
                        {order.orderNumber}
                        <span className="block text-[11px] font-normal text-neutral-400">
                          {order.createdAt.slice(0, 16)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold">{order.customerName}</p>
                        <p className="text-xs text-neutral-500">
                          {order.customerPhone || 'Sin teléfono'} ·{' '}
                          {order.shippingAddress || 'Sin dirección'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-600">
                        {order.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-[#B81D13]">
                        {formatPEN(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            STATUS_BADGE[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {waLink && (
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noreferrer"
                              title="Escribir por WhatsApp"
                              className="rounded-lg bg-[#25D366]/15 p-2 text-[#128C7E] hover:bg-[#25D366] hover:text-white"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setStatusError('');
                              setSelected(order);
                            }}
                            className="rounded-lg bg-neutral-100 p-2 text-neutral-700 hover:bg-[#2E5339] hover:text-white"
                            title="Ver detalle"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detalle de Pedido */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4">
          <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#B81D13]">
                  Pedido {selected.orderNumber}
                </h2>
                <p className="text-xs text-neutral-500">Registrado: {selected.createdAt}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full bg-neutral-100 p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="rounded-2xl bg-[#F4F1EC] p-4 space-y-1">
                <p>
                  <strong>Cliente:</strong> {selected.customerName}
                </p>
                <p>
                  <strong>Teléfono:</strong> {selected.customerPhone || 'No indicado'}
                </p>
                <p>
                  <strong>Entrega / Distrito:</strong> {selected.shippingAddress || 'No indicado'}
                </p>
                {selected.notes && (
                  <p>
                    <strong>Notas:</strong> {selected.notes}
                  </p>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-neutral-500">Ítems</h3>
                <div className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200 px-4">
                  {selected.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-bold">
                          {item.quantity}× {item.productName}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {item.beadSize} · Unitario: {formatPEN(item.unitPrice)}
                        </p>
                      </div>
                      <span className="font-bold text-[#B81D13]">
                        {formatPEN(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between text-base font-extrabold">
                <span>Total del pedido</span>
                <span className="text-[#B81D13]">{formatPEN(selected.total)}</span>
              </div>

              <div className="rounded-2xl border border-neutral-200 p-4 space-y-3">
                <label className="block text-xs font-bold uppercase text-neutral-600">
                  Actualizar estado del pedido
                </label>

                {statusError && (
                  <p className="rounded-xl bg-[#B81D13]/10 px-3 py-2 text-xs font-semibold text-[#B81D13]">
                    {statusError}
                  </p>
                )}

                <select
                  disabled={selected.status === 'CANCELADO'}
                  value={selected.status}
                  onChange={(e) => handleChangeStatus(selected.id, e.target.value as OrderStatus)}
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm font-bold outline-none disabled:opacity-60"
                >
                  {STATUSES.filter(
                    (s) => !(selected.status === 'ENTREGADO' && s === 'CANCELADO')
                  ).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                {selected.status === 'CANCELADO' && (
                  <p className="text-xs font-medium text-neutral-500">
                    Este pedido está cancelado y no admite nuevos cambios de estado.
                  </p>
                )}

                <label className="flex items-center gap-2 text-xs font-medium text-neutral-600">
                  <input
                    type="checkbox"
                    checked={restoreStock}
                    onChange={(e) => setRestoreStock(e.target.checked)}
                    className="accent-[#2E5339]"
                  />
                  Restaurar stock automáticamente si se cambia a CANCELADO
                </label>

                {selected.stockRestored && (
                  <p className="text-xs font-semibold text-emerald-700">
                    ✓ El stock de este pedido ya fue restaurado al inventario.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
