import { useState, useEffect } from 'react';
import {
  Search,
  Shield,
  UserCheck,
  UserX,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Store,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  BTN_DANGER_SOFT,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_SOFT,
  CARD_CLASS,
  DashboardModal,
  EmptyState,
  FilterPills,
  INPUT_CLASS,
  LABEL_CLASS,
  SELECT_CLASS,
  StatusBadge,
  SUBCARD_CLASS,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, resolveAssetUrl } from '../../services/api';
import { useApp } from '../../context/useApp';

const SELLER_STATUS_BADGE = {
  pending: { label: 'Menunggu Verifikasi', tone: 'amber', icon: Clock },
  approved: { label: 'Seller Disetujui', tone: 'green', icon: CheckCircle2 },
  rejected: { label: 'Pengajuan Ditolak', tone: 'rose', icon: XCircle },
};

const AdminUsers = () => {
  const { user: currentUser, showToast } = useApp();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sellerStatusFilter, setSellerStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [reviewUser, setReviewUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      params.set('per_page', '15');
      params.set('page', String(page));
      if (roleFilter) params.set('role', roleFilter);
      if (sellerStatusFilter) params.set('seller_status', sellerStatusFilter);
      if (search.trim()) params.set('search', search.trim());
      apiFetch(`/api/admin/users?${params.toString()}`)
        .then((res) => {
          if (active) {
            setUsers(res.users || []);
            setPagination(res.pagination || null);
          }
        })
        .catch((err) => {
          if (active) showToast(err.message, 'error');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [roleFilter, sellerStatusFilter, search, page, showToast]);

  const handleUpdate = async (target, payload) => {
    try {
      const res = await apiFetch(`/api/admin/users/${target.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      if (res.user) {
        setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
      }
      showToast('Data pengguna diperbarui.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openReviewModal = (u) => {
    setReviewUser(u);
    setRejectionReason(u.seller_profile?.rejection_reason || '');
  };

  const handleVerifySeller = async (status) => {
    if (!reviewUser) return;
    if (status === 'rejected' && !rejectionReason.trim()) {
      showToast('Harap isi alasan penolakan agar calon Seller dapat memperbaikinya.', 'error');
      return;
    }

    setVerifying(true);
    try {
      const res = await apiFetch(`/api/admin/users/${reviewUser.id}/verify-seller`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          rejection_reason: status === 'rejected' ? rejectionReason.trim() : null,
        }),
      });
      if (res.user) {
        setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
        setReviewUser(null);
        setRejectionReason('');
      }
      showToast(
        status === 'approved'
          ? 'Akun Seller disetujui dan sekarang memiliki akses penuh sebagai Seller.'
          : 'Pengajuan akun Seller ditolak.',
        status === 'approved' ? 'success' : 'info'
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <DashboardLayout
      title="Manajemen & Verifikasi Pengguna"
      subtitle="Kelola role akun, verifikasi pengajuan akun Seller baru, serta status aktif pengguna"
    >
      <div className="space-y-5 mb-6">
        <FilterPills
          value={sellerStatusFilter}
          onChange={(val) => {
            setSellerStatusFilter(val);
            if (val) setRoleFilter('seller');
            setPage(1);
          }}
          options={[
            { value: '', label: 'Semua Pengguna', icon: Users },
            { value: 'pending', label: 'Menunggu Verifikasi Seller', icon: Clock },
            { value: 'approved', label: 'Seller Disetujui', icon: CheckCircle2 },
            { value: 'rejected', label: 'Seller Ditolak', icon: XCircle },
          ]}
        />

        <div className={`${CARD_CLASS} p-4 flex flex-col sm:flex-row gap-3`}>
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama, email, atau nama toko..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className={`${INPUT_CLASS} pl-10`}
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => {
              const nextRole = e.target.value;
              setRoleFilter(nextRole);
              if (nextRole !== 'seller') setSellerStatusFilter('');
              setPage(1);
            }}
            className={SELECT_CLASS}
          >
            <option value="">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="seller">Seller</option>
            <option value="buyer">Buyer</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className={`${CARD_CLASS} p-10 text-center text-sm text-[#78847B]`}>Memuat pengguna...</div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Pengguna tidak ditemukan"
          description="Coba ubah kata kunci pencarian atau filter status pengguna."
        />
      ) : (
        <div className={`${CARD_CLASS} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F5] border-b border-[#E7ECE7] text-[11px] font-semibold uppercase tracking-wider text-[#78847B]">
                <tr>
                  <th className="px-6 py-3.5">Pengguna</th>
                  <th className="px-6 py-3.5">Toko & Verifikasi Seller</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Status Akun</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7ECE7]">
                {users.map((u) => {
                  const sp = u.seller_profile;
                  const verMeta = sp ? SELLER_STATUS_BADGE[sp.verification_status] : null;
                  const VerIcon = verMeta?.icon;

                  return (
                    <tr key={u.id} className="hover:bg-[#F7F9F5]/70 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#1D2922]">{u.nama}</p>
                        <p className="text-xs text-[#78847B]">{u.email}</p>
                        {u.phone && <p className="text-[11px] text-[#78847B] mt-0.5">{u.phone}</p>}
                      </td>
                      <td className="px-6 py-4">
                        {u.role === 'seller' && sp ? (
                          <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-[#1D2922]">{sp.store_name}</p>
                            {verMeta && (
                              <StatusBadge tone={verMeta.tone} className="text-[11px] py-0.5">
                                {VerIcon && <VerIcon className="w-3 h-3" />}
                                {verMeta.label}
                              </StatusBadge>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[#78847B]">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={u.role}
                          disabled={u.id === currentUser?.id}
                          onChange={(e) => handleUpdate(u, { role: e.target.value })}
                          className="bg-[#F7F9F5] border border-[#E7ECE7] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#246B45] focus:outline-none focus:border-[#246B45] disabled:opacity-50"
                        >
                          <option value="admin">admin</option>
                          <option value="seller">seller</option>
                          <option value="buyer">buyer</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge tone={u.is_active ? 'green' : 'rose'}>
                          <Shield className="w-3 h-3" />
                          {u.is_active ? 'Aktif' : 'Nonaktif'}
                        </StatusBadge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end flex-wrap gap-2">
                          {u.role === 'seller' && sp && (
                            <button
                              type="button"
                              onClick={() => openReviewModal(u)}
                              className={`${
                                sp.verification_status === 'pending' ? BTN_PRIMARY : BTN_SECONDARY
                              } !px-3 !py-1.5 !text-xs`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {sp.verification_status === 'pending' ? 'Verifikasi Seller' : 'Detail Toko'}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={u.id === currentUser?.id}
                            onClick={() => handleUpdate(u, { is_active: !u.is_active })}
                            className={u.is_active ? BTN_DANGER_SOFT : `${BTN_SOFT} !px-3.5 !py-2 !text-xs`}
                          >
                            {u.is_active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                            {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {pagination && pagination.last_page > 1 && (
            <div className="flex items-center justify-between px-6 py-3.5 border-t border-[#E7ECE7] bg-[#F7F9F5]/60 text-xs text-[#78847B]">
              <span>
                Halaman <strong className="text-[#1D2922]">{pagination.current_page}</strong> dari{' '}
                <strong className="text-[#1D2922]">{pagination.last_page}</strong> ({pagination.total} pengguna)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.current_page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={`${BTN_SECONDARY} !px-3 !py-1.5 !text-xs`}
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={pagination.current_page >= pagination.last_page}
                  onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                  className={`${BTN_SECONDARY} !px-3 !py-1.5 !text-xs`}
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {reviewUser && reviewUser.seller_profile && (
        <DashboardModal
          title="Pemeriksaan Pengajuan Akun Seller"
          subtitle="Tinjau kelengkapan data pemilik dan toko greenhouse sebelum menyetujui akses Seller"
          onClose={() => setReviewUser(null)}
          maxWidth="max-w-xl"
        >
          <div className="space-y-5">
            <div className={`${SUBCARD_CLASS} p-4 flex flex-col sm:flex-row sm:items-center gap-4`}>
              <div className="w-20 h-20 rounded-2xl bg-[#DCEBDD] border border-[#C5DEC7] flex items-center justify-center overflow-hidden shrink-0">
                {reviewUser.seller_profile.logo ? (
                  <img
                    src={resolveAssetUrl(reviewUser.seller_profile.logo)}
                    alt={reviewUser.seller_profile.store_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Store className="w-8 h-8 text-[#246B45]" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-[#1D2922]">
                    {reviewUser.seller_profile.store_name}
                  </h4>
                  <StatusBadge
                    tone={SELLER_STATUS_BADGE[reviewUser.seller_profile.verification_status]?.tone || 'amber'}
                    className="text-[11px] py-0.5"
                  >
                    {SELLER_STATUS_BADGE[reviewUser.seller_profile.verification_status]?.label}
                  </StatusBadge>
                </div>
                <p className="text-xs text-[#78847B] flex flex-wrap gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#246B45]" /> {reviewUser.nama}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#246B45]" /> {reviewUser.email}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#246B45]" />{' '}
                    {reviewUser.seller_profile.phone || reviewUser.phone || '-'}
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className={LABEL_CLASS}>Alamat Greenhouse / Toko</p>
                <p className={`${SUBCARD_CLASS} px-3.5 py-2.5 text-xs text-[#1D2922] flex items-start gap-2`}>
                  <MapPin className="w-4 h-4 text-[#246B45] shrink-0 mt-0.5" />
                  <span>{reviewUser.seller_profile.address || '-'}</span>
                </p>
              </div>

              <div>
                <p className={LABEL_CLASS}>Biografi / Deskripsi Toko</p>
                <p className={`${SUBCARD_CLASS} px-3.5 py-2.5 text-xs text-[#1D2922] leading-relaxed`}>
                  {reviewUser.seller_profile.bio || '-'}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E7ECE7] space-y-3">
              <div>
                <label className={LABEL_CLASS}>Catatan / Alasan Penolakan (Wajib diisi jika menolak)</label>
                <textarea
                  rows="2"
                  placeholder="Contoh: Alamat greenhouse belum lengkap atau foto logo kurang jelas..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2.5">
                <button type="button" onClick={() => setReviewUser(null)} className={BTN_SECONDARY}>
                  Tutup
                </button>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => handleVerifySeller('rejected')}
                  className={`${BTN_DANGER_SOFT} !px-4 !py-2.5 !text-sm`}
                >
                  <XCircle className="w-4 h-4" />
                  Tolak Pengajuan
                </button>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => handleVerifySeller('approved')}
                  className={BTN_PRIMARY}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Setujui Seller
                </button>
              </div>
            </div>
          </div>
        </DashboardModal>
      )}
    </DashboardLayout>
  );
};

export default AdminUsers;
