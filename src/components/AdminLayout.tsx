import {
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { STORE_URL } from '../lib/api';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/productos', label: 'Productos', icon: Package },
  { to: '/colecciones', label: 'Colecciones', icon: FolderTree },
  { to: '/pedidos', label: 'Pedidos WhatsApp', icon: ShoppingCart },
  { to: '/configuracion', label: 'Configuración', icon: Settings },
];

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#1F3B28] text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <Link to="/" className="flex items-center justify-center rounded-xl bg-white px-2.5 py-1.5 shadow">
          <img
            src="/beadi-logo.png"
            alt="beadi"
            className="h-12 w-auto object-contain"
          />
        </Link>
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#FDE6CE]">
            Admin Panel
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-5">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? 'bg-[#B81D13] text-white shadow'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <a
          href={STORE_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-[#FDE6CE] transition hover:bg-white/20"
        >
          Ver tienda beadi
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        <div className="flex items-center justify-between px-2 pt-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{admin?.name}</p>
            <p className="truncate text-[11px] text-white/60">{admin?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Cerrar sesión"
            className="rounded-lg bg-white/10 p-2 text-white/80 hover:bg-[#B81D13] hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#F4F1EC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 md:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex h-[100dvh] md:hidden">
          <div className="h-[100dvh] w-64 shrink-0">{sidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)}>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="m-4 rounded-full bg-white p-2 text-[#1E2421] shadow"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 shadow-xs md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg bg-[#1F3B28] p-2 text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <img src="/beadi-icon.png" alt="beadi" className="h-7 w-7 object-contain" />
            <span className="font-display text-xl font-bold text-[#1E2421]">beadi Admin</span>
          </div>
          <a href={STORE_URL} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#2E5339]">
            Tienda
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
