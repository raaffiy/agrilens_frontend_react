import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, KeyRound, Banknote, Store, XCircle, ShoppingBag, ClipboardList } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import OrderStatusStepper from '../../components/OrderStatusStepper';
import {
  BTN_DANGER_SOFT,
  BTN_PRIMARY,
  CARD_CLASS,
  EmptyState,
  FilterPills,
  StatCard,
  SUBCARD_CLASS,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, formatRupiah, getGateMeta, ORDER_STATUS_META } from '../../services/api';
import { useApp } from '../../context/useApp';

const BuyerOrders = () => {
  const { showToast } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    let active = true;
    apiFetch('/api/orders')
      .then((res) => {
        if (active) setOrders(res.orders || []);
      })
      .catch((err) => {
        if (active) showToast(err.message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleCancel = async (orderId) => {
    try {
      const res = await apiFetch(`/api/orders/${orderId}/cancel`, { method: 'PATCH' });
      if (res.order) {
        setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      }
      showToast('Pesanan berhasil dibatalkan.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = orders.filter((o) => filterStatus === 'all' || o.status === filterStatus);
  const activeCount = orders.filter((o) => !['completed', 'cancelled'].includes(o.status)).length;
  const readyAtGateCount = orders.filter((o) => o.status === 'ready_at_gate').length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  return (
    <DashboardLayout
      title="Pesanan COD Saya"
      subtitle="Pantau kesiapan tanaman dan lokasi pertemuan COD kawasan Telkom University bersama Seller"
      actions={
        <Link to="/marketplace" className={BTN_PRIMARY}>
          <ShoppingBag className="w-4 h-4" />
          Belanja Tanaman
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatCard label="Pesanan Berjalan" value={activeCount} icon={ClipboardList} tone="amber" />
          <StatCard label="Siap Diambil di Gate" value={readyAtGateCount} icon={MapPin} tone="green" />
          <StatCard label="Transaksi Selesai" value={completedCount} icon={Banknote} tone="sky" />
        </div>

        <FilterPills
          value={filterStatus}
          onChange={setFilterStatus}
          options={[
            { value: 'all', label: 'Semua', count: orders.length },
            { value: 'pending', label: 'Menunggu' },
            { value: 'confirmed', label: 'Dikonfirmasi' },
            { value: 'preparing', label: 'Disiapkan' },
            { value: 'ready_at_gate', label: 'Siap di Gate' },
            { value: 'completed', label: 'Selesai' },
          ]}
        />

        {loading ? (
          <div className={`${CARD_CLASS} p-10 text-center text-sm text-[#78847B]`}>Memuat pesanan...</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Belum ada pesanan pada kategori ini"
            description="Jelajahi katalog tanaman greenhouse segar dari para Seller AgriLens dan pilih titik temu COD di area Telkom University."
            action={
              <Link to="/marketplace" className={BTN_PRIMARY}>
                <ShoppingBag className="w-4 h-4" />
                Cari Tanaman di Marketplace
              </Link>
            }
          />
        ) : (
          <div className="space-y-5">
            {filtered.map((order) => {
              const gate = getGateMeta(order.gate_code);
              const statusMeta = ORDER_STATUS_META[order.status] || { label: order.status, color: '' };
              return (
                <div key={order.id} className={`${CARD_CLASS} p-6 space-y-5`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7ECE7]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#1D2922]">{order.order_code}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="text-xs text-[#78847B] mt-1 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-[#246B45]" />
                        Toko: <strong className="text-[#1D2922]">{order.seller?.store_name}</strong>
                        {order.seller?.phone && ` (${order.seller.phone})`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="px-3.5 py-2 rounded-xl bg-[#DCEBDD]/60 border border-[#C5DEC7] flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#246B45]" />
                        <div className="text-xs">
                          <p className="font-bold text-[#246B45]">{gate.label}</p>
                          {order.meetup_note && <p className="text-[11px] text-[#78847B]">{order.meetup_note}</p>}
                        </div>
                      </div>

                      <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-amber-700" />
                        <div className="text-xs">
                          <p className="text-[10px] text-amber-800">Kode Temu</p>
                          <p className="font-mono font-bold text-amber-900">{order.pickup_code}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <OrderStatusStepper status={order.status} />

                  <div className={`${SUBCARD_CLASS} p-4 space-y-2`}>
                    {(order.items || []).map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-[#1D2922]">
                          {item.product_name}{' '}
                          <span className="text-[#78847B]">x{item.quantity}</span>
                        </span>
                        <span className="font-semibold text-[#1D2922]">{formatRupiah(item.subtotal)}</span>
                      </div>
                    ))}
                    <div className="pt-2.5 border-t border-[#E7ECE7] flex justify-between items-center">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#246B45]">
                        <Banknote className="w-4 h-4" />
                        COD ({order.payment_status === 'paid' ? 'Lunas' : 'Bayar di Lokasi Gate'})
                      </span>
                      <span className="text-base font-bold text-[#246B45]">{formatRupiah(order.total_amount)}</span>
                    </div>
                  </div>

                  {order.status === 'pending' && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCancel(order.id)}
                        className={BTN_DANGER_SOFT}
                      >
                        <XCircle className="w-4 h-4" />
                        Batalkan Pesanan
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BuyerOrders;
