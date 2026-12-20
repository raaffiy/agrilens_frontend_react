import { useState, useEffect } from 'react';
import { Store, Save, MapPin, User, Lock, ShieldCheck, Phone } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { ChangePasswordModal } from '../../components/AccountProfilePanel';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_CLASS,
  FILE_INPUT_CLASS,
  INPUT_CLASS,
  LABEL_CLASS,
  StatusBadge,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, GATE_OPTIONS, resolveAssetUrl } from '../../services/api';
import { useApp } from '../../context/useApp';

const SellerProfile = () => {
  const { user, updateUser, showToast } = useApp();

  const [form, setForm] = useState({
    nama: user?.nama || '',
    phone: user?.phone || user?.seller_profile?.phone || '',
    store_name: user?.seller_profile?.store_name || '',
    bio: user?.seller_profile?.bio || '',
    address: user?.seller_profile?.address || '',
    supported_gates: user?.seller_profile?.supported_gates || GATE_OPTIONS.map((g) => g.code),
  });
  const [logoPreview, setLogoPreview] = useState(user?.seller_profile?.logo || '');
  const [logoFile, setLogoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch('/api/seller/profile')
      .then((res) => {
        if (!active) return;
        const p = res.seller_profile;
        if (p) {
          setForm((prev) => ({
            ...prev,
            phone: prev.phone || p.phone || '',
            store_name: p.store_name || '',
            bio: p.bio || '',
            address: p.address || '',
            supported_gates: p.supported_gates || GATE_OPTIONS.map((g) => g.code),
          }));
          setLogoPreview(p.logo || '');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleGate = (code) => {
    setForm((prev) => {
      const exists = prev.supported_gates.includes(code);
      const next = exists
        ? prev.supported_gates.filter((g) => g !== code)
        : [...prev.supported_gates, code];
      return { ...prev, supported_gates: next.length > 0 ? next : [code] };
    });
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(String(reader.result || ''));
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('_method', 'PUT');
      fd.append('store_name', form.store_name);
      fd.append('bio', form.bio);
      fd.append('phone', form.phone);
      fd.append('address', form.address);
      form.supported_gates.forEach((g) => fd.append('supported_gates[]', g));
      if (logoFile) fd.append('logo', logoFile);

      const [accountRes, storeRes] = await Promise.all([
        apiFetch('/api/update-profile', {
          method: 'POST',
          body: JSON.stringify({
            nama: form.nama,
            phone: form.phone,
          }),
        }),
        apiFetch('/api/seller/profile', {
          method: 'POST',
          body: fd,
        }),
      ]);

      const nextProfile = storeRes.seller_profile || accountRes.user?.seller_profile;
      if (nextProfile?.logo) {
        setLogoPreview(nextProfile.logo);
      }

      if (accountRes.user) {
        updateUser({
          ...accountRes.user,
          seller_profile: nextProfile || accountRes.user.seller_profile,
        });
      }

      setLogoFile(null);
      showToast('Profil akun dan toko berhasil diperbarui!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const resolvedLogo = logoPreview.startsWith('data:')
    ? logoPreview
    : resolveAssetUrl(logoPreview);

  return (
    <DashboardLayout
      title="Profil Akun"
      subtitle="Kelola informasi pribadi Seller, keamanan akun, dan profil toko dalam satu halaman"
    >
      {loading ? (
        <div className={`${CARD_CLASS} p-8 text-sm text-[#78847B]`}>Memuat profil akun Seller...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Summary Card */}
          <div className={`lg:col-span-4 ${CARD_CLASS} p-7 flex flex-col items-center justify-center text-center h-fit`}>
            <div className="w-24 h-24 rounded-2xl bg-[#DCEBDD] border border-[#C5DEC7] text-[#246B45] flex items-center justify-center overflow-hidden mb-4">
              {resolvedLogo ? (
                <img src={resolvedLogo} alt={form.store_name || 'Logo Toko'} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold">{form.nama?.charAt(0)?.toUpperCase() || 'S'}</span>
              )}
            </div>

            <h3 className="text-lg font-bold text-[#1D2922]">{form.nama || user?.nama}</h3>
            {form.store_name && (
              <p className="text-xs font-semibold text-[#246B45] mt-0.5 inline-flex items-center gap-1">
                <Store className="w-3.5 h-3.5" />
                {form.store_name}
              </p>
            )}
            <p className="text-xs text-[#78847B] mt-1">{user?.email}</p>
            {form.phone && (
              <p className="text-xs text-[#78847B] mt-1 inline-flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#246B45]" />
                {form.phone}
              </p>
            )}

            <StatusBadge tone="green" className="mt-4 uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Role: {user?.role}
            </StatusBadge>
          </div>

          {/* Unified Account & Store Form */}
          <form onSubmit={handleSaveAll} className={`lg:col-span-8 ${CARD_CLASS} p-6 sm:p-7 space-y-6`}>
            {/* Personal Info Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#E7ECE7]">
                <div className="w-9 h-9 rounded-xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#1D2922]">Informasi Pribadi Seller</h4>
                  <p className="text-xs text-[#78847B]">Kontak utama Seller yang juga digunakan sebagai kontak toko</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Nomor HP (Kontak Seller & Toko)</label>
                  <input
                    type="text"
                    required
                    placeholder="0812xxxxxxxx"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Email (Tetap)</label>
                <input
                  type="text"
                  value={user?.email || ''}
                  disabled
                  className="w-full bg-[#F7F9F5] border border-[#E7ECE7] rounded-xl px-3.5 py-2.5 text-sm text-[#78847B] cursor-not-allowed"
                />
              </div>
            </div>

            {/* Store Info Section */}
            <div className="space-y-4 pt-2 border-t border-[#E7ECE7]">
              <div className="flex items-center gap-2.5 pt-2 pb-2">
                <div className="w-9 h-9 rounded-xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center">
                  <Store className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#1D2922]">Informasi Toko Greenhouse</h4>
                  <p className="text-xs text-[#78847B]">Identitas etalase Marketplace dan titik pertemuan COD kawasan Telkom University</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-2">
                <div className="w-16 h-16 rounded-xl bg-[#DCEBDD] border border-[#C5DEC7] flex items-center justify-center overflow-hidden shrink-0">
                  {resolvedLogo ? (
                    <img src={resolvedLogo} alt="Logo Toko" className="w-full h-full object-cover" />
                  ) : (
                    <Store className="w-7 h-7 text-[#246B45]" />
                  )}
                </div>
                <div className="flex-1">
                  <label className={LABEL_CLASS}>Logo / Foto Toko</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className={FILE_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Nama Toko</label>
                  <input
                    type="text"
                    required
                    value={form.store_name}
                    onChange={(e) => setForm({ ...form, store_name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Alamat Greenhouse / Toko</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Biografi / Deskripsi Toko</label>
                <textarea
                  rows="3"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Titik Lokasi Pertemuan COD yang Tersedia</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {GATE_OPTIONS.map((g) => {
                    const active = form.supported_gates.includes(g.code);
                    return (
                      <button
                        key={g.code}
                        type="button"
                        onClick={() => toggleGate(g.code)}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-[#DCEBDD] border-[#246B45]/40 text-[#246B45]'
                            : 'bg-[#F7F9F5] border-[#E7ECE7] text-[#78847B] hover:text-[#1D2922]'
                        }`}
                      >
                        <MapPin className="w-4 h-4 mb-1" />
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E7ECE7] flex flex-col sm:flex-row gap-3">
              <button type="submit" disabled={saving} className={BTN_PRIMARY}>
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
              <button type="button" onClick={() => setShowPassModal(true)} className={BTN_SECONDARY}>
                <Lock className="w-4 h-4 text-amber-600" />
                Ganti Password
              </button>
            </div>
          </form>
        </div>
      )}

      {showPassModal && <ChangePasswordModal onClose={() => setShowPassModal(false)} />}
    </DashboardLayout>
  );
};

export default SellerProfile;
