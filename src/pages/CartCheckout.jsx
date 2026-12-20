import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  MapPin,
  Banknote,
  Store,
  CheckCircle2,
  ArrowRight,
  Clock,
  Phone,
} from 'lucide-react';
import {
  BTN_PRIMARY,
  CARD_CLASS,
  EmptyState,
  FilterPills,
  INPUT_CLASS,
  LABEL_CLASS,
  SUBCARD_CLASS,
} from '../components/dashboard/DashboardUI';
import { apiFetch, formatRupiah, GATE_OPTIONS, resolveAssetUrl } from '../services/api';
import { useApp } from '../context/useApp';

const CartCheckout = () => {
  const navigate = useNavigate();
  const { user, token, cart, updateCartQty, removeFromCart, clearCart, showToast } = useApp();

  const [selectedSellerId, setSelectedSellerId] = useState(null);
  const [gateCode, setGateCode] = useState('gate_1');
  const [meetupNote, setMeetupNote] = useState('');
  const [buyerPhone, setBuyerPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const groupedBySeller = useMemo(() => {
    const groups = {};
    for (const entry of cart) {
      const sId = entry.product.seller_id || entry.product.seller?.id;
      if (!groups[sId]) {
        groups[sId] = {
          sellerId: sId,
          storeName: entry.product.seller?.store_name || 'Toko Greenhouse',
          supportedGates: entry.product.seller?.supported_gates || GATE_OPTIONS.map((g) => g.code),
          items: [],
          total: 0,
        };
      }
      groups[sId].items.push(entry);
      groups[sId].total += entry.product.price * entry.quantity;
    }
    return Object.values(groups);
  }, [cart]);

  const activeGroup =
    groupedBySeller.find((g) => g.sellerId === selectedSellerId) || groupedBySeller[0] || null;

  const availableGates = activeGroup
    ? GATE_OPTIONS.filter((g) => activeGroup.supportedGates.includes(g.code))
    : GATE_OPTIONS;
  const effectiveGateCode = availableGates.some((g) => g.code === gateCode)
    ? gateCode
    : (availableGates[0]?.code || 'gate_1');

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user || !token) {
      showToast('Silakan login terlebih dahulu untuk melakukan checkout COD.', 'info');
      navigate('/auth', { state: { from: '/cart' } });
      return;
    }

    if (user.role !== 'buyer') {
      showToast('Hanya akun Buyer yang diperbolehkan melakukan checkout.', 'error');
      return;
    }

    if (!activeGroup) return;

    setSubmitting(true);
    try {
      await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          seller_id: activeGroup.sellerId,
          gate_code: effectiveGateCode,
          meetup_note: meetupNote || null,
          buyer_phone: buyerPhone,
          notes: notes || null,
          items: activeGroup.items.map((entry) => ({
            product_id: entry.product.id,
            quantity: entry.quantity,
          })),
        }),
      });

      if (groupedBySeller.length === 1) {
        clearCart();
      } else {
        activeGroup.items.forEach((entry) => removeFromCart(entry.product.id));
      }

      showToast('Pesanan COD berhasil dibuat! Pantau kesiapan Seller di menu Pesanan Saya.', 'success');
      navigate('/buyer/orders');
    } catch (err) {
      if (err.status === 401) {
        showToast('Sesi login Anda tidak valid atau sudah berakhir. Silakan login kembali.', 'info');
        navigate('/auth', { state: { from: '/cart' } });
      } else {
        showToast(err.message || 'Gagal melakukan checkout.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (user && user.role !== 'buyer') {
    const dashboardTarget = user.role === 'admin' ? '/admin/dashboard' : '/seller/dashboard';
    return (
      <main className="container mx-auto px-4 sm:px-6 py-16 max-w-3xl">
        <EmptyState
          icon={ShoppingCart}
          title="Keranjang & Checkout Khusus Akun Buyer"
          description="Akun Seller dan Admin tidak diperbolehkan melakukan pembelian atau checkout produk di Marketplace."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to={dashboardTarget} className={BTN_PRIMARY}>
                Kembali ke Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F7F9F5] text-[#1D2922] border border-[#E7ECE7] font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors"
              >
                Lihat Marketplace
              </Link>
            </div>
          }
        />
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="container mx-auto px-4 sm:px-6 py-16 max-w-3xl">
        <EmptyState
          icon={ShoppingCart}
          title="Keranjang Belanja Kosong"
          description="Jelajahi katalog tanaman sehat dari berbagai greenhouse dan pilih titik temu COD di kawasan Telkom University."
          action={
            <Link to="/marketplace" className={BTN_PRIMARY}>
              Lihat Katalog Tanaman
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 sm:px-6 py-10 max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2922]">Keranjang & Checkout COD</h1>
        <p className="text-sm text-[#78847B] mt-1">
          Pilih titik pertemuan langsung di kawasan Telkom University & Podomoro Park untuk serah terima tanaman dan pembayaran tunai (COD).
        </p>
      </div>

      {groupedBySeller.length > 1 && (
        <FilterPills
          value={activeGroup?.sellerId}
          onChange={setSelectedSellerId}
          options={groupedBySeller.map((g) => ({
            value: g.sellerId,
            label: `Checkout Toko: ${g.storeName}`,
            count: g.items.length,
          }))}
        />
      )}

      {activeGroup && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Items List */}
          <div className="lg:col-span-7 space-y-4">
            <div className={`${CARD_CLASS} p-6 space-y-4`}>
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#E7ECE7]">
                <div className="w-8 h-8 rounded-lg bg-[#DCEBDD] text-[#246B45] shadow-[0_0_14px_rgba(36,107,69,0.20)] flex items-center justify-center">
                  <Store className="w-4 h-4" />
                </div>
                <h2 className="font-bold text-[#1D2922]">{activeGroup.storeName}</h2>
              </div>

              {activeGroup.items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className={`${SUBCARD_CLASS} flex flex-col sm:flex-row sm:items-center gap-4 p-4`}
                >
                  <img
                    src={resolveAssetUrl(product.image, 'https://placehold.co/200x200/f7f9f5/246b45?text=Tanaman')}
                    alt={product.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#E7ECE7]"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[#1D2922] truncate">{product.name}</h3>
                    <p className="text-xs text-[#246B45] font-semibold mt-0.5">
                      {formatRupiah(product.price)} / {product.unit}
                    </p>
                    <p className="text-[11px] text-[#78847B] mt-0.5">Stok tersisa: {product.stock}</p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <div className="flex items-center gap-2 bg-white border border-[#E7ECE7] rounded-xl px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        className="p-1 text-[#78847B] hover:text-[#1D2922] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-[#1D2922]">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        className="p-1 text-[#78847B] hover:text-[#1D2922] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Checkout Form (Lokasi COD + Pembayaran Tunai) */}
          <form onSubmit={handleCheckout} className={`lg:col-span-5 ${CARD_CLASS} p-6 space-y-5 h-fit`}>
            <h2 className="text-lg font-bold text-[#1D2922] pb-3 border-b border-[#E7ECE7]">
              Detail Pertemuan & COD
            </h2>

            {(!user || !token) && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span>Anda perlu login terlebih dahulu agar pesanan COD tercatat di akun Anda.</span>
                <Link
                  to="/auth"
                  state={{ from: '/cart' }}
                  className="px-3.5 py-2 rounded-xl bg-amber-600 text-white font-semibold shrink-0 text-center"
                >
                  Login / Daftar
                </Link>
              </div>
            )}

            <div>
              <label className={LABEL_CLASS}>Pilih Lokasi Pertemuan COD (Kawasan Telkom University)</label>
              <div className="grid grid-cols-1 gap-2.5">
                {availableGates.map((gate) => {
                  const selected = effectiveGateCode === gate.code;
                  return (
                    <button
                      key={gate.code}
                      type="button"
                      onClick={() => setGateCode(gate.code)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#DCEBDD]/70 border-[#246B45]'
                          : 'bg-[#F7F9F5] border-[#E7ECE7] hover:border-[#C5DEC7]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="inline-flex items-center gap-1.5 font-bold text-sm text-[#1D2922]">
                          <MapPin className={`w-4 h-4 ${selected ? 'text-[#246B45]' : 'text-[#78847B]'}`} />
                          {gate.label}
                        </span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-[#246B45]" />}
                      </div>
                      <p className="text-[11px] text-[#78847B] leading-snug">{gate.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>No. HP / WhatsApp Pembeli (untuk koordinasi di Gate)</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="0812xxxxxxxx"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className={`${INPUT_CLASS} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Rencana Waktu Pertemuan (Opsional)</label>
              <div className="relative">
                <Clock className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Mis. Besok pukul 10:00 WIB"
                  value={meetupNote}
                  onChange={(e) => setMeetupNote(e.target.value)}
                  className={`${INPUT_CLASS} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Catatan untuk Seller</label>
              <textarea
                rows="2"
                placeholder="Mis. pilih tanaman yang daunnya rimbun..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div className="p-4 rounded-xl bg-[#DCEBDD]/50 border border-[#C5DEC7] shadow-[0_4px_14px_-4px_rgba(36,107,69,0.12)] flex items-center gap-3">
              <Banknote className="w-6 h-6 text-[#246B45] drop-shadow-[0_0_8px_rgba(36,107,69,0.30)] shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-[#246B45]">Metode Pembayaran: COD (Cash on Delivery)</p>
                <p className="text-[#78847B] mt-0.5">
                  Pembayaran dilakukan secara tunai saat bertemu langsung dengan Seller di lokasi Gate pilihan Anda.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E7ECE7] space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#78847B]">Total Pembayaran COD</span>
                <span className="text-2xl font-bold text-[#246B45]">{formatRupiah(activeGroup.total)}</span>
              </div>

              <button type="submit" disabled={submitting} className={`w-full ${BTN_PRIMARY} py-3`}>
                {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan COD Sekarang'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};

export default CartCheckout;
