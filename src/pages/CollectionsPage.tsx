import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import {
  createAdminCollection,
  deleteAdminCollection,
  fetchAdminCollections,
  updateAdminCollection,
} from '../lib/api';
import type { Collection } from '../types';

export function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🎄');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Collection | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const load = () => {
    fetchAdminCollections().then(setCollections).catch(console.error);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setIcon('🎄');
    setDescription('');
    setSortOrder(String(collections.length + 1));
    setError('');
    setModalOpen(true);
  };

  const openEdit = (c: Collection) => {
    setEditing(c);
    setName(c.name);
    setIcon(c.icon);
    setDescription(c.description);
    setSortOrder(String(c.sortOrder));
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const orderNum = Number(sortOrder);
    if (cleanName.length < 2 || cleanName.length > 60) {
      setError('El nombre debe tener entre 2 y 60 caracteres.');
      return;
    }
    if (!icon.trim() || icon.trim().length > 8) {
      setError('El icono debe tener entre 1 y 8 caracteres.');
      return;
    }
    if (description.trim().length > 240) {
      setError('La descripción no puede superar los 240 caracteres.');
      return;
    }
    if (!Number.isInteger(orderNum) || orderNum < 0 || orderNum > 999) {
      setError('El orden debe ser un número entre 0 y 999.');
      return;
    }

    try {
      const payload = {
        name: cleanName,
        icon: icon.trim(),
        description: description.trim(),
        sortOrder: orderNum,
      };
      if (editing) await updateAdminCollection(editing.id, payload);
      else await createAdminCollection(payload);
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando colección.');
    }
  };

  const handleDelete = (c: Collection) => {
    setDeleteError('');
    setDeleteTarget(c);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteAdminCollection(deleteTarget.id);
      const removedName = deleteTarget.name;
      setDeleteTarget(null);
      load();
      setToast(`Colección "${removedName}" eliminada`);
      window.setTimeout(() => setToast(null), 2600);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'No se pudo eliminar la colección.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1E2421]">
            Colecciones Festivas
          </h1>
          <p className="text-sm text-neutral-600">
            Categorías mostradas en los medallones de la portada navideña.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#B81D13] px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-[#9E190E]"
        >
          <Plus className="h-4 w-4" />
          Nueva Colección
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c) => (
          <div key={c.id} className="flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F1EC] text-2xl">
                  {c.icon}
                </span>
                <span className="rounded-full bg-[#2E5339]/10 px-3 py-1 text-xs font-bold text-[#2E5339]">
                  Orden #{c.sortOrder} · {c.productCount} prod.
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-[#1E2421]">{c.name}</h2>
              <p className="mt-1 text-xs text-neutral-600">{c.description}</p>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-neutral-100 pt-3">
              <button
                type="button"
                onClick={() => openEdit(c)}
                className="inline-flex items-center gap-1 rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-bold hover:bg-[#2E5339] hover:text-white"
              >
                <Edit2 className="h-3.5 w-3.5" /> Editar
              </button>
              <button
                type="button"
                onClick={() => handleDelete(c)}
                className="inline-flex items-center gap-1 rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-bold hover:bg-[#B81D13] hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" /> Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#B81D13]">
                {editing ? 'Editar Colección' : 'Nueva Colección'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full bg-neutral-100 p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mb-3 rounded-xl bg-[#B81D13]/10 p-3 text-xs font-bold text-[#B81D13]">
                {error}
              </div>
            )}

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                    Icono
                  </label>
                  <input
                    required
                    maxLength={8}
                    type="text"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3 py-2.5 text-center text-xl"
                  />
                </div>
                <div className="col-span-3">
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                    Nombre *
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={60}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                  Orden en portada (0–999)
                </label>
                <input
                  type="number"
                  min="0"
                  max="999"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-neutral-300 px-5 py-2 text-sm font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#2E5339] px-6 py-2 text-sm font-bold text-white"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Eliminar colección"
        description={`¿Seguro que deseas eliminar la colección "${deleteTarget?.name || ''}"? Solo se puede eliminar si no tiene productos asociados.`}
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
