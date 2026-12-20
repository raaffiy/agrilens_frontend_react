import { Link } from 'react-router-dom';
import {
  Trees,
  Camera,
  Store,
  BookOpen,
  Activity,
  Users,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_SOFT,
  CARD_CLASS,
  StatusBadge,
} from '../components/dashboard/DashboardUI';
import { useApp } from '../context/useApp';

const DOKUMENTASI = [
  { src: '/assets/dokumentasi/dok1.jpeg', caption: 'Dokumentasi Lapangan #1' },
  { src: '/assets/dokumentasi/dok2.jpeg', caption: 'Dokumentasi Lapangan #2' },
  { src: '/assets/dokumentasi/dok3.jpeg', caption: 'Dokumentasi Lapangan #3' },
  { src: '/assets/dokumentasi/dok4.jpeg', caption: 'Dokumentasi Lapangan #4' },
];

const Home = () => {
  const { user } = useApp();

  const primaryCta = user
    ? user.role === 'admin'
      ? '/admin/dashboard'
      : user.role === 'seller'
        ? '/seller/greenhouse'
        : '/marketplace'
    : '/auth';

  return (
    <div>
      {/* Hero Section (White Surface + Natural Greenhouse Visual) */}
      <section className="relative overflow-hidden bg-white border-b border-[#E7ECE7]">
        <div className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#DCEBDD]/60 blur-3xl" />
        <div className="pointer-events-none absolute top-10 -right-24 w-96 h-96 rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="relative z-10 container mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center animate-fade-up">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F9F5] border border-[#E7ECE7] text-xs font-medium text-[#246B45]">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>Beroperasi di kawasan Telkom University & sekitarnya</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1D2922] leading-tight tracking-tight">
                Kelola Greenhouse Cerdas, Diagnosa Tanaman, hingga Panen ke{' '}
                <span className="text-[#246B45]">Marketplace</span>
              </h1>

              <p className="text-sm sm:text-base text-[#78847B] leading-relaxed max-w-2xl">
                Platform terpadu untuk memantau pertumbuhan & lingkungan greenhouse secara terstruktur (siap IoT), menganalisis kesehatan tanaman dengan AI Camera, dan menyalurkan hasil budidaya langsung melalui titik temu COD di area Telkom University.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link to={primaryCta} className={`${BTN_PRIMARY} py-3 px-6 group`}>
                  <span>{user ? 'Masuk ke Workspace' : 'Mulai Sekarang'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link to="/lens-ai" className={`${BTN_SOFT} py-3 px-5`}>
                  <Camera className="w-4 h-4" />
                  Coba AI Camera
                </Link>
                <Link to="/marketplace" className={`${BTN_SECONDARY} py-3 px-5`}>
                  <Store className="w-4 h-4 text-[#246B45]" />
                  Jelajahi Marketplace
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-[#E7ECE7] bg-[#DCEBDD]/40 shadow-[0_18px_42px_-12px_rgba(36,107,69,0.20)]">
                <img
                  src="/assets/latarbelakang.jpeg"
                  alt="Smart Greenhouse AgriLens"
                  className="w-full h-72 sm:h-88 object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-white/85 backdrop-blur-md border border-white/80 rounded-2xl p-3.5 shadow-[0_10px_28px_-6px_rgba(29,41,34,0.14)] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_16px_rgba(36,107,69,0.25)] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1D2922] truncate">Monitoring Siap-IoT & COD Telkom University</p>
                      <p className="text-[11px] text-[#78847B] truncate">Terintegrasi dari kebun hingga pembeli</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Pillar Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#F7F9F5] border border-[#E7ECE7] shadow-[0_6px_22px_-8px_rgba(29,41,34,0.06)] hover:border-[#246B45]/40 hover:shadow-[0_16px_34px_-10px_rgba(36,107,69,0.15)] hover:-translate-y-1 transition-all duration-300">
              <div className="w-11 h-11 rounded-xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_20px_rgba(36,107,69,0.24)] flex items-center justify-center mb-4">
                <Trees className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#1D2922] mb-2">Greenhouse Management</h3>
              <p className="text-xs sm:text-sm text-[#78847B] leading-relaxed">
                Catat perkembangan tinggi, jumlah daun, kondisi suhu/kelembapan/pH (manual & siap IoT), jadwal perawatan, rekomendasi otomatis, hingga panen.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F7F9F5] border border-[#E7ECE7] shadow-[0_6px_22px_-8px_rgba(29,41,34,0.06)] hover:border-[#246B45]/40 hover:shadow-[0_16px_34px_-10px_rgba(13,148,136,0.15)] hover:-translate-y-1 transition-all duration-300">
              <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 shadow-[0_0_20px_rgba(13,148,136,0.22)] flex items-center justify-center mb-4">
                <Camera className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#1D2922] mb-2">AI Camera & Analisa Tanah</h3>
              <p className="text-xs sm:text-sm text-[#78847B] leading-relaxed">
                Foto langsung daun tanaman untuk deteksi jenis, penyakit, dan defisiensi nutrisi, serta rekomendasi tanaman dari parameter tanah manual.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F7F9F5] border border-[#E7ECE7] shadow-[0_6px_22px_-8px_rgba(29,41,34,0.06)] hover:border-[#246B45]/40 hover:shadow-[0_16px_34px_-10px_rgba(2,132,199,0.15)] hover:-translate-y-1 transition-all duration-300">
              <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 shadow-[0_0_20px_rgba(2,132,199,0.22)] flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#1D2922] mb-2">Plant Marketplace Kawasan Telkom Univ</h3>
              <p className="text-xs sm:text-sm text-[#78847B] leading-relaxed">
                Publikasikan hasil panen greenhouse ke katalog toko. Buyer memilih lokasi pertemuan COD sekitar Telkom University dan Podomoro Park.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Latar Belakang (Soft Green Band) */}
      <section className="relative overflow-hidden bg-[#DCEBDD]/45 border-b border-[#C5DEC7]/60 py-14 md:py-16">
        <div className="pointer-events-none absolute -bottom-20 right-1/3 w-80 h-80 rounded-full bg-white/50 blur-3xl" />
        <div className="relative z-10 container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8">
            <div className={`md:col-span-7 ${CARD_CLASS} p-7 sm:p-9 space-y-4`}>
              <StatusBadge tone="green">Tentang Platform</StatusBadge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1D2922]">
                <span className="text-[#246B45]">Latar Belakang</span> AgriLens
              </h2>
              <p className="text-[#78847B] leading-relaxed text-sm sm:text-base">
                AgriLens lahir dari kebutuhan pengelola kebun, petani greenhouse, dan masyarakat untuk memiliki platform monitoring budidaya yang mudah diakses, terstruktur, dan terhubung langsung dengan ekosistem pasar. Dengan menggabungkan pencatatan perkembangan tanaman, pemantauan lingkungan siap-IoT, AI Camera, dan marketplace COD di kawasan Telkom University, AgriLens menciptakan alur pertanian modern dari tanam hingga panen dan transaksi.
              </p>
            </div>
            <div className="md:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#C5DEC7] bg-white p-2 shadow-[0_14px_34px_-10px_rgba(36,107,69,0.18)]">
                <img
                  src="/assets/latarbelakang2.jpeg"
                  alt="Smart Farming"
                  className="rounded-xl object-cover h-64 sm:h-72 w-full hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tujuan (Light Canvas #F7F9F5) */}
      <section className="py-14 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <div className="max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1D2922]">
              Tujuan <span className="text-[#246B45]">Kami</span>
            </h2>
            <p className="text-sm text-[#78847B] mt-2">
              Membangun budidaya greenhouse yang terukur, edukatif, dan terhubung langsung ke pembeli.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: BookOpen,
                title: 'Literasi Pertanian',
                desc: 'Meningkatkan literasi budidaya modern melalui modul edukasi, berita pertanian, dan forum diskusi.',
              },
              {
                icon: Activity,
                title: 'Monitoring Cerdas',
                desc: 'Membantu pengelola greenhouse memantau pertumbuhan tanaman dan parameter lingkungan secara rapi dan berkelanjutan.',
              },
              {
                icon: Users,
                title: 'Ekosistem Kolaboratif',
                desc: 'Menghubungkan pengelola greenhouse, pembeli tanaman, dan komunitas dalam satu platform yang transparan.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`${CARD_CLASS} p-7 hover:-translate-y-1 hover:border-[#246B45]/40 hover:shadow-[0_16px_36px_-10px_rgba(36,107,69,0.15)] transition-all duration-300`}
                >
                  <div className="w-12 h-12 rounded-xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_20px_rgba(36,107,69,0.22)] flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1D2922] mb-2">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#78847B] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Manfaat (White Surface Band) */}
      <section className="bg-white border-y border-[#E7ECE7] py-14 md:py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1D2922] text-center mb-10">
            Manfaat <span className="text-[#246B45]">AgriLens</span>
          </h2>
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-5">
            {[
              {
                icon: BookOpen,
                title: 'Edukasi & Perawatan Terarah',
                desc: 'Panduan menanam, pembuatan pupuk, jadwal penyiraman/pemupukan, dan rekomendasi perawatan otomatis.',
              },
              {
                icon: Activity,
                title: 'Data Lingkungan Terstruktur',
                desc: 'Pencatatan suhu, kelembapan udara, kelembapan tanah, dan pH yang siap diintegrasikan dengan sensor IoT.',
              },
              {
                icon: ShieldCheck,
                title: 'Transaksi COD Aman di Area Telkom Univ',
                desc: 'Pembeli memilih titik pertemuan langsung di kawasan Telkom University & Podomoro Park, memantau status persiapan, dan membayar tunai saat serah terima.',
              },
              {
                icon: TrendingUp,
                title: 'Peningkatan Produktivitas Panen',
                desc: 'Riwayat pertumbuhan hingga kualitas panen tercatat lengkap dan langsung terhubung ke stok marketplace.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#F7F9F5] border border-[#E7ECE7] p-6 rounded-2xl shadow-[0_4px_16px_-6px_rgba(29,41,34,0.05)] hover:border-[#246B45]/40 hover:shadow-[0_14px_30px_-8px_rgba(36,107,69,0.14)] hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_18px_rgba(36,107,69,0.22)] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-[#1D2922] mb-1">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-[#78847B] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Galeri Dokumentasi */}
      <section className="py-14 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1D2922] mb-10">
            Galeri <span className="text-[#246B45]">Dokumentasi</span>
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
            {DOKUMENTASI.map((item, index) => (
              <div
                key={item.src}
                className={`${CARD_CLASS} group overflow-hidden p-2 hover:-translate-y-1 hover:shadow-[0_16px_34px_-10px_rgba(36,107,69,0.16)] transition-all duration-300`}
              >
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src={item.src}
                    alt={`Dokumentasi ${index + 1}`}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/assets/dokumentasi/pertemuanPertama.jpg';
                    }}
                    className="w-full h-48 object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#1D2922]/55 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center p-3">
                    <p className="text-white text-sm font-semibold">{item.caption}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
