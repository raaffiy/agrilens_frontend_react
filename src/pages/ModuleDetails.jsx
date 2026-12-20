import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Sprout, CheckCircle2, Wrench } from 'lucide-react';
import { BTN_PRIMARY, CARD_CLASS, StatusBadge, SUBCARD_CLASS } from '../components/dashboard/DashboardUI';
import { apiFetch, getYouTubeThumbnail, getYouTubeVideoId, resolveAssetUrl } from '../services/api';

const ModuleDetails = () => {
  const { id } = useParams();
  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedModules, setRelatedModules] = useState([]);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const [detailData, allModules] = await Promise.all([
          apiFetch(`/api/modules/${id}`).catch(() => null),
          apiFetch('/api/modules').catch(() => []),
        ]);
        setModule(detailData);
        const filtered = (Array.isArray(allModules) ? allModules : [])
          .filter((m) => m.id !== parseInt(id, 10))
          .slice(0, 3);
        setRelatedModules(filtered);
      } catch (err) {
        console.error('Gagal mengambil detail modul:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 text-[#78847B]">
        <div className="w-10 h-10 border-4 border-[#DCEBDD] border-t-[#246B45] rounded-full animate-spin" />
        <p className="font-semibold text-xs uppercase tracking-wider">Memuat modul...</p>
      </div>
    );
  }

  if (!module) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center">
          <BookOpen className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#1D2922]">Modul Tidak Ditemukan</h1>
        <p className="text-sm text-[#78847B]">Maaf, panduan yang Anda cari tidak tersedia atau telah dihapus.</p>
        <Link to="/module" className={BTN_PRIMARY}>
          Kembali ke Edukasi
        </Link>
      </div>
    );
  }

  const isYouTube = (url) => Boolean(url && (url.includes('youtube.com') || url.includes('youtu.be')));
  const getYouTubeEmbedUrl = (url) => {
    const videoId = getYouTubeVideoId(url);
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };

  const fallbackSrc = 'https://placehold.co/800x800/f7f9f5/246b45?text=AgriLens';
  const imgSrc = resolveAssetUrl(module.image, fallbackSrc);

  return (
    <>
      <header className="relative overflow-hidden bg-white border-b border-[#E7ECE7]">
        <div className="pointer-events-none absolute -top-24 right-1/4 w-72 h-72 rounded-full bg-[#DCEBDD]/55 blur-3xl" />
        <div className="relative z-10 container mx-auto px-4 sm:px-6 py-10 max-w-6xl">
          <Link
            to="/module"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#78847B] hover:text-[#246B45] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Daftar Modul
          </Link>

          <div className="grid md:grid-cols-12 gap-8 items-center animate-fade-up">
            <div className="md:col-span-7 space-y-4">
              {module.category && (
                <StatusBadge tone="green">
                  <Sprout className="w-3.5 h-3.5" />
                  {module.category}
                </StatusBadge>
              )}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1D2922] leading-tight">
                {module.category === 'Panduan Membuat Pupuk'
                  ? 'Panduan Lengkap Membuat '
                  : 'Panduan Lengkap Menanam '}
                <span className="text-[#246B45] block mt-1">{module.title}</span>
              </h1>
              {module.short_desc && (
                <p className="text-[#78847B] text-sm sm:text-base max-w-xl leading-relaxed">
                  {module.short_desc}
                </p>
              )}
            </div>

            <div className="md:col-span-5 flex justify-center">
              <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-[#E7ECE7] bg-[#F7F9F5] shadow-[0_14px_34px_-10px_rgba(36,107,69,0.16)]">
                {module.category === 'Panduan Membuat Pupuk' && isYouTube(module.image) ? (
                  <iframe
                    className="w-full h-full"
                    src={getYouTubeEmbedUrl(module.image)}
                    title={module.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <img
                    src={imgSrc}
                    alt={`Ilustrasi ${module.title}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = fallbackSrc;
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 py-10 max-w-6xl space-y-12">
        <div className={`${CARD_CLASS} p-6 sm:p-10 space-y-8`}>
          {module.long_desc && (
            <div className="space-y-2.5">
              <h2 className="text-xl font-bold text-[#1D2922] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#246B45]" />
                Deskripsi Panduan
              </h2>
              <p className="text-[#78847B] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                {module.long_desc}
              </p>
            </div>
          )}

          {module.benefits && (
            <div className="space-y-2.5">
              <h2 className="text-xl font-bold text-[#1D2922] flex items-center gap-2">
                <Sprout className="w-5 h-5 text-[#246B45]" />
                {module.category === 'Panduan Membuat Pupuk' ? 'Bahan-bahan' : 'Manfaat'}
              </h2>
              <div className={`${SUBCARD_CLASS} p-5`}>
                <p className="text-[#1D2922] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                  {module.benefits}
                </p>
              </div>
            </div>
          )}

          {module.planting_steps && (
            <div className="space-y-2.5">
              <h2 className="text-xl font-bold text-[#1D2922] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#246B45]" />
                Langkah-langkah
              </h2>
              <div className="p-5 rounded-xl bg-[#DCEBDD]/45 border border-[#C5DEC7]">
                <p className="text-[#1D2922] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                  {module.planting_steps}
                </p>
              </div>
            </div>
          )}

          {module.care_tips && (
            <div className="space-y-2.5">
              <h2 className="text-xl font-bold text-[#1D2922] flex items-center gap-2">
                <Wrench className="w-5 h-5 text-[#246B45]" />
                {module.category === 'Panduan Membuat Pupuk' ? 'Alat yang Dibutuhkan' : 'Tips Perawatan'}
              </h2>
              <div className={`${SUBCARD_CLASS} p-5`}>
                <p className="text-[#1D2922] leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                  {module.care_tips}
                </p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#E7ECE7] text-center">
            <Link to="/module" className={BTN_PRIMARY}>
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Daftar Modul
            </Link>
          </div>
        </div>

        {relatedModules.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-[#1D2922]">
              Modul <span className="text-[#246B45]">Terkait</span>
            </h2>

            <div className="grid md:grid-cols-3 gap-6">
              {relatedModules.map((rel) => {
                const relImg =
                  rel.category === 'Panduan Membuat Pupuk'
                    ? getYouTubeThumbnail(rel.image, 'https://placehold.co/600x400/f7f9f5/246b45?text=AgriLens')
                    : resolveAssetUrl(rel.image, 'https://placehold.co/600x400/f7f9f5/246b45?text=AgriLens');
                return (
                  <Link
                    key={rel.id}
                    to={`/module/${rel.id}`}
                    className={`${CARD_CLASS} group overflow-hidden hover:border-[#246B45]/40 hover:shadow-[0_16px_36px_-10px_rgba(36,107,69,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col`}
                  >
                    <div className="h-44 overflow-hidden bg-[#F7F9F5]">
                      <img
                        src={relImg}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://placehold.co/600x400/f7f9f5/246b45?text=AgriLens';
                        }}
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="text-base font-bold text-[#1D2922] group-hover:text-[#246B45] transition-colors">
                        {rel.title}
                      </h3>
                      <p className="text-xs text-[#78847B] mt-1 line-clamp-2">
                        {rel.short_desc || rel.long_desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </>
  );
};

export default ModuleDetails;
