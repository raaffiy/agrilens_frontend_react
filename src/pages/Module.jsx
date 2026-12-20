import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, PlayCircle, Sprout } from 'lucide-react';
import { CARD_CLASS, EmptyState, StatusBadge } from '../components/dashboard/DashboardUI';
import { apiFetch, getYouTubeThumbnail, resolveAssetUrl } from '../services/api';

const ModuleCard = ({ module }) => {
  const isPupuk = module.category === 'Panduan Membuat Pupuk';
  const imgSrc = isPupuk
    ? getYouTubeThumbnail(module.image, 'https://placehold.co/400x600/f7f9f5/246b45?text=Module')
    : resolveAssetUrl(module.image, 'https://placehold.co/400x600/f7f9f5/246b45?text=Module');

  return (
    <Link
      to={`/module/${module.id}`}
      className={`${CARD_CLASS} group overflow-hidden hover:border-[#246B45]/40 hover:shadow-[0_16px_36px_-10px_rgba(36,107,69,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col`}
    >
      <div className="relative h-52 overflow-hidden bg-[#F7F9F5]">
        <img
          src={imgSrc}
          alt={module.title}
          className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/400x600/f7f9f5/246b45?text=Module';
          }}
        />
        <div className="absolute top-3 left-3">
          <StatusBadge tone="green" className="bg-white/85 backdrop-blur-md border-white/70 shadow-sm">
            {module.category}
          </StatusBadge>
        </div>
        {isPupuk && (
          <div className="absolute top-3 right-3 bg-rose-600/95 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 shadow-[0_4px_12px_rgba(225,29,72,0.3)]">
            <PlayCircle className="w-3.5 h-3.5" />
            Video
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-[#1D2922] mb-1.5 group-hover:text-[#246B45] transition-colors line-clamp-1">
          {module.title}
        </h3>
        <p className="text-xs sm:text-sm text-[#78847B] line-clamp-2 leading-relaxed">
          {module.short_desc || module.long_desc}
        </p>
        <span className="mt-4 pt-3 border-t border-[#E7ECE7] text-xs font-semibold text-[#246B45] inline-flex items-center gap-1">
          Baca Panduan →
        </span>
      </div>
    </Link>
  );
};

const ModuleGrid = ({ list, loading }) => {
  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-80 rounded-2xl bg-white border border-[#E7ECE7] animate-pulse" />
        ))}
      </div>
    );
  }
  if (list.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Belum ada modul pada kategori ini"
        description="Modul panduan budidaya akan segera tersedia."
      />
    );
  }
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {list.map((module) => (
        <ModuleCard key={module.id} module={module} />
      ))}
    </div>
  );
};

const Module = () => {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/modules')
      .then((data) => {
        setModules(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error('Gagal mengambil modul:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const tananam = modules.filter((m) => m.category === 'Panduan Menanam');
  const pupuk = modules.filter((m) => m.category === 'Panduan Membuat Pupuk');

  return (
    <div className="space-y-12 pb-10">
      <section className="relative overflow-hidden bg-white border-b border-[#E7ECE7] py-12">
        <div className="pointer-events-none absolute -top-24 left-1/4 w-72 h-72 rounded-full bg-[#DCEBDD]/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-72 h-72 rounded-full bg-teal-100/45 blur-3xl" />
        <div className="relative z-10 container mx-auto px-4 sm:px-6 text-center max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1D2922]">
            Module Edukasi <span className="text-[#246B45]">Pertanian</span>
          </h1>
          <p className="text-sm sm:text-base text-[#78847B] leading-relaxed">
            Pelajari teknik menanam berbagai jenis tanaman pangan dan pembuatan pupuk organik dengan panduan terstruktur dari AgriLens.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_18px_rgba(36,107,69,0.22)] flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1D2922]">
              Panduan <span className="text-[#246B45]">Menanam</span>
            </h2>
            <p className="text-xs text-[#78847B]">Langkah penanaman, manfaat, dan perawatan tanaman</p>
          </div>
        </div>
        <ModuleGrid list={tananam} loading={loading} />
      </section>

      <section className="bg-[#DCEBDD]/40 border-y border-[#C5DEC7]/60 py-12">
        <div className="container mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#C5DEC7] text-[#246B45] shadow-[0_0_18px_rgba(36,107,69,0.20)] flex items-center justify-center">
              <PlayCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#1D2922]">
                Panduan <span className="text-[#246B45]">Membuat Pupuk</span>
              </h2>
              <p className="text-xs text-[#78847B]">Tutorial video dan tahapan meracik pupuk organik</p>
            </div>
          </div>
          <ModuleGrid list={pupuk} loading={loading} />
        </div>
      </section>
    </div>
  );
};

export default Module;
