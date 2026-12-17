import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { CheckSquare, Gem, Gift, LayoutDashboard, LogOut, Menu, Phone, PiggyBank, Users, Wallet } from 'lucide-react';
import { useAuth } from '../context/auth';
import { useData } from '../context/data';
import { overallProgress } from '../lib/finance';
import { Button, Card, Dialog } from './ui';

// Satu daftar menu untuk desktop dan HP. Setiap path harus punya route di App.jsx.
const MENU = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Keuangan', path: '/budget', icon: Wallet },
  { label: 'Tabungan', path: '/nabung', icon: PiggyBank },
  { label: 'Tugas', path: '/tasks', icon: CheckSquare },
  { label: 'Tamu', path: '/guests', icon: Users },
  { label: 'Seserahan', path: '/seserahan', icon: Gift },
  { label: 'Mahar', path: '/mahar', icon: Gem },
  { label: 'Kontak', path: '/contacts', icon: Phone },
];

function MenuLinks({ onNavigate, className }) {
  return (
    <nav className={className}>
      {MENU.map(({ label, path, icon: Icon }) => (
        <NavLink key={path} to={path} end onClick={onNavigate}
          className={({ isActive }) => `flex items-center gap-3 p-3 min-h-11 rounded-xl text-sm font-medium ${isActive ? 'bg-sage-700 text-white' : 'text-sage-900 hover:bg-sage-50'}`}>
          <Icon size={18} aria-hidden="true" /> {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const data = useData();
  const [menuOpen, setMenuOpen] = useState(false);
  const progress = overallProgress(data);

  const logoutButton = (
    <button type="button" onClick={logout} className="flex items-center gap-2 min-h-11 text-red-600 text-sm font-semibold">
      <LogOut size={18} aria-hidden="true" /> Keluar
    </button>
  );

  return (
    <div className="min-h-screen bg-pastel md:flex">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-white border-r border-sage-100 p-4">
        <p className="text-2xl font-serif text-sage-900">Rasyid & Irma Wedding Planner</p>
        <p className="text-sm text-gray-500 mt-1 mb-4">Halo, {user.name}</p>
        <MenuLinks className="flex flex-col gap-1 flex-1" />
        {logoutButton}
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-8 pb-24 md:pb-8 space-y-6">
        {data.status === 'ready' ? (
          <>
            <Card>
              <div className="flex justify-between items-end mb-2">
                <p className="text-lg font-bold text-sage-900">Kesiapan Rencana Wedding</p>
                <span className="text-2xl font-serif text-sage-900">{progress}%</span>
              </div>
              <div role="progressbar" aria-label="Kesiapan" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="w-full bg-sage-100 rounded-full h-3">
                <div className="bg-gold-500 h-3 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
            </Card>
            {children}
          </>
        ) : (
          <Card className="text-center">
            {data.status === 'loading' ? <p className="text-gray-500">Memuat data…</p> : (
              <>
                <p className="text-red-700 mb-3">Data gagal dimuat. Periksa koneksi internet.</p>
                <Button onClick={data.retry}>Coba lagi</Button>
                <div className="flex justify-center mt-2">{logoutButton}</div>
              </>
            )}
          </Card>
        )}
      </main>

      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 p-3 flex justify-center z-40">
        <Button onClick={() => setMenuOpen(true)} className="flex items-center gap-2"><Menu size={18} aria-hidden="true" /> Menu</Button>
      </div>
      {menuOpen && (
        <Dialog label="Menu navigasi" onClose={() => setMenuOpen(false)}>
          <MenuLinks onNavigate={() => setMenuOpen(false)} className="grid grid-cols-2 gap-2" />
          <div className="flex justify-between items-center mt-4">
            {logoutButton}
            <Button variant="secondary" onClick={() => setMenuOpen(false)}>Tutup</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
