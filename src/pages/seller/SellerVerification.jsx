import { useState, useEffect, useCallback } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Clock,
  XCircle,
  Store,
  RefreshCw,
  LogOut,
  Home,
  Send,
  ImagePlus,
  MapPin,
  Phone,
  Mail,
  User,
} from 'lucide-react';
import {
  BTN_DANGER_SOFT,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_CLASS,
  FILE_INPUT_CLASS,
  INPUT_CLASS,
  LABEL_CLASS,
  StatusBadge,
  SUBCARD_CLASS,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, resolveAssetUrl } from '../../services/api';
import { useApp } from '../../context/useApp';

const SellerVerification = () => {
  const { user, updateUser, logoutAuth, showToast } = useApp();
  const navigate = useNavigate();

  const profile = user?.seller_profile;
  const status = profile?.verification_status || 'pending';

  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [form, setForm] = useState({
    nama: user?.nama || '',
    phone: user?.phone || profile?.phone || '',
    store_name: profile?.store_name || '',
    address: profile?.address || '',
    bio: profile?.bio || '',
  });

  const syncApplication = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await apiFetch('/api/seller/application');
      if (res.user) {
        updateUser(res.user);
        const p = res.user.seller_profile;
        setForm({
          nama: res.user.nama || '',
          phone: res.user.phone || p?.phone || '',
          store_name: p?.store_name || '',
          address: p?.address || '',
          bio: p?.bio || '',
        });
      }
    } catch {
      // ignore transient error
    } finally {
      setRefreshing(false);
    }
  }, [updateUser]);

  useEffect(() => {
    let active = true;
    apiFetch('/api/seller/application')
      .then((res) => {
        if (!active || !res.user) return;
        updateUser(res.user);
        const p = res.user.seller_profile;
        setForm({
          nama: res.user.nama || '',
          phone: res.user.phone || p?.phone || '',
          store_name: p?.store_name || '',
          address: p?.address || '',
          bio: p?.bio || '',
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [updateUser]);

  if (status === 'approved') {
    return <Navigate to="/seller/dashboard" replace />;
  }

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(String(reader.result || ''));
      reader.readAsDataURL(file);
    } else {
      setLogoPreview('');
    }
  };

  const handleResubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('nama', form.nama.trim());
      fd.append('phone', form.phone.trim());
      fd.append('store_name', form.store_name.trim());
      fd.append('address', form.address.trim());
      fd.append('bio', form.bio.trim());
      if (logoFile) fd.append('logo', logoFile);

      const res = await apiFetch('/api/seller/application', {
        method: 'POST',
        body: fd,
      });

      if (res.user) {
        updateUser(res.user);
      }
      setLogoFile(null);
      setLogoPreview('');
      showToast('Pengajuan ulang berhasil dikirim dan menunggu verifikasi Admin.', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal mengirim perbaikan pengajuan.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logoutAuth();
    navigate('/auth');
  };

  const displayLogo = logoPreview || (profile?.logo ? resolveAssetUrl(profile.logo) : '');

  return (
    <div className="min-h-screen bg-[#F7F9F5] text-[#1D2922] py-10 px-4 sm:px-6 dashboard-theme">
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className={BTN_SECONDARY}>
            <Home className="w-4 h-4" />
            Beranda Website
          </Link>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={syncApplication}
              disabled={refreshing}
              className={BTN_SECONDARY}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Periksa Status
            </button>
            <button type="button" onClick={handleLogout} className={BTN_DANGER_SOFT}>
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>

        {/* Status Card */}
        <div className={`${CARD_CLASS} p-6 sm:p-8 space-y-5`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7ECE7]">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  status === 'rejected'
                    ? 'bg-rose-50 text-rose-600 shadow-[0_0_20px_rgba(225,29,72,0.18)]'
                    : 'bg-amber-50 text-amber-700 shadow-[0_0_20px_rgba(217,119,6,0.18)]'
                }`}
              >
                {status === 'rejected' ? <XCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#1D2922]">
                  {status === 'rejected'
                    ? 'Pengajuan Akun Seller Ditolak'
                    : 'Menunggu Verifikasi Admin'}
                </h1>
                <p className="text-xs sm:text-sm text-[#78847B] mt-0.5">
                  {status === 'rejected'
                    ? 'Periksa alasan penolakan dari Admin dan perbaiki pengajuan Anda di bawah ini.'
                    : 'Pengajuan akun Seller Anda sedang ditinjau Admin. Fitur Dashboard Seller belum dapat diakses sebelum disetujui.'}
                </p>
              </div>
            </div>

            <StatusBadge tone={status === 'rejected' ? 'rose' : 'amber'} className="shrink-0 w-fit">
              {status === 'rejected' ? 'Ditolak' : 'Menunggu Verifikasi'}
            </StatusBadge>
          </div>

          {status === 'rejected' && profile?.rejection_reason && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
              <p className="text-xs font-bold text-rose-800 uppercase tracking-wide">Alasan Penolakan Admin</p>
              <p className="text-sm text-rose-900 leading-relaxed">{profile.rejection_reason}</p>
            </div>
          )}

          {status === 'pending' ? (
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#78847B]">
                Ringkasan Data Pengajuan Anda
              </p>
              <div className={`${SUBCARD_CLASS} p-5 space-y-4`}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-[#DCEBDD] border border-[#C5DEC7] flex items-center justify-center overflow-hidden shrink-0">
                    {displayLogo ? (
                      <img src={displayLogo} alt={profile?.store_name} className="w-full h-full object-cover" />
                    ) : (
                      <Store className="w-8 h-8 text-[#246B45]" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-[#1D2922]">{profile?.store_name}</h2>
                    <p className="text-xs text-[#78847B] flex flex-wrap gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-[#246B45]" /> {user?.nama}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-[#246B45]" /> {user?.email}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#246B45]" /> {user?.phone || profile?.phone}
                      </span>
                    </p>
                    <p className="text-xs text-[#78847B] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#246B45]" /> {profile?.address || '-'}
                    </p>
                  </div>
                </div>

                {profile?.bio && (
                  <div className="pt-3 border-t border-[#E7ECE7]">
                    <p className="text-xs font-semibold text-[#78847B] mb-1">Biografi / Deskripsi Toko</p>
                    <p className="text-sm text-[#1D2922] leading-relaxed">{profile.bio}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleResubmit} className="space-y-4">
              <p className="text-sm font-bold text-[#1D2922]">Perbaiki Data & Ajukan Ulang</p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-[#E7ECE7]">
                <div className="w-20 h-20 rounded-2xl bg-[#DCEBDD] border border-[#C5DEC7] flex items-center justify-center overflow-hidden shrink-0">
                  {displayLogo ? (
                    <img src={displayLogo} alt="Logo Toko" className="w-full h-full object-cover" />
                  ) : (
                    <ImagePlus className="w-7 h-7 text-[#246B45]" />
                  )}
                </div>
                <div className="flex-1">
                  <label className={LABEL_CLASS}>
                    Logo / Foto Toko {profile?.logo ? '(Unggah baru jika ingin mengganti)' : '*'}
                  </label>
                  <input
                    type="file"
                    required={!profile?.logo}
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleLogoChange}
                    className={FILE_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Nama Lengkap *</label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Nomor HP *</label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Nama Toko *</label>
                  <input
                    type="text"
                    required
                    value={form.store_name}
                    onChange={(e) => setForm({ ...form, store_name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Email (Tetap)</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full bg-[#F7F9F5] border border-[#E7ECE7] rounded-xl px-3.5 py-2.5 text-sm text-[#78847B] cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Alamat Greenhouse / Toko *</label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Biografi atau Deskripsi Toko *</label>
                <textarea
                  rows="3"
                  required
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="pt-2">
                <button type="submit" disabled={submitting} className={BTN_PRIMARY}>
                  <Send className="w-4 h-4" />
                  {submitting ? 'Mengirim Pengajuan Ulang...' : 'Ajukan Ulang Akun Seller'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerVerification;
