import { useState, useEffect } from 'react';
import { MapPin, KeyRound, Banknote, CheckCircle2, XCircle, ClipboardList } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import OrderStatusStepper from '../../components/OrderStatusStepper';
import {
  BTN_DANGER_SOFT,
  BTN_PRIMARY,
  CARD_CLASS,
  EmptyState,
  FilterPills,
  SUBCARD_CLASS,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, formatRupiah, GATE_OPTIONS, getGateMeta, ORDER_STATUS_META } from '../../services/api';
import { useApp } from '../../context/useApp';

const NEXT_ACTION = {
  pending: { status: 'confirmed', label: 'Konfirmasi Pesanan' },
  confirmed: { status: 'preparing', label: 'Siapkan Tanaman' },
  preparing: { status: 'ready_at_gate', label: 'Tandai Siap di Gate' },
  ready_at_gate: { status: 'completed', label: 'Selesai & Terima COD' },
};

const SellerOrders = () => {
  const { showToast } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gateFilter, setGateFilter] = useState('');

  useEffect(() => {
    let active = true;
    const qs = gateFilter ? `?gate_code=${gateFilter}` : '';
    apiFetch(`/api/seller/orders${qs}`)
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
  }, [gateFilter, showToast]);

  const handleUpdateStatus = async (orderId, nextStatus) => {
    try {
      const res = await apiFetch(`/api/seller/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.order) {
        setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      }
      showToast(`Status pesanan diperbarui: ${ORDER_STATUS_META[nextStatus]?.label || nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title="Pesanan Masuk & Pertemuan Lokasi COD"
      subtitle="Proses pesanan pembeli, bawa tanaman ke titik temu area Telkom University, dan konfirmasi pembayaran COD"
    >
      <FilterPills
        className="mb-6"
        value={gateFilter}
        onChange={setGateFilter}
        options={[
          { value: '', label: 'Semua Lokasi' },
          ...GATE_OPTIONS.map((g) => ({ value: g.code, label: g.label, icon: MapPin })),
        ]}
      />

      {loading ? (
        <div className={`${CARD_CLASS} p-10 text-center text-sm text-[#78847B]`}>Memuat pesanan...</div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada pesanan masuk"
          description="Pesanan pembeli pada lokasi Gate yang dipilih akan muncul di sini."
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const gate = getGateMeta(order.gate_code);
            const meta = ORDER_STATUS_META[order.status] || { label: order.status, color: '' };
            const action = NEXT_ACTION[order.status];

            return (
              <div key={order.id} className={`${CARD_CLASS} p-6 space-y-5`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7ECE7]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[#1D2922]">{order.order_code}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.color}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#78847B] mt-1">
                      Pembeli: <strong className="text-[#1D2922]">{order.buyer?.nama}</strong> • HP:{' '}
                      {order.buyer_phone || order.buyer?.phone || '-'}
                    </p>
                    {order.notes && (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 mt-2 w-fit italic">
                        Catatan: &ldquo;{order.notes}&rdquo;
                      </p>
                    )}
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
                      COD ({order.payment_status === 'paid' ? 'Sudah Dibayar' : 'Tagih Saat Pertemuan'})
                    </span>
                    <span className="text-base font-bold text-[#246B45]">{formatRupiah(order.total_amount)}</span>
                  </div>
                </div>

                {!['completed', 'cancelled'].includes(order.status) && (
                  <div className="flex flex-wrap justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                      className={BTN_DANGER_SOFT}
                    >
                      <XCircle className="w-4 h-4" />
                      Batalkan
                    </button>
                    {action && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(order.id, action.status)}
                        className={BTN_PRIMARY}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {action.label}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
};

export default SellerOrders;
