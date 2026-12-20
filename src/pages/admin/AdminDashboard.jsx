import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  BookOpen,
  Newspaper,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  BTN_PRIMARY,
  BTN_SOFT,
  HorizontalBarChart,
  SectionCard,
  StatCard,
  StatusBadge,
} from '../../components/dashboard/DashboardUI';
import { apiFetch } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/admin/overview')
      .then((res) => {
        setStats(res.stats || {});
      })
      .catch(() => {
        setStats({});
      })
      .finally(() => setLoading(false));
  }, []);

  const userDistributionItems = [
    { label: 'Buyer (Pembeli)', value: stats?.users_buyer ?? 0 },
    { label: 'Seller Terverifikasi', value: stats?.seller_approved_count ?? 0 },
    { label: 'Pengajuan Seller Menunggu', value: stats?.seller_pending_count ?? 0 },
    { label: 'Pengajuan Seller Ditolak', value: stats?.seller_rejected_count ?? 0 },
    { label: 'Administrator', value: stats?.users_admin ?? 0 },
  ];

  const contentDistributionItems = [
    { label: 'Modul Edukasi', value: stats?.modules_total ?? 0 },
    { label: 'Berita Pertanian', value: stats?.news_total ?? 0 },
    { label: 'Topik Forum Diskusi', value: stats?.discussions_total ?? 0 },
  ];

  return (
    <DashboardLayout
      title="Overview & Aktivitas Platform"
      subtitle="Ringkasan pengelolaan pengguna, verifikasi pengajuan akun Seller, dan konten edukasi AgriLens"
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-[#E7ECE7] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              label="Total Pengguna"
              value={stats?.users_total ?? 0}
              sub={`${stats?.users_buyer ?? 0} Buyer • ${stats?.users_seller ?? 0} Seller`}
              icon={Users}
              tone="green"
            />
            <StatCard
              label="Verifikasi Seller"
              value={stats?.seller_pending_count ?? 0}
              sub={`${stats?.seller_approved_count ?? 0} Seller disetujui`}
              icon={Clock}
              tone="amber"
            />
            <StatCard
              label="Modul Edukasi"
              value={stats?.modules_total ?? 0}
              sub="Panduan menanam & pupuk"
              icon={BookOpen}
              tone="teal"
            />
            <StatCard
              label="Berita & Forum"
              value={(stats?.news_total ?? 0) + (stats?.discussions_total ?? 0)}
              sub={`${stats?.news_total ?? 0} Berita • ${stats?.discussions_total ?? 0} Diskusi`}
              icon={Newspaper}
              tone="sky"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <SectionCard
              className="lg:col-span-6"
              title="Pengelolaan & Verifikasi Pengguna"
              subtitle="Komposisi akun platform dan antrean verifikasi akun Seller"
              icon={ShieldCheck}
              action={
                <Link to="/admin/users" className={`${BTN_SOFT} !px-3.5 !py-2 !text-xs`}>
                  Kelola Pengguna
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              }
            >
              <div className="space-y-5">
                <HorizontalBarChart
                  items={userDistributionItems}
                  valueFormatter={(val) => `${val} akun`}
                />

                <div className="pt-4 border-t border-[#E7ECE7]">
                  {(stats?.seller_pending_count ?? 0) > 0 ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs">
                        <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                        <span className="text-amber-900 font-semibold">
                          Ada {stats.seller_pending_count} pengajuan akun Seller menunggu verifikasi Anda
                        </span>
                      </div>
                      <Link to="/admin/users" className={`${BTN_PRIMARY} !px-3.5 !py-2 !text-xs shrink-0`}>
                        Tinjau Pengajuan
                      </Link>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#DCEBDD]/50 border border-[#C5DEC7] flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-[#246B45]">
                        Semua pengajuan akun Seller telah diverifikasi
                      </span>
                      <StatusBadge tone="green">Terkendali</StatusBadge>
                    </div>
                  )}
                </div>
              </div>
            </SectionCard>

            <SectionCard
              className="lg:col-span-6"
              title="Konten Edukasi & Komunitas"
              subtitle="Publikasi modul, berita pertanian, dan moderasi diskusi forum"
              icon={MessageSquare}
              action={
                <Link to="/admin/konten" className={`${BTN_SOFT} !px-3.5 !py-2 !text-xs`}>
                  Kelola Konten
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              }
            >
              <div className="space-y-5">
                <HorizontalBarChart
                  items={contentDistributionItems}
                  valueFormatter={(val) => `${val} item`}
                />

                <div className="pt-4 border-t border-[#E7ECE7] flex flex-wrap gap-3">
                  <Link to="/admin/konten" className={BTN_PRIMARY}>
                    <BookOpen className="w-4 h-4" />
                    Buka Manajemen Konten
                  </Link>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
