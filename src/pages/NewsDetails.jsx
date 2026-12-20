import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Newspaper } from 'lucide-react';
import { BTN_PRIMARY, CARD_CLASS, StatusBadge } from '../components/dashboard/DashboardUI';
import { apiFetch, resolveAssetUrl } from '../services/api';

const getCategoryTone = (category) => {
  if (category === 'Harga Pasar') return 'green';
  if (category === 'Cuaca & Iklim') return 'amber';
  if (category === 'Hama dan Penyakit' || category === 'Hama & Penyakit') return 'rose';
  if (category === 'Teknologi') return 'sky';
  return 'slate';
};

const NewsDetails = () => {
  const { id } = useParams();
  const [news, setNews] = useState(null);
  const [relatedNews, setRelatedNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        const [detailData, allNews] = await Promise.all([
          apiFetch(`/api/news/${id}`).catch(() => null),
          apiFetch('/api/news').catch(() => []),
        ]);
        setNews(detailData);
        const filtered = (Array.isArray(allNews) ? allNews : [])
          .filter((n) => n.id !== parseInt(id, 10))
          .slice(0, 2);
        setRelatedNews(filtered);
      } catch (err) {
        console.error('Gagal mengambil berita:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
    window.scrollTo(0, 0);
  }, [id]);

  const formatDate = (dateStr) =>
    dateStr
      ? new Date(dateStr).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : '-';

  const imgSrc = (image) => resolveAssetUrl(image, 'https://placehold.co/800x400/f7f9f5/246b45?text=No+Image');

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 text-[#78847B]">
        <div className="w-10 h-10 border-4 border-[#DCEBDD] border-t-[#246B45] rounded-full animate-spin" />
        <p className="font-semibold text-xs uppercase tracking-wider">Memuat berita...</p>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center">
          <Newspaper className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#1D2922]">Berita Tidak Ditemukan</h1>
        <p className="text-sm text-[#78847B]">Maaf, berita yang Anda cari tidak tersedia atau telah dihapus.</p>
        <Link to="/news" className={BTN_PRIMARY}>
          Kembali ke Daftar Berita
        </Link>
      </div>
    );
  }

  return (
    <main className="container mx-auto px-4 sm:px-6 py-10 max-w-5xl space-y-10">
      <div>
        <Link
          to="/news"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#78847B] hover:text-[#246B45] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Berita
        </Link>

        <article className={`${CARD_CLASS} overflow-hidden animate-fade-up`}>
          <img
            src={imgSrc(news.image)}
            className="w-full h-72 sm:h-96 object-cover bg-[#F7F9F5] border-b border-[#E7ECE7] shadow-[0_8px_24px_-8px_rgba(29,41,34,0.08)]"
            alt={news.title}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://placehold.co/800x400/f7f9f5/246b45?text=No+Image';
            }}
          />

          <div className="p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge tone={getCategoryTone(news.category)}>{news.category}</StatusBadge>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#78847B] font-medium">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(news.post_date)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1D2922] leading-snug">
              {news.title}
            </h1>

            <div className="pt-2 text-[#1D2922]/85 leading-relaxed space-y-4 text-sm sm:text-base">
              {news.long_desc
                ?.split('\n')
                .filter((p) => p.trim() !== '')
                .map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
            </div>

            <div className="pt-6 border-t border-[#E7ECE7]">
              <Link to="/news" className={BTN_PRIMARY}>
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Daftar Berita
              </Link>
            </div>
          </div>
        </article>
      </div>

      {relatedNews.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-[#1D2922]">Berita Terkait</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {relatedNews.map((item) => (
              <Link
                key={item.id}
                to={`/news/${item.id}`}
                className={`${CARD_CLASS} group overflow-hidden hover:border-[#246B45]/40 hover:shadow-[0_16px_36px_-10px_rgba(36,107,69,0.16)] hover:-translate-y-1 transition-all duration-300`}
              >
                <img
                  src={imgSrc(item.image)}
                  className="w-full h-44 object-cover bg-[#F7F9F5] border-b border-[#E7ECE7]"
                  alt={item.title}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://placehold.co/400x200/f7f9f5/246b45?text=No+Image';
                  }}
                />
                <div className="p-5 space-y-2">
                  <StatusBadge tone={getCategoryTone(item.category)}>{item.category}</StatusBadge>
                  <h3 className="font-bold text-base text-[#1D2922] group-hover:text-[#246B45] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#78847B] line-clamp-2">{item.long_desc}</p>
                  <p className="text-[11px] text-[#78847B] pt-1">{formatDate(item.post_date)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default NewsDetails;
