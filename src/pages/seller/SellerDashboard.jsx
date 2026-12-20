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
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  SectionCard,
  StatCard,
  StatusBadge,
  SUBCARD_CLASS,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, formatRupiah, getGateMeta, ORDER_STATUS_META } from '../../services/api';

const SellerDashboard = () => {
  const [greenhouses, setGreenhouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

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
    </DashboardLayout>
  );
};

export default SellerDashboard;
