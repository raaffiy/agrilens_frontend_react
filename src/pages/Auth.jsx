import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sprout,
  Mail,
  Lock,
  User,
  Phone,
  Store,
  Eye,
  EyeOff,
  ArrowLeft,
  ShoppingBag,
  Trees,
  MapPin,
  FileText,
  ImagePlus,
  Info,
} from 'lucide-react';
import {
  BTN_PRIMARY,
  CARD_CLASS,
  FILE_INPUT_CLASS,
  INPUT_CLASS,
  LABEL_CLASS,
  SUBCARD_CLASS,
} from '../components/dashboard/DashboardUI';
import { apiFetch } from '../services/api';
import { useApp } from '../context/useApp';

const Auth = () => {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [logoPreview, setLogoPreview] = useState('');
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    role: 'buyer',
    phone: '',
    store_name: '',
    address: '',
    bio: '',
    logo: null,
  });

  const navigate = useNavigate();
  const location = useLocation();
  const { loginAuth, showToast } = useApp();

  const redirectByUser = (loggedUser) => {
    const returnTo = location.state?.from;
    if (returnTo) {
      navigate(returnTo);
      return;
    }
    if (loggedUser.role === 'admin') {
      navigate('/admin/dashboard');
    } else if (loggedUser.role === 'seller') {
      if (loggedUser.seller_profile?.verification_status === 'approved') {
        navigate('/seller/dashboard');
      } else {
        navigate('/seller/verification');
      }
    } else {
      navigate('/marketplace');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch('/api/login', {
        method: 'POST',
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      loginAuth(data.token, data.user);
      showToast(`Selamat datang kembali, ${data.user.nama}!`, 'success');
      redirectByUser(data.user);
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa email dan password Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, logo: file }));
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(String(reader.result || ''));
      reader.readAsDataURL(file);
    } else {
      setLogoPreview('');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    if (formData.role === 'seller') {
      if (
        !formData.nama.trim() ||
        !formData.phone.trim() ||
        !formData.store_name.trim() ||
        !formData.address.trim() ||
        !formData.bio.trim() ||
        !formData.email.trim()
      ) {
        setError('Seluruh data wajib pendaftaran akun Seller harus diisi.');
        return;
      }
      if (!formData.logo) {
        setError('Logo / foto toko wajib diunggah untuk pengajuan akun Seller.');
        return;
      }
    }

    setSubmitting(true);
    try {
      let data;
      if (formData.role === 'seller') {
        const fd = new FormData();
        fd.append('nama', formData.nama.trim());
        fd.append('email', formData.email.trim());
        fd.append('password', formData.password);
        fd.append('role', 'seller');
        fd.append('phone', formData.phone.trim());
        fd.append('store_name', formData.store_name.trim());
        fd.append('address', formData.address.trim());
        fd.append('bio', formData.bio.trim());
        fd.append('logo', formData.logo);

        data = await apiFetch('/api/register', {
          method: 'POST',
          body: fd,
        });
      } else {
        data = await apiFetch('/api/register', {
          method: 'POST',
          body: JSON.stringify({
            nama: formData.nama.trim(),
            email: formData.email.trim(),
            password: formData.password,
            role: 'buyer',
            phone: formData.phone.trim() || null,
          }),
        });
      }

      loginAuth(data.token, data.user);
      showToast(
        formData.role === 'seller'
          ? 'Pengajuan akun Seller dikirim! Menunggu verifikasi Admin.'
          : 'Akun Buyer berhasil dibuat!',
        formData.role === 'seller' ? 'info' : 'success'
      );
      redirectByUser(data.user);
    } catch (err) {
      setError(err.message || 'Registrasi gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden min-h-[82vh] flex items-center justify-center p-4 sm:p-6">
      <div className="pointer-events-none absolute -top-24 left-1/4 w-80 h-80 rounded-full bg-[#DCEBDD]/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-teal-100/50 blur-3xl" />

      <div className={`relative z-10 w-full ${mode === 'register' && formData.role === 'seller' ? 'max-w-2xl' : 'max-w-lg'} animate-fade-up`}>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#78847B] hover:text-[#246B45] mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>

        <div className={`${CARD_CLASS} p-6 sm:p-8`}>
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#246B45] text-white shadow-[0_6px_22px_rgba(36,107,69,0.32)] flex items-center justify-center mx-auto mb-3">
              <Sprout className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-[#1D2922]">
              Agri<span className="text-[#246B45]">Lens</span> Account
            </h1>
            <p className="text-sm text-[#78847B] mt-1">
              {mode === 'login'
                ? 'Masuk sesuai role Admin, Seller, atau Buyer'
                : formData.role === 'seller'
                  ? 'Lengkapi formulir pengajuan akun Seller untuk diverifikasi Admin'
                  : 'Daftar akun baru Buyer Marketplace AgriLens'}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#F7F9F5] border border-[#E7ECE7] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${mode === 'login'
                  ? 'bg-[#246B45] text-white shadow-xs'
                  : 'text-[#78847B] hover:text-[#1D2922]'
                }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${mode === 'register'
                  ? 'bg-[#246B45] text-white shadow-xs'
                  : 'text-[#78847B] hover:text-[#1D2922]'
                }`}
            >
              Daftar Akun
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm text-center font-semibold">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className={LABEL_CLASS}>Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="email@agrilens.test"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`${INPUT_CLASS} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Minimal 8 karakter"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={`${INPUT_CLASS} pl-10 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78847B] hover:text-[#1D2922]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={submitting} className={`w-full ${BTN_PRIMARY} py-3`}>
                {submitting ? 'Memproses...' : 'Masuk Sekarang'}
              </button>

              <div className={`${SUBCARD_CLASS} mt-4 p-3.5 text-xs text-[#78847B] space-y-1`}>
                <p className="font-semibold text-[#1D2922]">Akun Demo:</p>
                <p>
                  • Admin:{' '}
                  <span className="font-semibold text-yellow-700">mraafi122@gmail.com</span> /{' '}
                  <span className="font-semibold text-[#1D2922]">qweqweqwe</span>
                </p>
                <p>
                  • Seller & Greenhouse:{' '}
                  <span className="font-semibold text-[#246B45]">seller@agrilens.test</span> /{' '}
                  <span className="font-semibold text-[#1D2922]">password123</span>
                </p>
                <p>
                  • Buyer:{' '}
                  <span className="font-semibold text-sky-700">buyer@agrilens.test</span> /{' '}
                  <span className="font-semibold text-[#1D2922]">password123</span>
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className={LABEL_CLASS}>Daftar Sebagai</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, role: 'buyer' });
                      setError('');
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${formData.role === 'buyer'
                        ? 'bg-[#DCEBDD]/70 border-[#246B45] text-[#1D2922]'
                        : 'bg-[#F7F9F5] border-[#E7ECE7] text-[#78847B] hover:border-[#C5DEC7]'
                      }`}
                  >
                    <ShoppingBag className="w-5 h-5 text-[#246B45] mb-1.5" />
                    <p className="font-bold text-sm text-[#1D2922]">Buyer</p>
                    <p className="text-[11px] text-[#78847B]">Beli tanaman COD di area Telkom University</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, role: 'seller' });
                      setError('');
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${formData.role === 'seller'
                        ? 'bg-[#DCEBDD]/70 border-[#246B45] text-[#1D2922]'
                        : 'bg-[#F7F9F5] border-[#E7ECE7] text-[#78847B] hover:border-[#C5DEC7]'
                      }`}
                  >
                    <Trees className="w-5 h-5 text-[#246B45] mb-1.5" />
                    <p className="font-bold text-sm text-[#1D2922]">Seller</p>
                    <p className="text-[11px] text-[#78847B]">Ajukan Greenhouse & Toko (Verifikasi Admin)</p>
                  </button>
                </div>
              </div>

              {formData.role === 'seller' && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    Pengajuan akun <strong>Seller</strong> akan berstatus <strong>Menunggu Verifikasi</strong>. Akses Dashboard Seller dibuka setelah Admin menyetujui pengajuan Anda.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={LABEL_CLASS}>Nama Lengkap *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="Nama lengkap Anda"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>
                    Nomor HP / WhatsApp {formData.role === 'seller' ? '*' : '(Opsional)'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required={formData.role === 'seller'}
                      placeholder="0812xxxxxxxx"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>
              </div>

              {formData.role === 'seller' && (
                <div className="space-y-3.5 pt-1 border-t border-[#E7ECE7]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className={LABEL_CLASS}>Nama Toko *</label>
                      <div className="relative">
                        <Store className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Kebun Hijau Lestari"
                          value={formData.store_name}
                          onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
                          className={`${INPUT_CLASS} pl-10`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Alamat Greenhouse / Toko *</label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="Alamat lengkap greenhouse"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className={`${INPUT_CLASS} pl-10`}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Biografi atau Deskripsi Toko *</label>
                    <div className="relative">
                      <FileText className="w-4 h-4 text-[#78847B] absolute left-3.5 top-3" />
                      <textarea
                        rows="3"
                        required
                        placeholder="Jelaskan profil greenhouse, jenis tanaman yang dibudidayakan, dan keunggulan toko..."
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        className={`${INPUT_CLASS} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Logo / Foto Toko * (JPEG, PNG, WEBP)</label>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-[#F7F9F5] border border-[#E7ECE7] flex items-center justify-center overflow-hidden shrink-0">
                        {logoPreview ? (
                          <img src={logoPreview} alt="Preview Logo" className="w-full h-full object-cover" />
                        ) : (
                          <ImagePlus className="w-6 h-6 text-[#78847B]" />
                        )}
                      </div>
                      <input
                        type="file"
                        required
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleLogoChange}
                        className={FILE_INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={LABEL_CLASS}>Email *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="email@contoh.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Password (min. 8 karakter) *</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Minimal 8 karakter"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className={`${INPUT_CLASS} pl-10 pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78847B] hover:text-[#1D2922]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button type="submit" disabled={submitting} className={`w-full ${BTN_PRIMARY} py-3`}>
                {submitting
                  ? 'Mengirim Pengajuan...'
                  : formData.role === 'seller'
                    ? 'Ajukan Akun'
                    : 'Buat Akun Sekarang'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
