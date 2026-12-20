import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, Trees, Package } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  BTN_DANGER_SOFT,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_CLASS,
  DashboardModal,
  EmptyState,
  FILE_INPUT_CLASS,
  INPUT_CLASS,
  LABEL_CLASS,
  SELECT_CLASS,
  StatusBadge,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, formatRupiah, resolveAssetUrl } from '../../services/api';
import { useApp } from '../../context/useApp';

const SellerProducts = () => {
  const { showToast } = useApp();
  const [products, setProducts] = useState([]);
  const [greenhousePlants, setGreenhousePlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'Bibit Sayuran',
    description: '',
    price: '',
    stock: '',
    unit: 'pot',
    greenhouse_plant_id: '',
    is_active: true,
    image: null,
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch('/api/seller/products'),
      apiFetch('/api/greenhouses?with_plants=1').catch(() => ({ greenhouses: [] })),
    ])
      .then(([pRes, gRes]) => {
        if (!active) return;
        setProducts(pRes.products || []);
        const plantList = [];
        for (const gh of gRes.greenhouses || []) {
          for (const item of gh.plants || []) {
            plantList.push({ id: item.id, label: `${gh.name} — ${item.name}` });
          }
        }
        setGreenhousePlants(plantList);
      })
      .catch((err) => {
        if (active) showToast(err.message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      category: 'Bibit Sayuran',
      description: '',
      price: '',
      stock: '',
      unit: 'pot',
      greenhouse_plant_id: '',
      is_active: true,
      image: null,
    });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name,
      category: item.category,
      description: item.description,
      price: String(item.price),
      stock: String(item.stock),
      unit: item.unit,
      greenhouse_plant_id: item.greenhouse_plant_id ? String(item.greenhouse_plant_id) : '',
      is_active: Boolean(item.is_active),
      image: null,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    if (editing) fd.append('_method', 'PUT');
    fd.append('name', form.name);
    fd.append('category', form.category);
    fd.append('description', form.description);
    fd.append('price', form.price);
    fd.append('stock', form.stock);
    fd.append('unit', form.unit);
    fd.append('is_active', form.is_active ? '1' : '0');
    if (form.greenhouse_plant_id) fd.append('greenhouse_plant_id', form.greenhouse_plant_id);
    if (form.image) fd.append('image', form.image);

    try {
      const res = await apiFetch(editing ? `/api/seller/products/${editing.id}` : '/api/seller/products', {
        method: 'POST',
        body: fd,
      });
      if (res.product) {
        setProducts((prev) =>
          editing
            ? prev.map((item) => (item.id === res.product.id ? res.product : item))
            : [res.product, ...prev]
        );
      }
      showToast(editing ? 'Produk diperbarui!' : 'Produk ditambahkan!', 'success');
      setShowModal(false);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiFetch(`/api/seller/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((item) => item.id !== id));
      showToast('Produk dihapus.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title="Produk Tanaman Toko"
      subtitle="Kelola foto, harga, stok, dan tautan ke tanaman greenhouse"
      actions={
        <button type="button" onClick={openAdd} className={BTN_PRIMARY}>
          <Plus className="w-4 h-4" />
          Tambah Produk
        </button>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-white border border-[#E7ECE7] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Toko Anda belum memiliki produk tanaman"
          description="Tambahkan bibit, sayuran segar, atau hasil panen greenhouse untuk dijual di Marketplace."
          action={
            <button type="button" onClick={openAdd} className={BTN_PRIMARY}>
              <Plus className="w-4 h-4" />
              Tambah Produk Pertama
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <div key={p.id} className={`${CARD_CLASS} overflow-hidden flex flex-col`}>
              <img
                src={resolveAssetUrl(p.image, 'https://placehold.co/600x400/f7f9f5/246b45?text=Tanaman')}
                alt={p.name}
                className="h-44 w-full object-cover border-b border-[#E7ECE7]"
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-[#246B45]">{p.category}</span>
                  <StatusBadge tone={p.is_active ? 'green' : 'rose'} className="text-[11px] py-0.5">
                    {p.is_active ? 'Aktif' : 'Nonaktif'}
                  </StatusBadge>
                </div>
                <h4 className="font-bold text-[#1D2922] text-base">{p.name}</h4>
                {p.greenhouse_plant && (
                  <p className="text-xs text-[#246B45] inline-flex items-center gap-1 mt-1 font-medium">
                    <Trees className="w-3.5 h-3.5" /> Terkait: {p.greenhouse_plant.name}
                  </p>
                )}
                <p className="text-xs text-[#78847B] mt-2 line-clamp-2 flex-1">{p.description}</p>
                <div className="mt-4 pt-3.5 border-t border-[#E7ECE7] flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#246B45] text-base">{formatRupiah(p.price)}</p>
                    <p className="text-xs text-[#78847B]">
                      Stok: {p.stock} {p.unit}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className={`${BTN_SECONDARY} !p-2`}
                      title="Edit Produk"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className={`${BTN_DANGER_SOFT} !p-2`}
                      title="Hapus Produk"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <DashboardModal
          title={editing ? 'Edit Produk Tanaman' : 'Tambah Produk Tanaman'}
          subtitle="Lengkapi informasi produk agar mudah ditemukan pembeli"
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Nama Tanaman</label>
              <input
                type="text"
                required
                placeholder="Contoh: Selada Romaine Hidroponik"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Kategori</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={`w-full ${SELECT_CLASS}`}
                >
                  <option value="Bibit Sayuran">Bibit Sayuran</option>
                  <option value="Sayuran Segar">Sayuran Segar</option>
                  <option value="Tanaman Hias">Tanaman Hias</option>
                  <option value="Buah & Herbal">Buah & Herbal</option>
                  <option value="Media & Pupuk">Media & Pupuk</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Tautan Tanaman Greenhouse</label>
                <select
                  value={form.greenhouse_plant_id}
                  onChange={(e) => setForm({ ...form, greenhouse_plant_id: e.target.value })}
                  className={`w-full ${SELECT_CLASS}`}
                >
                  <option value="">-- Opsional --</option>
                  {greenhousePlants.map((gp) => (
                    <option key={gp.id} value={gp.id}>
                      {gp.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={LABEL_CLASS}>Harga (Rp)</label>
                <input
                  type="number"
                  required
                  min="100"
                  placeholder="15000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Stok</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="20"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Unit</label>
                <input
                  type="text"
                  required
                  placeholder="pot / pack"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Foto Produk (Opsional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })}
                className={FILE_INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Deskripsi Produk</label>
              <textarea
                rows="3"
                required
                placeholder="Jelaskan kondisi tanaman, ukuran pot, dan cara perawatan singkat..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-[#1D2922] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="accent-[#246B45] w-4 h-4 rounded"
              />
              Tampilkan produk ini di katalog Marketplace (Aktif)
            </label>

            <div className="pt-2 flex justify-end gap-3 border-t border-[#E7ECE7]">
              <button type="button" onClick={() => setShowModal(false)} className={BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" className={BTN_PRIMARY}>
                Simpan Produk
              </button>
            </div>
          </form>
        </DashboardModal>
      )}
    </DashboardLayout>
  );
};

export default SellerProducts;
