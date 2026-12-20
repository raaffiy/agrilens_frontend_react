import { useState, useEffect, useMemo } from 'react';
import {
  Store,
  Search,
  ShoppingCart,
  MapPin,
  Trees,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Package,
  Phone,
  LayoutGrid,
} from 'lucide-react';
import {
  BTN_PRIMARY,
  CARD_CLASS,
  EmptyState,
  FilterPills,
  INPUT_CLASS,
  StatusBadge,
  SUBCARD_CLASS,
} from '../components/dashboard/DashboardUI';
import { apiFetch, formatRupiah, GATE_OPTIONS, getGateMeta, resolveAssetUrl } from '../services/api';
import { useApp } from '../context/useApp';

const Marketplace = () => {
  const { addToCart, user } = useApp();
  const [products, setProducts] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('products');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [expandedSellerId, setExpandedSellerId] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch('/api/marketplace/products'), apiFetch('/api/marketplace/sellers')])
      .then(([pRes, sRes]) => {
        if (!active) return;
        setProducts(pRes.products || []);
        setSellers(sRes.sellers || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ['Semua', ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      const matchCat = category === 'Semua' || item.category === category;
      const matchSearch =
        !q ||
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.seller?.store_name?.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, category, search]);

  const productsBySeller = useMemo(() => {
    const map = {};
    const q = search.trim().toLowerCase();

    for (const product of products) {
      const sId = product.seller_id || product.seller?.id;
      if (!sId) continue;

      const matchCat = category === 'Semua' || product.category === category;
      const matchProductSearch =
        !q ||
        product.name?.toLowerCase().includes(q) ||
        product.description?.toLowerCase().includes(q) ||
        product.category?.toLowerCase().includes(q);

      if (!matchCat) continue;

      if (!map[sId]) map[sId] = { allInCategory: [], searchMatched: [] };
      map[sId].allInCategory.push(product);
      if (matchProductSearch) {
        map[sId].searchMatched.push(product);
      }
    }
    return map;
  }, [products, category, search]);

  const filteredSellers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sellers.filter((s) => {
      const bucket = productsBySeller[s.id] || { allInCategory: [], searchMatched: [] };
      const storeMatchesSearch =
        !q ||
        s.store_name?.toLowerCase().includes(q) ||
        s.bio?.toLowerCase().includes(q) ||
        s.address?.toLowerCase().includes(q);

      if (category !== 'Semua' && bucket.allInCategory.length === 0) {
        return false;
      }

      if (!q) return true;
      return storeMatchesSearch || bucket.searchMatched.length > 0;
    });
  }, [sellers, productsBySeller, category, search]);

  const toggleSeller = (sellerId) => {
    setExpandedSellerId((prev) => (prev === sellerId ? null : sellerId));
  };

  const canBuy = !user || user.role === 'buyer';

  const renderProductCard = (product, showSellerName = false) => (
    <div
      key={product.id}
      className={`${CARD_CLASS} overflow-hidden flex flex-col hover:border-[#246B45]/40 hover:shadow-[0_14px_30px_-8px_rgba(36,107,69,0.14)] hover:-translate-y-0.5 transition-all duration-200`}
    >
      <div className="relative h-48 overflow-hidden bg-[#F7F9F5]">
        <img
          src={resolveAssetUrl(
            product.image,
            'https://placehold.co/600x400/f7f9f5/246b45?text=Tanaman'
          )}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/600x400/f7f9f5/246b45?text=Tanaman';
          }}
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-0.5 rounded-lg bg-white/85 backdrop-blur-md text-[#246B45] text-[11px] font-semibold border border-white/70 shadow-sm">
            {product.category}
          </span>
          {product.greenhouse_plant && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#246B45]/90 backdrop-blur-md text-white text-[11px] font-semibold shadow-[0_4px_12px_rgba(36,107,69,0.28)]">
              <Trees className="w-3 h-3" />
              Greenhouse
            </span>
          )}
        </div>
        <div className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-lg bg-white/85 backdrop-blur-md text-[11px] font-semibold text-[#1D2922] border border-white/70 shadow-sm">
          Stok: {product.stock} {product.unit}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        {showSellerName && product.seller?.store_name && (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#246B45] mb-1">
            <Store className="w-3.5 h-3.5" />
            {product.seller.store_name}
          </p>
        )}
        <h5 className="font-bold text-[#1D2922] text-base line-clamp-1">{product.name}</h5>
        <p className="text-xs text-[#78847B] mt-1 line-clamp-2 flex-1 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-4 pt-3 border-t border-[#E7ECE7] flex items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold text-[#246B45]">{formatRupiah(product.price)}</p>
            <p className="text-[11px] text-[#78847B]">per {product.unit} • COD Area Telkom Univ</p>
          </div>

          {canBuy && (
            <button
              type="button"
              disabled={product.stock < 1}
              onClick={() => addToCart(product, 1)}
              className={`${BTN_PRIMARY} !px-3.5 !py-2 !text-xs`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              {product.stock > 0 ? '+ Keranjang' : 'Habis'}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <main className="container mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Hero Banner */}
      <section className={`${CARD_CLASS} relative overflow-hidden p-7 sm:p-10 bg-gradient-to-br from-white via-white to-[#DCEBDD]/45`}>
        <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#DCEBDD]/70 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#E7ECE7] text-[11px] font-semibold text-[#246B45]">
              <MapPin className="w-3 h-3 shrink-0" />
              <span>Area Layanan: Kawasan Telkom University & Podomoro Park</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1D2922] leading-tight">
              Tanaman Sehat Langsung dari{' '}
              <span className="text-[#246B45]">Greenhouse</span>
            </h1>
            <p className="text-[#78847B] text-sm sm:text-base leading-relaxed">
              Jelajahi seluruh produk tanaman atau pilih toko greenhouse untuk melihat katalognya, tentukan titik temu{' '}
              <strong className="text-[#1D2922]">kawasan Telkom University</strong>, dan bayar secara{' '}
              <strong className="text-[#1D2922]">COD</strong> saat serah terima.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:max-w-lg shrink-0">
            {GATE_OPTIONS.map((gate) => (
              <div
                key={gate.code}
                className="px-3.5 py-2.5 rounded-xl bg-white/90 backdrop-blur-sm border border-[#E7ECE7] flex items-center gap-2.5 shadow-[0_4px_14px_-4px_rgba(29,41,34,0.06)] hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="w-7 h-7 rounded-lg bg-[#DCEBDD] text-[#246B45] shadow-[0_0_16px_rgba(36,107,69,0.22)] flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1D2922] leading-snug">{gate.label}</p>
                  <p className="text-[10px] text-[#78847B]">Titik Temu COD</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* View Mode Switcher + Search & Category Filter */}
      <section className={`${CARD_CLASS} p-4 space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E7ECE7]">
          <span className="text-xs font-semibold text-[#78847B] uppercase tracking-wider">
            Cara Melihat Produk
          </span>
          <FilterPills
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'products', label: 'Tampilan Produk', icon: LayoutGrid, count: filteredProducts.length },
              { value: 'stores', label: 'Berdasarkan Toko', icon: Store, count: filteredSellers.length },
            ]}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#78847B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                viewMode === 'products'
                  ? 'Cari nama tanaman, kategori, atau toko...'
                  : 'Cari nama toko atau tanaman yang dijual...'
              }
              className={`${INPUT_CLASS} pl-10`}
            />
          </div>

          <FilterPills
            value={category}
            onChange={setCategory}
            options={categories.map((cat) => ({ value: cat, label: cat }))}
          />
        </div>
      </section>

      {/* VIEW 1: ALL PRODUCTS */}
      {viewMode === 'products' ? (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1D2922]">Semua Produk Tanaman</h2>
              <p className="text-xs sm:text-sm text-[#78847B]">
                Menampilkan seluruh produk aktif dari toko greenhouse terverifikasi
              </p>
            </div>
            {!loading && <StatusBadge tone="green">{filteredProducts.length} Produk Tersedia</StatusBadge>}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-white border border-[#E7ECE7] animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={Package}
              title="Belum ada produk yang sesuai"
              description="Coba ubah kata kunci pencarian atau pilih kategori lain."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((product) => renderProductCard(product, true))}
            </div>
          )}
        </section>
      ) : (
        /* VIEW 2: BY SELLER STORE WITH DROPDOWN */
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1D2922]">Toko Seller Greenhouse</h2>
              <p className="text-xs sm:text-sm text-[#78847B]">
                Pilih salah satu toko untuk membuka daftar produk yang dimiliki toko tersebut
              </p>
            </div>
            {!loading && <StatusBadge tone="green">{filteredSellers.length} Toko Tersedia</StatusBadge>}
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 rounded-2xl bg-white border border-[#E7ECE7] animate-pulse" />
              ))}
            </div>
          ) : filteredSellers.length === 0 ? (
            <EmptyState
              icon={Store}
              title="Belum ada toko atau produk yang sesuai"
              description="Coba ubah kata kunci pencarian atau pilih kategori lain."
            />
          ) : (
            <div className="space-y-4">
              {filteredSellers.map((s) => {
                const isExpanded = expandedSellerId === s.id;
                const bucket = productsBySeller[s.id] || { allInCategory: [], searchMatched: [] };
                const q = search.trim().toLowerCase();
                const storeMatchesDirectly =
                  q &&
                  (s.store_name?.toLowerCase().includes(q) ||
                    s.bio?.toLowerCase().includes(q) ||
                    s.address?.toLowerCase().includes(q));
                const sellerProducts =
                  !q || storeMatchesDirectly ? bucket.allInCategory : bucket.searchMatched;

                return (
                  <div
                    key={s.id}
                    className={`${CARD_CLASS} overflow-hidden transition-all duration-300 ${
                      isExpanded
                        ? 'border-[#246B45]/45 shadow-[0_16px_36px_-10px_rgba(36,107,69,0.16)]'
                        : 'hover:border-[#246B45]/40 hover:shadow-[0_14px_30px_-8px_rgba(36,107,69,0.14)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSeller(s.id)}
                      aria-expanded={isExpanded}
                      className="w-full text-left p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-[#F7F9F5]/60 transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                        <div className="w-14 h-14 rounded-xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_18px_rgba(36,107,69,0.20)] flex items-center justify-center shrink-0 overflow-hidden border border-[#C5DEC7]">
                          {s.logo ? (
                            <img src={resolveAssetUrl(s.logo)} alt={s.store_name} className="w-full h-full object-cover" />
                          ) : (
                            <Store className="w-6 h-6" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base sm:text-lg font-bold text-[#1D2922]">
                              {s.store_name}
                            </h3>
                            <CheckCircle2 className="w-4 h-4 text-[#246B45] shrink-0" />
                            <StatusBadge tone="green" className="text-[11px] py-0.5">
                              {s.active_products_count ?? sellerProducts.length} produk aktif
                            </StatusBadge>
                          </div>

                          {s.bio && (
                            <p className="text-xs sm:text-sm text-[#78847B] line-clamp-1">{s.bio}</p>
                          )}

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#78847B] pt-0.5">
                            {s.address && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#246B45]" />
                                {s.address}
                              </span>
                            )}
                            {s.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="w-3 h-3 text-[#246B45]" />
                                {s.phone}
                              </span>
                            )}
                            <span className="text-[#246B45] font-semibold">
                              Lokasi COD:{' '}
                              {(s.supported_gates || GATE_OPTIONS.map((g) => g.code))
                                .map((g) => getGateMeta(g).label)
                                .join(', ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#DCEBDD]/70 text-[#246B45] border border-[#C5DEC7] text-xs font-semibold shrink-0 self-start sm:self-center">
                        <span>{isExpanded ? 'Tutup Daftar Produk' : 'Lihat Produk'}</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[#E7ECE7] bg-[#F7F9F5]/80 p-5 space-y-4 animate-fade-up">
                        <h4 className="text-sm font-bold text-[#1D2922] inline-flex items-center gap-2">
                          <Package className="w-4 h-4 text-[#246B45]" />
                          Daftar Produk {s.store_name} ({sellerProducts.length})
                        </h4>

                        {sellerProducts.length === 0 ? (
                          <div className={`${SUBCARD_CLASS} bg-white p-6 text-center text-xs text-[#78847B]`}>
                            Belum ada produk aktif pada kategori/pencarian ini untuk toko {s.store_name}.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {sellerProducts.map((product) => renderProductCard(product, false))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
};

export default Marketplace;
