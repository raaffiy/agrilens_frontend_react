import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sprout,
  Store,
  Camera,
  BookOpen,
  Newspaper,
  MessageSquare,
  ShoppingCart,
  LayoutDashboard,
  LogIn,
  Menu,
  X,
  ClipboardList,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/useApp';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [eduOpen, setEduOpen] = useState(false);
  const location = useLocation();
  const { user, cartCount } = useApp();

  const isSellerApproved =
    user?.role === 'seller' && user?.seller_profile?.verification_status === 'approved';

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'seller'
        ? isSellerApproved
          ? '/seller/dashboard'
          : '/seller/verification'
        : '/buyer/orders';

  const dashboardLabel =
    user?.role === 'admin'
      ? 'Dashboard Admin'
      : user?.role === 'seller'
        ? isSellerApproved
          ? 'Dashboard Seller'
          : 'Status Pengajuan'
        : 'Pesanan Saya';

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);
  const isEduActive = isActive('/module') || isActive('/news') || isActive('/forum');

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#E7ECE7] sticky top-0 z-50 shadow-[0_4px_20px_-6px_rgba(29,41,34,0.06)]">
      <nav className="container mx-auto px-4 sm:px-6 py-3.5 flex justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-[#246B45] flex items-center justify-center text-white shadow-[0_4px_16px_rgba(36,107,69,0.32)] group-hover:bg-[#1D5637] group-hover:scale-105 transition-all duration-200">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#1D2922]">
            Agri<span className="text-[#246B45]">Lens</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            to="/marketplace"
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
              isActive('/marketplace')
                ? 'bg-[#DCEBDD] text-[#246B45]'
                : 'text-[#78847B] hover:text-[#1D2922] hover:bg-[#F7F9F5]'
            }`}
          >
            <Store className="w-4 h-4" />
            Marketplace
          </Link>

          <Link
            to="/lens-ai"
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
              isActive('/lens-ai')
                ? 'bg-[#DCEBDD] text-[#246B45]'
                : 'text-[#78847B] hover:text-[#1D2922] hover:bg-[#F7F9F5]'
            }`}
          >
            <Camera className="w-4 h-4" />
            AI Camera
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setEduOpen(true)}
            onMouseLeave={() => setEduOpen(false)}
          >
            <button
              type="button"
              onClick={() => setEduOpen((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                isEduActive
                  ? 'bg-[#DCEBDD] text-[#246B45]'
                  : 'text-[#78847B] hover:text-[#1D2922] hover:bg-[#F7F9F5]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Edukasi & Komunitas
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${eduOpen ? 'rotate-180' : ''}`} />
            </button>

            {eduOpen && (
              <div className="absolute left-0 top-full pt-2 w-60 z-50 animate-fade-scale">
                <div className="bg-white/95 backdrop-blur-md border border-[#E7ECE7] rounded-2xl p-2 shadow-[0_16px_38px_-10px_rgba(29,41,34,0.14)] space-y-1">
                  <Link
                    to="/module"
                    onClick={() => setEduOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive('/module')
                        ? 'bg-[#DCEBDD] text-[#246B45] font-semibold'
                        : 'text-[#1D2922] hover:bg-[#F7F9F5]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-[#246B45]" />
                    Module Edukasi
                  </Link>
                  <Link
                    to="/news"
                    onClick={() => setEduOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive('/news')
                        ? 'bg-[#DCEBDD] text-[#246B45] font-semibold'
                        : 'text-[#1D2922] hover:bg-[#F7F9F5]'
                    }`}
                  >
                    <Newspaper className="w-4 h-4 text-sky-700" />
                    Berita Pertanian
                  </Link>
                  <Link
                    to="/forum"
                    onClick={() => setEduOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive('/forum')
                        ? 'bg-[#DCEBDD] text-[#246B45] font-semibold'
                        : 'text-[#1D2922] hover:bg-[#F7F9F5]'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 text-amber-700" />
                    Forum Diskusi
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {(!user || user.role === 'buyer') && (
            <Link
              to="/cart"
              className="relative p-2.5 rounded-xl bg-[#F7F9F5] hover:bg-[#DCEBDD]/70 border border-[#E7ECE7] text-[#1D2922] hover:text-[#246B45] transition-colors"
              title="Keranjang Belanja"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#246B45] text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2 bg-[#246B45] hover:bg-[#1D5637] text-white font-semibold text-sm py-2.5 px-5 rounded-xl transition-all duration-200 shadow-[0_4px_14px_-2px_rgba(36,107,69,0.35)] hover:shadow-[0_8px_20px_-2px_rgba(36,107,69,0.45)] hover:-translate-y-0.5"
            >
              {user.role === 'buyer' ? (
                <ClipboardList className="w-4 h-4" />
              ) : (
                <LayoutDashboard className="w-4 h-4" />
              )}
              {dashboardLabel}
            </Link>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 bg-[#246B45] hover:bg-[#1D5637] text-white font-semibold text-sm py-2.5 px-5 rounded-xl transition-all duration-200 shadow-[0_4px_14px_-2px_rgba(36,107,69,0.35)] hover:shadow-[0_8px_20px_-2px_rgba(36,107,69,0.45)] hover:-translate-y-0.5"
            >
              <LogIn className="w-4 h-4" />
              Login / Daftar
            </Link>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2">
          {(!user || user.role === 'buyer') && (
            <Link
              to="/cart"
              className="relative p-2 rounded-xl bg-[#F7F9F5] border border-[#E7ECE7] text-[#1D2922]"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#246B45] text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl bg-[#F7F9F5] border border-[#E7ECE7] text-[#1D2922]"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-[#E7ECE7] px-5 py-4 space-y-1.5 animate-fade-up">
          <Link
            to="/marketplace"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1D2922] hover:bg-[#F7F9F5]"
          >
            <Store className="w-4 h-4 text-[#246B45]" /> Marketplace Tanaman
          </Link>
          <Link
            to="/lens-ai"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1D2922] hover:bg-[#F7F9F5]"
          >
            <Camera className="w-4 h-4 text-[#246B45]" /> AI Camera
          </Link>
          <Link
            to="/module"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1D2922] hover:bg-[#F7F9F5]"
          >
            <BookOpen className="w-4 h-4 text-[#246B45]" /> Module Edukasi
          </Link>
          <Link
            to="/news"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1D2922] hover:bg-[#F7F9F5]"
          >
            <Newspaper className="w-4 h-4 text-sky-700" /> Berita Pertanian
          </Link>
          <Link
            to="/forum"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1D2922] hover:bg-[#F7F9F5]"
          >
            <MessageSquare className="w-4 h-4 text-amber-700" /> Forum Diskusi
          </Link>

          <div className="pt-3 border-t border-[#E7ECE7]">
            {user ? (
              <Link
                to={dashboardPath}
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 bg-[#246B45] hover:bg-[#1D5637] text-white font-semibold py-3 px-5 rounded-xl w-full transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                {dashboardLabel}
              </Link>
            ) : (
              <Link
                to="/auth"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 bg-[#246B45] hover:bg-[#1D5637] text-white font-semibold py-3 px-5 rounded-xl w-full transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Login / Daftar
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
