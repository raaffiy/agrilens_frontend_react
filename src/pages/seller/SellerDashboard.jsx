import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Trees,
  Sprout,
  AlertTriangle,
  Package,
  ClipboardList,
  Banknote,
  ArrowRight,
  Camera,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Video,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_CLASS,
  EmptyState,
  ImageLightboxModal,
  SectionCard,
  StatCard,
  StatusBadge,
  SUBCARD_CLASS,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, formatRupiah, getGateMeta, ORDER_STATUS_META, resolveAssetUrl } from '../../services/api';

const SellerDashboard = () => {
  const [greenhouses, setGreenhouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGhIndex, setActiveGhIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/greenhouses').catch(() => ({ greenhouses: [] })),
      apiFetch('/api/seller/products').catch(() => ({ products: [] })),
      apiFetch('/api/seller/orders').catch(() => ({ orders: [] })),
    ])
      .then(([gRes, pRes, oRes]) => {
        setGreenhouses(gRes.greenhouses || []);
        setProducts(pRes.products || []);
        setOrders(oRes.orders || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalPlants = greenhouses.reduce((s, g) => s + (g.plants_count || 0), 0);
  const totalAlerts = greenhouses.reduce((s, g) => s + (g.unresolved_recommendations_count || 0), 0);
  const activeOrders = orders.filter((o) => !['completed', 'cancelled'].includes(o.status));
  const completedRevenue = orders
    .filter((o) => o.status === 'completed')
    .reduce((s, o) => s + (o.total_amount || 0), 0);

  const safeGhIndex = greenhouses.length > 0 ? Math.min(activeGhIndex, greenhouses.length - 1) : 0;
  const activeGh = greenhouses[safeGhIndex] || null;
  const prevGh = () => setActiveGhIndex((prev) => (prev - 1 + greenhouses.length) % greenhouses.length);
  const nextGh = () => setActiveGhIndex((prev) => (prev + 1) % greenhouses.length);

  return (
    <DashboardLayout
      title="Ringkasan Seller"
      subtitle="Informasi penting pengelolaan greenhouse, perawatan tanaman, produk toko, dan pesanan COD"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/seller/greenhouse" className={BTN_PRIMARY}>
            <Trees className="w-4 h-4" />
            Kelola Greenhouse
          </Link>
          <Link to="/lens-ai" className={BTN_SECONDARY}>
            <Camera className="w-4 h-4 text-[#246B45]" />
            AI Camera
          </Link>
        </div>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-[#E7ECE7] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <StatCard
              label="Unit Greenhouse"
              value={greenhouses.length}
              sub="Jumlah greenhouse yang dikelola Seller"
              icon={Trees}
              tone="green"
            />
            <StatCard
              label="Batch Tanaman"
              value={totalPlants}
              sub="Kelompok atau periode penanaman aktif"
              icon={Sprout}
              tone="teal"
            />
            <StatCard
              label="Rekomendasi Aktif"
              value={totalAlerts}
              sub="Saran perawatan yang belum diselesaikan"
              icon={AlertTriangle}
              tone="amber"
            />
            <StatCard
              label="Produk Marketplace"
              value={products.length}
              sub="Jumlah produk di etalase toko Anda"
              icon={Package}
              tone="sky"
            />
            <StatCard
              label="Pesanan COD Berjalan"
              value={activeOrders.length}
              sub="Pesanan menunggu serah terima di area Telkom University"
              icon={ClipboardList}
              tone="indigo"
            />
            <StatCard
              label="Pendapatan COD Selesai"
              value={formatRupiah(completedRevenue)}
              sub="Total transaksi COD yang telah dibayar"
              icon={Banknote}
              tone="green"
            />
          </div>

          {/* Wide Horizontal Greenhouse Image Showcase */}
          <div className={`${CARD_CLASS} p-5 space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_16px_rgba(36,107,69,0.20)] flex items-center justify-center shrink-0">
                  <Video className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#1D2922] truncate">
                    Visual Unit Greenhouse
                  </h3>
                  <p className="text-xs text-[#78847B] truncate">
                    Tampilan kondisi setiap blok greenhouse (persiapan fitur live streaming)
                  </p>
                </div>
              </div>

              {greenhouses.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={prevGh}
                    className="p-2 rounded-xl bg-[#F7F9F5] hover:bg-[#DCEBDD] border border-[#E7ECE7] text-[#1D2922] hover:text-[#246B45] transition cursor-pointer"
                    aria-label="Blok greenhouse sebelumnya"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-1 rounded-full bg-[#DCEBDD]/70 border border-[#C5DEC7] text-xs font-bold text-[#246B45]">
                    {safeGhIndex + 1} / {greenhouses.length}
                  </span>
                  <button
                    type="button"
                    onClick={nextGh}
                    className="p-2 rounded-xl bg-[#F7F9F5] hover:bg-[#DCEBDD] border border-[#E7ECE7] text-[#1D2922] hover:text-[#246B45] transition cursor-pointer"
                    aria-label="Blok greenhouse berikutnya"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {activeGh ? (
              <>
                {activeGh.image ? (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="group relative w-full h-52 sm:h-64 lg:h-72 rounded-2xl overflow-hidden border border-[#E7ECE7] bg-[#F7F9F5] text-left cursor-zoom-in block"
                  >
                    <img
                      src={resolveAssetUrl(activeGh.image)}
                      alt={activeGh.name}
                      className="w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-500"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D2922]/70 via-transparent to-black/10" />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-pill text-[11px] font-semibold text-[#246B45]">
                      <Video className="w-3.5 h-3.5" />
                      Preview Kondisi • Siap Live Stream
                    </span>
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-pill text-[11px] font-semibold text-[#1D2922] group-hover:bg-white transition-colors">
                      <Maximize2 className="w-3.5 h-3.5 text-[#246B45]" />
                      Perbesar
                    </span>
                    <div className="absolute bottom-3.5 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-white">
                      <div className="min-w-0">
                        <p className="text-base font-bold truncate">{activeGh.name}</p>
                        <p className="text-xs text-white/85 truncate">{activeGh.location}</p>
                      </div>
                      {activeGh.latest_environment_log && (
                        <span className="px-2.5 py-1 rounded-lg bg-black/35 backdrop-blur-md border border-white/20 text-[11px] font-medium shrink-0">
                          Suhu {activeGh.latest_environment_log.temperature_c}°C • Kelembapan{' '}
                          {activeGh.latest_environment_log.air_humidity_pct}% • pH{' '}
                          {activeGh.latest_environment_log.soil_ph}
                        </span>
                      )}
                    </div>
                  </button>
                ) : (
                  <div className="w-full h-40 rounded-2xl border-2 border-dashed border-[#C5DEC7] bg-[#F7F9F5] flex flex-col items-center justify-center text-center px-4 gap-2">
                    <Trees className="w-7 h-7 text-[#246B45]/70" />
                    <p className="text-sm font-bold text-[#1D2922]">{activeGh.name}</p>
                    <p className="text-xs text-[#78847B]">
                      Belum ada gambar pada unit ini. Unggah gambar di menu Greenhouse Saya.
                    </p>
                  </div>
                )}

                {greenhouses.length > 1 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {greenhouses.map((gh, idx) => (
                      <button
                        key={gh.id}
                        type="button"
                        onClick={() => setActiveGhIndex(idx)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                          idx === safeGhIndex
                            ? 'liquid-glass-pill-active text-[#246B45]'
                            : 'bg-[#F7F9F5] border border-[#E7ECE7] text-[#78847B] hover:text-[#1D2922]'
                        }`}
                      >
                        <Trees className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[180px]">{gh.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="w-full rounded-2xl border border-dashed border-[#C5DEC7] bg-[#F7F9F5] p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-[#1D2922]">Belum ada unit greenhouse</p>
                <p className="text-xs text-[#78847B]">
                  Tambahkan unit greenhouse beserta gambar kondisinya di menu Greenhouse Saya.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SectionCard
              title="Ringkasan Greenhouse"
              subtitle="Kondisi lingkungan terakhir setiap unit yang Anda kelola"
              icon={Trees}
              action={
                <Link
                  to="/seller/greenhouse"
                  className="text-xs font-semibold text-[#246B45] hover:underline inline-flex items-center gap-1"
                >
                  Buka Workspace <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              }
            >
              {greenhouses.length === 0 ? (
                <EmptyState
                  icon={Trees}
                  title="Belum ada greenhouse"
                  description="Tambahkan unit greenhouse pertama Anda di menu Greenhouse Saya."
                />
              ) : (
                <div className="space-y-3">
                  {greenhouses.map((gh) => (
                    <div
                      key={gh.id}
                      className={`${SUBCARD_CLASS} p-4 flex items-center justify-between gap-3`}
                    >
                      <div className="min-w-0">
                        <h4 className="font-semibold text-sm text-[#1D2922] truncate">{gh.name}</h4>
                        <p className="text-xs text-[#78847B] truncate">{gh.location}</p>
                        {gh.latest_environment_log && (
                          <p className="text-[11px] text-[#246B45] font-medium mt-1">
                            Suhu {gh.latest_environment_log.temperature_c}°C • Kelembapan{' '}
                            {gh.latest_environment_log.air_humidity_pct}% • pH{' '}
                            {gh.latest_environment_log.soil_ph}
                          </p>
                        )}
                      </div>
                      <StatusBadge tone="green" className="shrink-0">
                        {gh.plants_count} batch
                      </StatusBadge>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard
              title="Pesanan COD Terbaru"
              subtitle="Pantau pesanan pembeli yang perlu disiapkan ke lokasi Gate"
              icon={ClipboardList}
              action={
                <Link
                  to="/seller/orders"
                  className="text-xs font-semibold text-[#246B45] hover:underline inline-flex items-center gap-1"
                >
                  Kelola Pesanan <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              }
            >
              {orders.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="Belum ada pesanan masuk"
                  description="Pesanan dari pembeli akan tampil di sini secara otomatis."
                />
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => {
                    const meta = ORDER_STATUS_META[order.status] || { label: order.status, color: '' };
                    return (
                      <div
                        key={order.id}
                        className={`${SUBCARD_CLASS} p-4 flex items-center justify-between gap-3`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#1D2922]">
                              {order.order_code}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#246B45] font-semibold">
                              <MapPin className="w-3 h-3" />
                              {getGateMeta(order.gate_code).label}
                            </span>
                          </div>
                          <p className="text-xs text-[#78847B] mt-0.5 truncate">
                            Pembeli: {order.buyer?.nama} • {formatRupiah(order.total_amount)}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${meta.color}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>
          </div>
        </div>
      )}

      {lightboxOpen && activeGh?.image && (
        <ImageLightboxModal
          src={resolveAssetUrl(activeGh.image)}
          title={activeGh.name}
          subtitle={activeGh.location}
          badge="Preview Kondisi • Siap Live Stream"
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </DashboardLayout>
  );
};

export default SellerDashboard;
