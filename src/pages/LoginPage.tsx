import { Lock } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (admin) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Credenciales incorrectas.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#B81D13] via-[#9E160D] to-[#1F3B28] p-4">
      <div className="w-full max-w-md rounded-[32px] bg-white p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/beadi-logo.png"
            alt="beadi"
            className="h-24 w-auto object-contain"
          />
          <span className="mt-2 inline-block rounded-full bg-[#F4F1EC] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#2E5339]">
            Panel de Administración
          </span>
          <p className="mt-2 text-sm text-neutral-500">
            Administra catálogo de Hama Beads y pedidos de WhatsApp
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl bg-[#B81D13]/10 px-4 py-3 text-sm font-semibold text-[#B81D13]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
              Correo de administrador
            </label>
            <input
              required
              type="email"
              autoComplete="off"
              placeholder="Ingresa tu correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-neutral-200 bg-[#F4F1EC] px-4 py-3 text-sm outline-none focus:border-[#B81D13]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
              Contraseña
            </label>
            <input
              required
              type="password"
              autoComplete="new-password"
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-neutral-200 bg-[#F4F1EC] px-4 py-3 text-sm outline-none focus:border-[#B81D13]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2E5339] px-6 py-3.5 text-sm font-extrabold text-white shadow transition hover:bg-[#1F3B28] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {submitting ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>

      </div>
    </div>
  );
}
