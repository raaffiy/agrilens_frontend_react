import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sprout,
  LayoutDashboard,
  Users,
  Trees,
  FileText,
  UserCheck,
  Package,
  ClipboardList,
  Home,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/useApp';

const MENU_BY_ROLE = {
  admin: [
    { to: '/admin/dashboard', label: 'Overview & Aktivitas', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Manajemen Pengguna', icon: Users },
    { to: '/admin/konten', label: 'Module, News & Forum', icon: FileText },
    { to: '/admin/profile', label: 'Profil Admin', icon: UserCheck },
  ],
  seller: [
    { to: '/seller/dashboard', label: 'Ringkasan Seller', icon: LayoutDashboard },
    { to: '/seller/greenhouse', label: 'Greenhouse Saya', icon: Trees },
    { to: '/seller/products', label: 'Produk Tanaman', icon: Package },
    { to: '/seller/orders', label: 'Pesanan & Gate COD', icon: ClipboardList },
    { to: '/seller/profile', label: 'Profil Akun', icon: UserCheck },
  ],
  buyer: [
    { to: '/buyer/orders', label: 'Pesanan Saya', icon: ClipboardList },
    { to: '/buyer/profile', label: 'Profil Akun', icon: UserCheck },
  ],
};

const ROLE_BADGE = {
  admin: 'Administrator',
  seller: 'Seller & Greenhouse',
  buyer: 'Buyer / Pembeli',
};

const DashboardLayout = ({ title, subtitle, actions, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logoutAuth } = useApp();

  const role = user?.role || 'buyer';
  const menuItems = MENU_BY_ROLE[role] || MENU_BY_ROLE.buyer;

  const handleLogout = async () => {
    await logoutAuth();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-[#F7F9F5] text-[#1D2922] flex dashboard-theme">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-[#1D2922]/35 z-[140] xl:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-[150] w-72 bg-white border-r border-[#E7ECE7] p-5 flex flex-col transition-transform duration-300 xl:translate-x-0 xl:sticky xl:top-0 xl:h-screen ${
          sidebarOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-1 pb-5 mb-5 border-b border-[#E7ECE7]">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#246B45] rounded-xl flex items-center justify-center text-white shadow-[0_4px_16px_rgba(36,107,69,0.28)]">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#1D2922] leading-none">
                Agri<span className="text-[#246B45]">Lens</span>
              </h1>
              <span className="text-[11px] font-semibold text-[#78847B] mt-1 block">
                {ROLE_BADGE[role]}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="xl:hidden p-1.5 rounded-lg text-[#78847B] hover:text-[#1D2922] hover:bg-[#F7F9F5]"
            aria-label="Tutup Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-5 p-3.5 rounded-2xl bg-[#F7F9F5] border border-[#E7ECE7] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center font-bold text-sm shrink-0">
            {user?.nama?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#1D2922] truncate">{user?.nama}</p>
            <p className="text-xs text-[#78847B] truncate">{user?.email}</p>
          </div>
        </div>

        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#78847B]">
          Menu Navigasi
        </p>

        <nav className="space-y-1 flex-1 overflow-y-auto pr-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  active
                    ? 'bg-[#DCEBDD] text-[#246B45] font-semibold shadow-[0_2px_10px_-2px_rgba(36,107,69,0.18)]'
                    : 'text-[#78847B] hover:text-[#1D2922] hover:bg-[#F7F9F5] font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#246B45]' : 'text-[#78847B]'}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-[#E7ECE7] space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#78847B] hover:text-[#1D2922] hover:bg-[#F7F9F5] transition-colors"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Beranda Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-700 hover:bg-rose-50 transition-colors w-full cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7ECE7] shadow-[0_4px_16px_-8px_rgba(29,41,34,0.06)] px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="xl:hidden p-2.5 rounded-xl bg-[#F7F9F5] border border-[#E7ECE7] text-[#1D2922] hover:bg-[#DCEBDD]/50 transition"
                aria-label="Open Sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-[#1D2922] tracking-tight truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-[#78847B] mt-0.5 line-clamp-1">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {actions}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <div className="animate-fade-up">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
