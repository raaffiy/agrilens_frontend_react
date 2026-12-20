import { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Newspaper,
  MessageSquare,
  Plus,
  Search,
  Edit3,
  Trash2,
  Calendar,
  PlayCircle,
  Inbox,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  BTN_DANGER_SOFT,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_CLASS,
  DashboardModal,
  FILE_INPUT_CLASS,
  FilterPills,
  INPUT_CLASS,
  LABEL_CLASS,
  SELECT_CLASS,
  StatCard,
  StatusBadge,
} from '../../components/dashboard/DashboardUI';
import {
  apiFetch,
  getYouTubeThumbnail,
  getYouTubeVideoId,
  resolveAssetUrl,
} from '../../services/api';
import { useApp } from '../../context/useApp';

const ContentManagement = () => {
  const { user, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('modules');
  const [allData, setAllData] = useState({ modules: [], news: [], discussions: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({});

  const loadAllData = useCallback(async () => {
    const endpoints = ['modules', 'news', 'discussions'];
    const responses = await Promise.all(
      endpoints.map((ep) =>
        apiFetch(`/api/${ep}`)
          .then((data) => (Array.isArray(data) ? data : []))
          .catch(() => [])
      )
    );

    return {
      modules: responses[0],
      news: responses[1],
      discussions: responses[2],
    };
  }, []);

  const refreshActiveTab = useCallback(async (tabName) => {
    try {
      const data = await apiFetch(`/api/${tabName}`);
      setAllData((prev) => ({
        ...prev,
        [tabName]: Array.isArray(data) ? data : [],
      }));
    } catch (err) {
      console.error('Error refreshing tab:', err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadAllData()
      .then((data) => {
        if (active) {
          setAllData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Error fetching data:', err);
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadAllData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus data ini?')) return;

    setDeletingId(id);
    try {
      const result = await apiFetch(`/api/${activeTab}/${id}`, { method: 'DELETE' });
      setAllData((prev) => ({
        ...prev,
        [activeTab]: prev[activeTab].filter((item) => item.id !== id),
      }));
      showToast(result.message || 'Data berhasil dihapus', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal menghapus data', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedItem(null);
    if (activeTab === 'discussions') {
      setFormData({ title: '', author: user?.nama || '', content: '', category: 'Tips Menanam' });
    } else {
      setFormData({ title: '', category: '', image: '', short_desc: '', long_desc: '' });
    }
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setModalMode('edit');
    setSelectedItem(item);
    const dataToSet = { ...item };
    if (dataToSet.post_date) {
      dataToSet.post_date = dataToSet.post_date.split('T')[0];
    }
    setFormData(dataToSet);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const path =
      modalMode === 'add'
        ? `/api/${activeTab}`
        : `/api/${activeTab}/${selectedItem.id}`;

    try {
      let result;

      if (activeTab === 'news' || activeTab === 'modules') {
        const data = new FormData();

        if (modalMode === 'edit') {
          data.append('_method', 'PUT');
        }

        if (user?.id) {
          data.append('userId', user.id);
        }

        Object.keys(formData).forEach((key) => {
          if (formData[key] !== null && formData[key] !== undefined) {
            data.append(key, formData[key]);
          }
        });

        result = await apiFetch(path, { method: 'POST', body: data });
      } else {
        const jsonData = { ...formData };
        if (user?.id) {
          jsonData.userId = user.id;
        }

        result = await apiFetch(path, {
          method: modalMode === 'add' ? 'POST' : 'PUT',
          body: JSON.stringify(jsonData),
        });
      }

      showToast(result.message || 'Data berhasil disimpan', 'success');
      setShowModal(false);
      const createdOrUpdated = result.module || result.news;
      if (createdOrUpdated) {
        setAllData((prev) => ({
          ...prev,
          [activeTab]:
            modalMode === 'add'
              ? [...prev[activeTab], createdOrUpdated]
              : prev[activeTab].map((item) => (item.id === createdOrUpdated.id ? createdOrUpdated : item)),
        }));
      } else {
        refreshActiveTab(activeTab);
      }
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan data', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs = [
    { id: 'modules', label: 'Modul Edukasi', icon: BookOpen, tone: 'green' },
    { id: 'news', label: 'Berita Pertanian', icon: Newspaper, tone: 'sky' },
    { id: 'discussions', label: 'Forum Diskusi', icon: MessageSquare, tone: 'amber' },
  ];

  const currentData = (Array.isArray(allData[activeTab]) ? allData[activeTab] : []).filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.content?.toLowerCase().includes(q) ||
      item.short_desc?.toLowerCase().includes(q)
    );
  });

  const getThumbnailSrc = (item) => {
    if (activeTab === 'modules' && item.category === 'Panduan Membuat Pupuk') {
      return getYouTubeThumbnail(item.image, 'https://placehold.co/400x400/f7f9f5/246b45?text=Pupuk');
    }
    return resolveAssetUrl(item.image, 'https://placehold.co/400x400/f7f9f5/246b45?text=AgriLens');
  };

  const previewVideoId = getYouTubeVideoId(formData.image);

  return (
    <DashboardLayout
      title="Manajemen Konten Edukasi"
      subtitle="Kelola Module Edukasi, Berita Pertanian, dan moderasi Forum Diskusi"
      actions={
        activeTab !== 'discussions' && (
          <button type="button" onClick={handleOpenAdd} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            Tambah Konten
          </button>
        )
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tabs.map((tab) => (
            <StatCard
              key={tab.id}
              label={tab.label}
              value={allData[tab.id]?.length || 0}
              sub={activeTab === tab.id ? 'Sedang ditampilkan' : 'Klik tab di bawah untuk kelola'}
              icon={tab.icon}
              tone={tab.tone}
              className={activeTab === tab.id ? 'ring-2 ring-[#DCEBDD] border-[#246B45]/40' : ''}
            />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <FilterPills
            value={activeTab}
            onChange={(val) => {
              setActiveTab(val);
              setSearchQuery('');
            }}
            options={tabs.map((t) => ({
              value: t.id,
              label: t.label,
              icon: t.icon,
              count: allData[t.id]?.length || 0,
            }))}
          />

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul atau kategori..."
              className={`${INPUT_CLASS} pl-10`}
            />
          </div>
        </div>

        <section className={`${CARD_CLASS} overflow-hidden`}>
          <div className="px-6 py-4 border-b border-[#E7ECE7] flex items-center justify-between bg-[#F7F9F5]/60">
            <h3 className="text-base font-bold text-[#1D2922]">
              Daftar {tabs.find((t) => t.id === activeTab)?.label}
            </h3>
            <span className="text-xs font-medium text-[#78847B]">
              Menampilkan {currentData.length} entri
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F5] border-b border-[#E7ECE7] text-[11px] font-semibold uppercase tracking-wider text-[#78847B]">
                <tr>
                  <th className="px-6 py-3.5">ID</th>
                  <th className="px-6 py-3.5">Konten Utama</th>
                  <th className="px-6 py-3.5">Kategori & Info</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7ECE7]">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-14 text-center text-sm text-[#78847B]">
                      Memuat data konten...
                    </td>
                  </tr>
                ) : currentData.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-14 text-center">
                      <div className="flex flex-col items-center gap-2 text-[#78847B]">
                        <div className="w-11 h-11 rounded-2xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center">
                          <Inbox className="w-5 h-5" />
                        </div>
                        <p className="font-semibold text-[#1D2922] text-sm">Belum ada entri pada kategori ini.</p>
                        <p className="text-xs">Tambahkan konten baru atau ubah kata kunci pencarian.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  currentData.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F7F9F5]/70 transition-colors">
                      <td className="px-6 py-4 text-[#78847B] font-mono text-xs">
                        #{String(item.id).padStart(3, '0')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          {(activeTab === 'news' || activeTab === 'modules') && (
                            <div className="w-14 h-14 rounded-xl bg-[#F7F9F5] border border-[#E7ECE7] overflow-hidden shrink-0">
                              {item.image ? (
                                <img
                                  src={getThumbnailSrc(item)}
                                  alt="Thumbnail"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://placehold.co/400x400/f7f9f5/246b45?text=AgriLens';
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[11px] text-[#78847B]">
                                  N/A
                                </div>
                              )}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-[#1D2922] font-semibold leading-snug line-clamp-1">
                              {item.title || item.question || item.content || 'Untitled Content'}
                            </p>
                            <p className="text-[#78847B] text-xs mt-0.5 line-clamp-1 max-w-md">
                              {item.short_desc || item.long_desc?.substring(0, 100) || ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5">
                          <StatusBadge tone="slate" className="w-fit">
                            {item.category || item.game_type || 'General'}
                          </StatusBadge>
                          {activeTab === 'news' && item.post_date && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#78847B]">
                              <Calendar className="w-3 h-3" />
                              {new Date(item.post_date).toLocaleDateString('id-ID')}
                            </span>
                          )}
                          {activeTab === 'discussions' && item.answer && (
                            <StatusBadge tone="green" className="w-fit text-[10px]">
                              Terjawab
                            </StatusBadge>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            disabled={deletingId === item.id || isSubmitting}
                            className={`${BTN_SECONDARY} !px-3 !py-1.5 !text-xs`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            {activeTab === 'discussions' ? 'Balas' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            disabled={deletingId === item.id || isSubmitting}
                            className={`${BTN_DANGER_SOFT} !px-3 !py-1.5`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deletingId === item.id ? 'Menghapus...' : 'Hapus'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {showModal && (
        <DashboardModal
          title={`${modalMode === 'add' ? 'Tambah' : 'Kelola'} ${
            activeTab === 'modules' ? 'Modul Edukasi' : activeTab === 'news' ? 'Berita' : 'Diskusi Forum'
          }`}
          subtitle="Isi formulir dengan lengkap sebelum menyimpan perubahan"
          onClose={() => setShowModal(false)}
          maxWidth="max-w-2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'modules' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Judul Modul</label>
                  <input
                    type="text"
                    placeholder={
                      formData.category === 'Panduan Membuat Pupuk'
                        ? 'Contoh: Pupuk Kompos dari Sampah Dapur'
                        : 'Contoh: Panduan Menanam Padi'
                    }
                    value={formData.title || ''}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Kategori</label>
                  <select
                    value={formData.category || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value, image: '', short_desc: '', long_desc: '' })
                    }
                    required
                    className={`w-full ${SELECT_CLASS}`}
                  >
                    <option value="" disabled>
                      -- Pilih Kategori --
                    </option>
                    <option value="Panduan Menanam">Panduan Menanam</option>
                    <option value="Panduan Membuat Pupuk">Panduan Membuat Pupuk</option>
                  </select>
                </div>

                {formData.category === 'Panduan Menanam' && (
                  <>
                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Gambar Ilustrasi</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                        className={FILE_INPUT_CLASS}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Deskripsi Singkat</label>
                      <textarea
                        placeholder="Deskripsi singkat konten..."
                        value={formData.short_desc || ''}
                        onChange={(e) => setFormData({ ...formData, short_desc: e.target.value })}
                        className={`${INPUT_CLASS} h-20 resize-none`}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Deskripsi Lengkap</label>
                      <textarea
                        placeholder="Deskripsi lengkap konten..."
                        value={formData.long_desc || ''}
                        onChange={(e) => setFormData({ ...formData, long_desc: e.target.value })}
                        className={`${INPUT_CLASS} h-28 resize-none`}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Manfaat</label>
                      <textarea
                        placeholder="Manfaat tanaman ini..."
                        value={formData.benefits || ''}
                        onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                        className={`${INPUT_CLASS} h-20 resize-none`}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Langkah Penanaman</label>
                      <textarea
                        placeholder="Langkah-langkah penanaman..."
                        value={formData.planting_steps || ''}
                        onChange={(e) => setFormData({ ...formData, planting_steps: e.target.value })}
                        className={`${INPUT_CLASS} h-20 resize-none`}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Tips Perawatan</label>
                      <textarea
                        placeholder="Tips perawatan tanaman..."
                        value={formData.care_tips || ''}
                        onChange={(e) => setFormData({ ...formData, care_tips: e.target.value })}
                        className={`${INPUT_CLASS} h-20 resize-none`}
                      />
                    </div>
                  </>
                )}

                {formData.category === 'Panduan Membuat Pupuk' && (
                  <>
                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Tautan Video YouTube</label>
                      <div className="relative">
                        <PlayCircle className="w-4 h-4 text-rose-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="url"
                          placeholder="Contoh: https://www.youtube.com/watch?v=..."
                          value={typeof formData.image === 'string' ? formData.image : ''}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          required
                          className={`${INPUT_CLASS} pl-10`}
                        />
                      </div>
                      {previewVideoId && (
                        <div className="mt-2 rounded-xl overflow-hidden border border-[#E7ECE7]">
                          <img
                            src={`https://img.youtube.com/vi/${previewVideoId}/hqdefault.jpg`}
                            alt="YouTube Thumbnail"
                            className="w-full h-40 object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Deskripsi</label>
                      <textarea
                        placeholder="Deskripsi lengkap panduan pembuatan pupuk..."
                        value={formData.long_desc || ''}
                        onChange={(e) => setFormData({ ...formData, long_desc: e.target.value })}
                        required
                        className={`${INPUT_CLASS} h-28 resize-none`}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Bahan-bahan</label>
                      <textarea
                        placeholder="Contoh: 1kg sampah dapur, 2L air..."
                        value={formData.benefits || ''}
                        onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                        className={`${INPUT_CLASS} h-20 resize-none`}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Alat yang Dibutuhkan</label>
                      <textarea
                        placeholder="Contoh: ember, sekop, sarung tangan..."
                        value={formData.care_tips || ''}
                        onChange={(e) => setFormData({ ...formData, care_tips: e.target.value })}
                        className={`${INPUT_CLASS} h-20 resize-none`}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Langkah Pembuatan</label>
                      <textarea
                        placeholder="1. Siapkan bahan... 2. Campurkan..."
                        value={formData.planting_steps || ''}
                        onChange={(e) => setFormData({ ...formData, planting_steps: e.target.value })}
                        className={`${INPUT_CLASS} h-24 resize-none`}
                      />
                    </div>
                  </>
                )}

                {!formData.category && (
                  <div className="md:col-span-2 p-5 rounded-xl border border-dashed border-[#E7ECE7] bg-[#F7F9F5] text-center text-xs font-semibold text-[#78847B]">
                    Pilih kategori modul terlebih dahulu untuk menampilkan field tambahan.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'news' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>Judul Berita</label>
                  <input
                    type="text"
                    placeholder="Contoh: Harga Padi Naik Pesat"
                    value={formData.title || ''}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Kategori</label>
                  <select
                    value={formData.category || ''}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    className={`w-full ${SELECT_CLASS}`}
                  >
                    <option value="" disabled>
                      -- Pilih Kategori --
                    </option>
                    <option value="Teknologi">Teknologi</option>
                    <option value="Harga Pasar">Harga Pasar</option>
                    <option value="Cuaca & Iklim">Cuaca & Iklim</option>
                    <option value="Hama & Penyakit">Hama & Penyakit</option>
                    <option value="Kebijakan Pertanian">Kebijakan Pertanian</option>
                  </select>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Tanggal Publikasi</label>
                  <input
                    type="date"
                    value={formData.post_date || ''}
                    onChange={(e) => setFormData({ ...formData, post_date: e.target.value })}
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>Gambar Berita</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                    className={FILE_INPUT_CLASS}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>Isi Berita</label>
                  <textarea
                    placeholder="Isi berita selengkapnya..."
                    value={formData.long_desc || ''}
                    onChange={(e) => setFormData({ ...formData, long_desc: e.target.value })}
                    required
                    className={`${INPUT_CLASS} h-28 resize-none`}
                  />
                </div>
              </div>
            )}

            {activeTab === 'discussions' && (
              <div className="space-y-4">
                <div>
                  <label className={LABEL_CLASS}>Pertanyaan / Konten Diskusi</label>
                  <textarea
                    value={formData.content || ''}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    required
                    readOnly={modalMode === 'edit'}
                    className={`h-28 ${
                      modalMode === 'edit'
                        ? 'w-full bg-[#F7F9F5] border border-[#E7ECE7] rounded-xl px-3.5 py-2.5 text-sm text-[#78847B] cursor-not-allowed'
                        : INPUT_CLASS
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#246B45] block mb-1.5">
                    Jawaban Resmi Admin / Solusi
                  </label>
                  <textarea
                    placeholder="Tulis solusi atau jawaban terverifikasi di sini..."
                    value={formData.answer || ''}
                    onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                    className={`${INPUT_CLASS} h-28 border-[#C5DEC7]`}
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#E7ECE7] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={isSubmitting}
                className={BTN_SECONDARY}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting || deletingId !== null}
                className={BTN_PRIMARY}
              >
                {isSubmitting ? 'Menyimpan...' : modalMode === 'add' ? 'Simpan Konten' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </DashboardModal>
      )}
    </DashboardLayout>
  );
};

export default ContentManagement;
