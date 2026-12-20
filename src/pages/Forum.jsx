import { useState, useEffect } from 'react';
import { MessageSquare, Plus, Search, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_CLASS,
  DashboardModal,
  EmptyState,
  INPUT_CLASS,
  LABEL_CLASS,
  StatusBadge,
} from '../components/dashboard/DashboardUI';
import { apiFetch } from '../services/api';
import { useApp } from '../context/useApp';

const Forum = () => {
  const { showToast } = useApp();
  const [discussions, setDiscussions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [openAnswers, setOpenAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newPost, setNewPost] = useState({ content: '' });

  const fetchDiscussions = async () => {
    try {
      const data = await apiFetch('/api/discussions');
      setDiscussions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Gagal mengambil data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiFetch('/api/discussions')
      .then((data) => {
        if (active) {
          setDiscussions(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Gagal mengambil data:', err);
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleAnswer = (id) => {
    setOpenAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newPost.content.trim()) return;

    setSubmitting(true);
    try {
      await apiFetch('/api/discussions', {
        method: 'POST',
        body: JSON.stringify({ content: newPost.content.trim() }),
      });
      showToast('Pertanyaan berhasil diposting!', 'success');
      setShowModal(false);
      setNewPost({ content: '' });
      fetchDiscussions();
    } catch (err) {
      showToast(err.message || 'Gagal memposting pertanyaan.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredDiscussions = discussions.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return item.content?.toLowerCase().includes(q) || item.answer?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-8 pb-10">
      <section className="relative overflow-hidden bg-white border-b border-[#E7ECE7] py-12">
        <div className="pointer-events-none absolute -top-24 left-1/4 w-72 h-72 rounded-full bg-[#DCEBDD]/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-72 h-72 rounded-full bg-amber-100/40 blur-3xl" />
        <div className="relative z-10 container mx-auto px-4 sm:px-6 text-center max-w-3xl space-y-4">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1D2922]">
            Forum Diskusi & <span className="text-[#246B45]">Tanya Jawab</span>
          </h1>
          <p className="text-sm sm:text-base text-[#78847B] leading-relaxed">
            Saling berbagi pengalaman, bertanya, dan belajar bersama komunitas petani greenhouse AgriLens.
          </p>
          <div className="pt-2">
            <button type="button" onClick={() => setShowModal(true)} className={`${BTN_PRIMARY} px-6 py-3`}>
              <Plus className="w-4 h-4" />
              Buat Pertanyaan
            </button>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl space-y-6">
        <div className={`${CARD_CLASS} p-4`}>
          <div className="relative">
            <Search className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pertanyaan atau topik diskusi..."
              className={`${INPUT_CLASS} pl-10`}
            />
          </div>
        </div>

        <section className="space-y-4">
          {loading ? (
            <div className={`${CARD_CLASS} p-10 text-center text-sm text-[#78847B]`}>Memuat diskusi...</div>
          ) : filteredDiscussions.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="Belum ada diskusi yang sesuai"
              description="Ajukan pertanyaan pertama Anda atau ubah kata kunci pencarian."
            />
          ) : (
            filteredDiscussions.map((item) => (
              <div
                key={item.id}
                className={`${CARD_CLASS} p-6 hover:border-[#246B45]/40 hover:shadow-[0_12px_30px_-8px_rgba(36,107,69,0.12)] hover:-translate-y-0.5 transition-all duration-200 space-y-3`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-[#78847B]">
                    <span className="font-semibold text-[#1D2922]">
                      {item.user?.nama || 'Anggota Komunitas'}
                    </span>
                    <span>•</span>
                    <span>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : '-'}
                    </span>
                  </div>
                  <StatusBadge tone={item.answer ? 'green' : 'amber'} className="text-[11px] py-0.5">
                    {item.answer ? 'Sudah Dijawab' : 'Menunggu Jawaban'}
                  </StatusBadge>
                </div>

                <p className="text-[#1D2922] text-sm sm:text-base leading-relaxed font-medium">
                  {item.content}
                </p>

                <button
                  type="button"
                  onClick={() => toggleAnswer(item.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#246B45] hover:underline cursor-pointer"
                >
                  {openAnswers[item.id] ? (
                    <>
                      Sembunyikan Jawaban <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Lihat Jawaban <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>

                {openAnswers[item.id] && (
                  <div
                    className={`p-4 rounded-xl border ${
                      item.answer
                        ? 'bg-[#DCEBDD]/45 border-[#C5DEC7]'
                        : 'bg-[#F7F9F5] border-[#E7ECE7]'
                    }`}
                  >
                    {item.answer ? (
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#246B45] uppercase">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Jawaban Resmi Admin
                        </span>
                        <p className="text-sm text-[#1D2922] leading-relaxed">{item.answer}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#78847B] italic">Belum ada jawaban dari admin.</p>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      </div>

      {showModal && (
        <DashboardModal
          title="Buat Pertanyaan"
          subtitle="Tanyakan permasalahan budidaya Anda kepada tim dan komunitas AgriLens"
          onClose={() => setShowModal(false)}
        >
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className={LABEL_CLASS}>Detail Pertanyaan</label>
              <textarea
                rows="4"
                placeholder="Tulis detail pertanyaan kamu..."
                value={newPost.content}
                onChange={(e) => setNewPost({ content: e.target.value })}
                required
                className={INPUT_CLASS}
              />
            </div>
            <div className="pt-2 border-t border-[#E7ECE7] flex justify-end gap-3">
              <button type="button" onClick={() => setShowModal(false)} className={BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" disabled={submitting} className={BTN_PRIMARY}>
                {submitting ? 'Mengirim...' : 'Kirim Pertanyaan'}
              </button>
            </div>
          </form>
        </DashboardModal>
      )}
    </div>
  );
};

export default Forum;
