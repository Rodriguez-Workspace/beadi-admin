import { CheckCircle2, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchAdminSettings, updateAdminSettings } from '../lib/api';
import type { StoreSettings } from '../types';

export function SettingsPage() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchAdminSettings().then(setSettings).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    try {
      const updated = await updateAdminSettings(settings);
      setSettings(updated);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1E2421]">
          Configuración de Tienda y WhatsApp
        </h1>
        <p className="text-sm text-neutral-600">
          Ajusta el número de WhatsApp receptor y los textos visibles en la tienda pública.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-white p-6 shadow-xs sm:p-8">
        {saved && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Configuración guardada correctamente.
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
              Nombre de la tienda
            </label>
            <input
              required
              type="text"
              value={settings.store_name}
              onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
              Eslogan / Subtítulo
            </label>
            <input
              required
              type="text"
              value={settings.store_tagline}
              onChange={(e) => setSettings({ ...settings, store_tagline: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
              Número WhatsApp (solo dígitos, con código país)
            </label>
            <input
              required
              type="text"
              value={settings.whatsapp_number}
              onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
              WhatsApp visible en tienda
            </label>
            <input
              required
              type="text"
              value={settings.whatsapp_display}
              onChange={(e) => setSettings({ ...settings, whatsapp_display: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
            Saludo inicial en mensajes de pedido WhatsApp
          </label>
          <input
            required
            type="text"
            value={settings.whatsapp_greeting}
            onChange={(e) => setSettings({ ...settings, whatsapp_greeting: e.target.value })}
            className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
            Título bloque de ofertas navideñas
          </label>
          <input
            required
            type="text"
            value={settings.promo_title}
            onChange={(e) => setSettings({ ...settings, promo_title: e.target.value })}
            className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
            Descripción bloque de ofertas navideñas
          </label>
          <textarea
            required
            rows={3}
            value={settings.promo_description}
            onChange={(e) => setSettings({ ...settings, promo_description: e.target.value })}
            className="w-full rounded-xl border border-neutral-200 bg-[#F4F1EC] px-4 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#2E5339] px-7 py-3 text-sm font-bold text-white shadow hover:bg-[#1F3B28]"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Guardando...' : 'Guardar Configuración'}
        </button>
      </form>
    </div>
  );
}
