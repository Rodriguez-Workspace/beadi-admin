import { Edit2, Eye, EyeOff, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminCollections,
  fetchAdminProducts,
  formatPEN,
  resolveAssetUrl,
  toggleAdminProduct,
  updateAdminProduct,
  uploadAdminImage,
} from '../lib/api';
import type { Collection, Product } from '../types';

interface ProductFormState {
  name: string;
  description: string;
  price: string;
  discountPercent: string;
  stock: string;
  imageUrl: string;
  collectionId: string;
  beadSize: 'MINI' | 'MIDI';
  productType: 'FIGURE' | 'DIY_KIT' | 'PACK';
  giftAudience: 'KIDS' | 'ADULTS' | 'ALL';
  dimensions: string;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  description: '',
  price: '18.00',
  discountPercent: '0',
  stock: '15',
  imageUrl: '/uploads/seed/corona-navidena.jpg',
  collectionId: '1',
  beadSize: 'MIDI',
  productType: 'FIGURE',
  giftAudience: 'ALL',
  dimensions: '8 cm × 8 cm',
  isBestSeller: false,
  isFeatured: false,
  isActive: true,
};

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..') && /^\/uploads\/[a-zA-Z0-9/_\-.]+$/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [search, setSearch] = useState('');
  const [collectionFilter, setCollectionFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, cols] = await Promise.all([
        fetchAdminProducts({ q: search, collectionId: collectionFilter }),
        fetchAdminCollections(),
      ]);
      setProducts(prods);
      setCollections(cols);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, collectionFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      collectionId: collections[0] ? String(collections[0].id) : '1',
    });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      discountPercent: String(p.discountPercent),
      stock: String(p.stock),
      imageUrl: p.imageUrl,
      collectionId: String(p.collectionId),
      beadSize: p.beadSize,
      productType: p.productType,
      giftAudience: p.giftAudience,
      dimensions: p.dimensions,
      isBestSeller: p.isBestSeller,
      isFeatured: p.isFeatured,
      isActive: p.isActive,
    });
    setError('');
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError('Formato inválido. Solo se permiten imágenes PNG, JPG, WEBP o SVG.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen supera el límite máximo permitido de 5 MB.');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const uploaded = await uploadAdminImage(file);
      setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error subiendo imagen.');
    } finally {
      setUploading(false);
    }
  };

  const numericPrice = Number(form.price) || 0;
  const numericDiscount = Number(form.discountPercent) || 0;
  const computedFinalPrice = Number((numericPrice * (1 - numericDiscount / 100)).toFixed(2));

  const validateForm = (): string | null => {
    const name = form.name.trim();
    const desc = form.description.trim();
    const price = Number(form.price);
    const discount = Number(form.discountPercent);
    const stock = Number(form.stock);

    if (name.length < 2 || name.length > 100) {
      return 'El nombre debe tener entre 2 y 100 caracteres.';
    }
    if (desc.length < 10 || desc.length > 1000) {
      return 'La descripción debe tener entre 10 y 1000 caracteres.';
    }
    if (!Number.isFinite(price) || price < 1 || price > 2000) {
      return 'El precio base debe estar entre S/ 1.00 y S/ 2,000.00.';
    }
    if (!Number.isInteger(discount) || discount < 0 || discount > 80) {
      return 'El descuento debe ser un entero entre 0% y 80%.';
    }
    if (Number((price * (1 - discount / 100)).toFixed(2)) < 1) {
      return 'El precio final con descuento debe ser al menos S/ 1.00.';
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 1000) {
      return 'El stock debe ser un entero entre 0 y 1,000 unidades.';
    }
    if (!isValidImageUrl(form.imageUrl)) {
      return 'Ingresa una URL de imagen válida (/uploads/... o https://...).';
    }
    if (form.dimensions.trim().length > 50) {
      return 'Las dimensiones no pueden superar los 50 caracteres.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError('');
    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      dimensions: form.dimensions.trim(),
      price: Number(form.price),
      discountPercent: Number(form.discountPercent),
      stock: Number(form.stock),
      collectionId: Number(form.collectionId),
    };

    try {
      if (editingId) {
        await updateAdminProduct(editingId, payload);
      } else {
        await createAdminProduct(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: number) => {
    await toggleAdminProduct(id);
    await loadData();
  };

  const handleDelete = (p: Product) => {
    setDeleteError('');
    setDeleteTarget(p);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteAdminProduct(deleteTarget.id);
      const removedName = deleteTarget.name;
      setDeleteTarget(null);
      await loadData();
      setToast(`"${removedName}" eliminado del catálogo`);
      window.setTimeout(() => setToast(null), 2600);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'No se pudo eliminar el producto.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1E2421]">
            Productos Hama Beads
          </h1>
          <p className="text-sm text-neutral-600">
            Administra precios en Soles (S/), stock, descuentos navideños e imágenes.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#B81D13] px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-[#9E190E]"
        >
          <Plus className="h-4 w-4" />
          Nuevo Producto
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 rounded-2xl bg-white p-4 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            maxLength={80}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto..."
            className="w-full rounded-full border border-neutral-200 bg-[#F4F1EC] py-2 pr-4 pl-10 text-sm outline-none focus:border-[#2E5339]"
          />
        </div>

        <select
          value={collectionFilter}
          onChange={(e) => setCollectionFilter(e.target.value)}
          className="rounded-full border border-neutral-200 bg-[#F4F1EC] px-4 py-2 text-sm font-medium outline-none"
        >
          <option value="">Todas las colecciones</option>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Lista móvil en tarjetas */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-neutral-500">
            Cargando productos...
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-neutral-500">
            No se encontraron productos.
          </div>
        ) : (
          products.map((p) => (
            <div key={p.id} className="rounded-2xl bg-white p-4 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={resolveAssetUrl(p.imageUrl)}
                  alt={p.name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover bg-[#B81D13]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#1E2421]">{p.name}</p>
                  <p className="text-xs text-neutral-500">
                    {p.collectionName} · {p.beadSize}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#B81D13]">
                      {formatPEN(p.finalPrice)}
                    </span>
                    {p.discountPercent > 0 && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        -{p.discountPercent}%
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        p.stock <= 10 ? 'bg-amber-100 text-amber-800' : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      Stock: {p.stock}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-neutral-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => handleToggle(p.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {p.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {p.isActive ? 'Activo' : 'Oculto'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-bold text-neutral-700"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="rounded-lg bg-neutral-100 p-1.5 text-neutral-700 hover:bg-[#B81D13] hover:text-white"
                    aria-label="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tabla desktop */}
      <div className="hidden overflow-hidden rounded-2xl bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#1F3B28]/5 text-xs uppercase text-neutral-600">
              <tr>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Colección</th>
                <th className="px-4 py-3">Precio (S/)</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Destacado</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                    Cargando productos...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                    No se encontraron productos.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveAssetUrl(p.imageUrl)}
                          alt={p.name}
                          className="h-12 w-12 rounded-xl object-cover bg-[#B81D13]"
                        />
                        <div>
                          <p className="font-bold text-[#1E2421]">{p.name}</p>
                          <p className="text-xs text-neutral-500">
                            {p.beadSize} · {p.productType}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-neutral-700">{p.collectionName}</td>
                    <td className="px-4 py-3">
                      <span className="font-extrabold text-[#B81D13]">
                        {formatPEN(p.finalPrice)}
                      </span>
                      {p.discountPercent > 0 && (
                        <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          -{p.discountPercent}%
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          p.stock <= 10
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-neutral-100 text-neutral-800'
                        }`}
                      >
                        {p.stock} u.
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.isBestSeller && (
                        <span className="rounded-full bg-[#F4A968]/30 px-2.5 py-0.5 font-bold text-[#8E170D]">
                          Más Vendido
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggle(p.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          p.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {p.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        {p.isActive ? 'Activo' : 'Oculto'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg bg-neutral-100 p-2 text-neutral-700 hover:bg-[#2E5339] hover:text-white"
                          title="Editar"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="rounded-lg bg-neutral-100 p-2 text-neutral-700 hover:bg-[#B81D13] hover:text-white"
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear / Editar */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-4">
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl sm:rounded-[28px] sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#B81D13]">
                {editingId ? 'Editar Producto' : 'Nuevo Producto Hama Beads'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full bg-neutral-100 p-2 hover:bg-neutral-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-[#B81D13]/10 px-4 py-2.5 text-sm font-semibold text-[#B81D13]">
                {error}
              </div>
            )}

            <form noValidate onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Nombre del producto *
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none focus:border-[#B81D13]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Descripción * (10–1000 caracteres)
                </label>
                <textarea
                  required
                  minLength={10}
                  maxLength={1000}
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none focus:border-[#B81D13]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Precio base (S/ 1 – 2000) *
                </label>
                <input
                  required
                  type="number"
                  step="0.10"
                  min="1"
                  max="2000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none"
                />
                <p className="mt-1 text-xs font-semibold text-[#2E5339]">
                  Precio final en tienda: {formatPEN(Math.max(0, computedFinalPrice))}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                    % Descuento (0–80)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    value={form.discountPercent}
                    onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                    className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                    Stock (0–1000) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    max="1000"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Colección *
                </label>
                <select
                  value={form.collectionId}
                  onChange={(e) => setForm({ ...form, collectionId: e.target.value })}
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none"
                >
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.icon} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Tamaño Hama Bead
                </label>
                <select
                  value={form.beadSize}
                  onChange={(e) =>
                    setForm({ ...form, beadSize: e.target.value as 'MINI' | 'MIDI' })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="MIDI">Midi 5mm</option>
                  <option value="MINI">Mini 2.6mm</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Tipo de producto
                </label>
                <select
                  value={form.productType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      productType: e.target.value as 'FIGURE' | 'DIY_KIT' | 'PACK',
                    })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="FIGURE">Figura Terminada</option>
                  <option value="DIY_KIT">Kit DIY</option>
                  <option value="PACK">Pack Navideño</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Público regalo
                </label>
                <select
                  value={form.giftAudience}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      giftAudience: e.target.value as 'KIDS' | 'ADULTS' | 'ALL',
                    })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="ALL">Para Todos</option>
                  <option value="KIDS">Niños y Fans</option>
                  <option value="ADULTS">Adultos / Hogar</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Dimensiones
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                  placeholder="Ej. 9 cm × 9 cm"
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm outline-none"
                />
              </div>

              <div className="sm:col-span-2 rounded-2xl border border-dashed border-neutral-300 bg-[#F4F1EC]/70 p-4">
                <label className="mb-2 block text-xs font-bold uppercase text-neutral-600">
                  Imagen del producto * (máx. 5 MB)
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <img
                    src={resolveAssetUrl(form.imageUrl)}
                    alt="Preview"
                    className="h-20 w-20 rounded-xl object-cover bg-[#B81D13]"
                  />
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#2E5339] px-4 py-2 text-xs font-bold text-white hover:bg-[#1F3B28]">
                      <Upload className="h-3.5 w-3.5" />
                      {uploading ? 'Subiendo...' : 'Subir imagen desde tu PC'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      required
                      type="text"
                      maxLength={350}
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="/uploads/..."
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 sm:col-span-2">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                    className="accent-[#B81D13]"
                  />
                  Mostrar en Más Vendidos
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="accent-[#B81D13]"
                  />
                  Destacado en Sugerencias
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="accent-[#2E5339]"
                  />
                  Visible en tienda
                </label>
              </div>

              <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#B81D13] px-7 py-2.5 text-sm font-bold text-white shadow hover:bg-[#9E190E] disabled:opacity-60"
                >
                  {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Crear producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Eliminar producto"
        description={`¿Seguro que deseas eliminar "${deleteTarget?.name || ''}" del catálogo? Esta acción no se puede deshacer.`}
        confirmLabel="Sí, eliminar"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteTarget(null);
          setDeleteError('');
        }}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full bg-[#1F3B28] px-5 py-3 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
