import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Calendar } from 'lucide-react';
import { CARD_CLASS, EmptyState, StatusBadge } from '../components/dashboard/DashboardUI';
import { apiFetch, resolveAssetUrl } from '../services/api';

const getCategoryTone = (category) => {
  if (category === 'Harga Pasar') return 'green';
  if (category === 'Cuaca & Iklim') return 'amber';
  if (category === 'Hama dan Penyakit' || category === 'Hama & Penyakit') return 'rose';
  if (category === 'Teknologi') return 'sky';
  return 'slate';
};

const News = () => {
  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/news')
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const mappedData = list.map((item) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          excerpt: item.long_desc?.length > 100 ? `${item.long_desc.substring(0, 100)}...` : item.long_desc || '',
          date: item.post_date
            ? new Date(item.post_date).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })
            : '-',
          img: resolveAssetUrl(item.image, 'https://placehold.co/400x400/f7f9f5/246b45?text=No+Image'),
          tone: getCategoryTone(item.category),
        }));
        setNewsData(mappedData);
      })
      .catch((err) => {
        console.error('Gagal mengambil berita:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-10 pb-10">
      <section className="relative overflow-hidden bg-white border-b border-[#E7ECE7] py-12">
        <div className="pointer-events-none absolute -top-24 left-1/4 w-72 h-72 rounded-full bg-[#DCEBDD]/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-72 h-72 rounded-full bg-sky-100/45 blur-3xl" />
        <div className="relative z-10 container mx-auto px-4 sm:px-6 text-center max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1D2922]">
            Berita Terbaru <span className="text-[#246B45]">AgriLens</span>
          </h1>
          <p className="text-sm sm:text-base text-[#78847B] leading-relaxed">
            Update informasi terbaru seputar pertanian modern, harga komoditas, iklim, dan inovasi budidaya greenhouse.
          </p>
        </div>
      </section>

      <main className="container mx-auto px-4 sm:px-6">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-88 rounded-2xl bg-white border border-[#E7ECE7] animate-pulse" />
            ))}
          </div>
        ) : newsData.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Belum ada berita"
            description="Artikel berita terbaru akan ditampilkan di sini."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {newsData.map((news) => (
              <article
                key={news.id}
                className={`${CARD_CLASS} group overflow-hidden hover:border-[#246B45]/40 hover:shadow-[0_16px_36px_-10px_rgba(36,107,69,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col`}
              >
                <Link to={`/news/${news.id}`} className="h-48 overflow-hidden block bg-[#F7F9F5]">
                  <img
                    src={news.img}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    alt={news.title}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://placehold.co/400x400/f7f9f5/246b45?text=No+Image';
                    }}
                  />
                </Link>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <StatusBadge tone={news.tone}>{news.category}</StatusBadge>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#78847B]">
                      <Calendar className="w-3 h-3" />
                      {news.date}
                    </span>
                  </div>

                  <Link to={`/news/${news.id}`}>
                    <h3 className="text-lg font-bold text-[#1D2922] group-hover:text-[#246B45] transition-colors line-clamp-2">
                      {news.title}
                    </h3>
                  </Link>
                  <p className="text-[#78847B] text-xs sm:text-sm mt-2 line-clamp-3 flex-1 leading-relaxed">
                    {news.excerpt}
                  </p>

                  <Link
                    to={`/news/${news.id}`}
                    className="inline-flex items-center gap-1 mt-4 pt-3 border-t border-[#E7ECE7] text-xs font-semibold text-[#246B45] hover:underline"
                  >
                    Baca Selengkapnya →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default News;
