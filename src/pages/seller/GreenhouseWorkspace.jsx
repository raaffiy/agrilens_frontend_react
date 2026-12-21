import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Trees,
  Plus,
  Sprout,
  Thermometer,
  Droplets,
  FlaskConical,
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  PackageCheck,
  Store,
  Camera,
  Cpu,
  Edit3,
  Trash2,
  History,
  Upload,
  Video,
  Maximize2,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  BTN_DANGER_SOFT,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_SOFT,
  CARD_CLASS,
  DashboardModal,
  EmptyState,
  FILE_INPUT_CLASS,
  FilterPills,
  ImageLightboxModal,
  INPUT_CLASS,
  LABEL_CLASS,
  SELECT_CLASS,
  StatusBadge,
  SUBCARD_CLASS,
} from '../../components/dashboard/DashboardUI';
import { apiFetch, resolveAssetUrl } from '../../services/api';
import { useApp } from '../../context/useApp';

const GreenhouseWorkspace = () => {
  const { showToast } = useApp();
  const [greenhouses, setGreenhouses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [activeTab, setActiveTab] = useState('plants');
  const [loading, setLoading] = useState(true);
  const [zoomedImageOpen, setZoomedImageOpen] = useState(false);

  // Modals
  const [showGhModal, setShowGhModal] = useState(false);
  const [editingGhId, setEditingGhId] = useState(null);
  const [ghImageFile, setGhImageFile] = useState(null);
  const [ghImagePreview, setGhImagePreview] = useState('');
  const [ghExistingImage, setGhExistingImage] = useState('');
  const [ghImageError, setGhImageError] = useState('');
  const [ghSaving, setGhSaving] = useState(false);
  const [ghForm, setGhForm] = useState({
    name: '',
    location: '',
    area_m2: '',
    description: '',
    target_temp_min: '20',
    target_temp_max: '32',
    target_humidity_min: '55',
    target_humidity_max: '85',
    target_ph_min: '5.5',
    target_ph_max: '7.0',
  });
  const [historyPlant, setHistoryPlant] = useState(null);

  const [showPlantModal, setShowPlantModal] = useState(false);
  const [plantForm, setPlantForm] = useState({
    name: '',
    variety: '',
    planted_at: new Date().toISOString().split('T')[0],
    estimated_harvest_at: '',
    quantity: '20',
    notes: '',
    photo: null,
  });

  const [growthModalPlant, setGrowthModalPlant] = useState(null);
  const [growthForm, setGrowthForm] = useState({
    height_cm: '',
    leaf_count: '',
    condition: 'sehat',
    notes: '',
    photo: null,
  });

  const [envForm, setEnvForm] = useState({
    temperature_c: '28',
    air_humidity_pct: '70',
    soil_moisture_pct: '60',
    soil_ph: '6.4',
    light_lux: '',
  });

  const [careSchedulePlant, setCareSchedulePlant] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({
    care_type: 'watering',
    title: '',
    frequency_days: '2',
    next_due_date: new Date().toISOString().split('T')[0],
    dosage_notes: '',
  });

  const [harvestModalPlant, setHarvestModalPlant] = useState(null);
  const [harvestForm, setHarvestForm] = useState({
    scheduled_date: new Date().toISOString().split('T')[0],
    quantity: '',
    unit: 'kg',
    quality_grade: 'A',
    status: 'completed',
    notes: '',
  });

  const [publishPlant, setPublishPlant] = useState(null);
  const [publishForm, setPublishForm] = useState({
    name: '',
    category: 'Sayuran Segar',
    description: '',
    price: '15000',
    stock: '20',
    unit: 'pack',
  });

  const fetchGreenhouses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/greenhouses');
      const list = res.greenhouses || [];
      setGreenhouses(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedId, showToast]);

  const fetchDetail = useCallback(async (id) => {
    if (!id) return;
    try {
      const res = await apiFetch(`/api/greenhouses/${id}`);
      setDetail(res.greenhouse);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    apiFetch('/api/greenhouses')
      .then((res) => {
        if (!active) return;
        const list = res.greenhouses || [];
        setGreenhouses(list);
        if (list.length > 0) {
          setSelectedId((prev) => prev || list[0].id);
        }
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

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    apiFetch(`/api/greenhouses/${selectedId}`)
      .then((res) => {
        if (active) setDetail(res.greenhouse);
      })
      .catch((err) => {
        if (active) showToast(err.message, 'error');
      });
    return () => {
      active = false;
    };
  }, [selectedId, showToast]);

  const resetGhImage = (existingPath = '') => {
    setGhImageFile(null);
    setGhExistingImage(existingPath);
    setGhImagePreview((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return existingPath ? resolveAssetUrl(existingPath) : '';
    });
    setGhImageError('');
  };

  const closeGhModal = () => {
    resetGhImage('');
    setShowGhModal(false);
  };

  const handleGhImageChange = (file) => {
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      const msg = 'Format gambar harus JPEG, JPG, PNG, atau WEBP.';
      setGhImageError(msg);
      showToast(msg, 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const msg = 'Ukuran gambar Unit Greenhouse maksimal 5 MB.';
      setGhImageError(msg);
      showToast(msg, 'error');
      return;
    }

    setGhImageFile(file);
    setGhImageError('');
    setGhImagePreview((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  const openCreateGreenhouse = () => {
    setEditingGhId(null);
    resetGhImage('');
    setGhForm({
      name: '',
      location: '',
      area_m2: '',
      description: '',
      target_temp_min: '20',
      target_temp_max: '32',
      target_humidity_min: '55',
      target_humidity_max: '85',
      target_ph_min: '5.5',
      target_ph_max: '7.0',
    });
    setShowGhModal(true);
  };

  const openEditGreenhouse = (gh) => {
    setEditingGhId(gh.id);
    resetGhImage(gh.image || '');
    setGhForm({
      name: gh.name || '',
      location: gh.location || '',
      area_m2: gh.area_m2 ? String(gh.area_m2) : '',
      description: gh.description || '',
      target_temp_min: String(gh.target_temp_min ?? 20),
      target_temp_max: String(gh.target_temp_max ?? 32),
      target_humidity_min: String(gh.target_humidity_min ?? 55),
      target_humidity_max: String(gh.target_humidity_max ?? 85),
      target_ph_min: String(gh.target_ph_min ?? 5.5),
      target_ph_max: String(gh.target_ph_max ?? 7.0),
    });
    setShowGhModal(true);
  };

  const handleSaveGreenhouse = async (e) => {
    e.preventDefault();
    if (!ghImageFile && !ghExistingImage) {
      const msg = 'Gambar Unit Greenhouse wajib diunggah sebelum menyimpan.';
      setGhImageError(msg);
      showToast(msg, 'error');
      return;
    }

    setGhSaving(true);
    try {
      const fd = new FormData();
      if (editingGhId) fd.append('_method', 'PUT');
      fd.append('name', ghForm.name.trim());
      fd.append('location', ghForm.location.trim());
      if (ghForm.area_m2 !== '' && ghForm.area_m2 !== null) {
        fd.append('area_m2', String(Number(ghForm.area_m2)));
      }
      if (ghForm.description) {
        fd.append('description', ghForm.description);
      }
      fd.append('target_temp_min', String(ghForm.target_temp_min || 20));
      fd.append('target_temp_max', String(ghForm.target_temp_max || 32));
      fd.append('target_humidity_min', String(ghForm.target_humidity_min || 55));
      fd.append('target_humidity_max', String(ghForm.target_humidity_max || 85));
      fd.append('target_ph_min', String(ghForm.target_ph_min || 5.5));
      fd.append('target_ph_max', String(ghForm.target_ph_max || 7.0));
      if (ghImageFile) {
        fd.append('image', ghImageFile);
      }

      const res = await apiFetch(editingGhId ? `/api/greenhouses/${editingGhId}` : '/api/greenhouses', {
        method: 'POST',
        body: fd,
      });
      showToast(editingGhId ? 'Greenhouse berhasil diperbarui!' : 'Greenhouse berhasil ditambahkan!', 'success');
      closeGhModal();
      await fetchGreenhouses();
      if (editingGhId) {
        await fetchDetail(editingGhId);
      } else if (res.greenhouse?.id) {
        setSelectedId(res.greenhouse.id);
      }
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan Unit Greenhouse.', 'error');
    } finally {
      setGhSaving(false);
    }
  };

  const handleDeleteGreenhouse = async (id) => {
    try {
      await apiFetch(`/api/greenhouses/${id}`, { method: 'DELETE' });
      showToast('Greenhouse berhasil dihapus.', 'info');
      setDetail(null);
      setSelectedId(null);
      await fetchGreenhouses();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeletePlant = async (plantId) => {
    try {
      await apiFetch(`/api/plants/${plantId}`, { method: 'DELETE' });
      setDetail((prev) =>
        prev ? { ...prev, plants: (prev.plants || []).filter((p) => p.id !== plantId) } : prev
      );
      showToast('Tanaman dihapus dari greenhouse.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCompleteHarvest = async (harvestId) => {
    try {
      const res = await apiFetch(`/api/harvests/${harvestId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      });
      if (res.harvest) {
        setDetail((prev) =>
          prev
            ? {
                ...prev,
                plants: (prev.plants || []).map((p) =>
                  p.id === res.harvest.plant_id
                    ? {
                        ...p,
                        status: 'harvested',
                        harvest_records: (p.harvest_records || []).map((h) =>
                          h.id === res.harvest.id ? res.harvest : h
                        ),
                      }
                    : p
                ),
              }
            : prev
        );
      }
      showToast('Panen ditandai selesai!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreatePlant = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    const fd = new FormData();
    Object.entries(plantForm).forEach(([k, v]) => {
      if (v !== null && v !== '') fd.append(k, v);
    });
    try {
      const res = await apiFetch(`/api/greenhouses/${selectedId}/plants`, { method: 'POST', body: fd });
      if (res.plant) {
        const createdPlant = {
          ...res.plant,
          growth_logs: [],
          care_schedules: [],
          care_logs: [],
          harvest_records: [],
        };
        setDetail((prev) =>
          prev ? { ...prev, plants: [createdPlant, ...(prev.plants || [])] } : prev
        );
      }
      showToast('Tanaman baru ditambahkan ke greenhouse!', 'success');
      setShowPlantModal(false);
      setPlantForm({
        name: '',
        variety: '',
        planted_at: new Date().toISOString().split('T')[0],
        estimated_harvest_at: '',
        quantity: '20',
        notes: '',
        photo: null,
      });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateGrowthLog = async (e) => {
    e.preventDefault();
    if (!growthModalPlant) return;
    const fd = new FormData();
    Object.entries(growthForm).forEach(([k, v]) => {
      if (v !== null && v !== '') fd.append(k, v);
    });
    try {
      const res = await apiFetch(`/api/plants/${growthModalPlant.id}/growth-logs`, {
        method: 'POST',
        body: fd,
      });
      setDetail((prev) => {
        if (!prev) return prev;
        const nextPlants = (prev.plants || []).map((p) =>
          p.id === growthModalPlant.id && res.growth_log
            ? { ...p, growth_logs: [res.growth_log, ...(p.growth_logs || [])] }
            : p
        );
        const nextRecs = res.recommendation
          ? [
              res.recommendation,
              ...(prev.recommendations || []).filter((r) => r.id !== res.recommendation.id),
            ]
          : prev.recommendations;
        return { ...prev, plants: nextPlants, recommendations: nextRecs };
      });
      showToast(
        res.recommendation
          ? 'Perkembangan dicatat & rekomendasi perawatan baru dibuat!'
          : 'Perkembangan tanaman berhasil dicatat!',
        'success'
      );
      setGrowthModalPlant(null);
      setGrowthForm({ height_cm: '', leaf_count: '', condition: 'sehat', notes: '', photo: null });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRecordEnvironment = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    try {
      const res = await apiFetch(`/api/greenhouses/${selectedId}/environment-logs`, {
        method: 'POST',
        body: JSON.stringify({
          temperature_c: Number(envForm.temperature_c),
          air_humidity_pct: Number(envForm.air_humidity_pct),
          soil_moisture_pct: Number(envForm.soil_moisture_pct),
          soil_ph: Number(envForm.soil_ph),
          light_lux: envForm.light_lux ? Number(envForm.light_lux) : null,
        }),
      });
      const newRecs = res.recommendations_generated || [];
      setDetail((prev) => {
        if (!prev) return prev;
        const nextEnv = res.environment_log
          ? [res.environment_log, ...(prev.environment_logs || [])].slice(0, 30)
          : prev.environment_logs;
        const newIds = new Set(newRecs.map((r) => r.id));
        const nextRecs = [
          ...newRecs,
          ...(prev.recommendations || []).filter((r) => !newIds.has(r.id)),
        ];
        return { ...prev, environment_logs: nextEnv, recommendations: nextRecs };
      });
      showToast(
        newRecs.length > 0
          ? `Data lingkungan dicatat. ${newRecs.length} rekomendasi perawatan baru terdeteksi!`
          : 'Data lingkungan dicatat (kondisi optimal).',
        newRecs.length > 0 ? 'info' : 'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    if (!careSchedulePlant) return;
    try {
      const res = await apiFetch(`/api/plants/${careSchedulePlant.id}/care-schedules`, {
        method: 'POST',
        body: JSON.stringify({
          ...scheduleForm,
          frequency_days: Number(scheduleForm.frequency_days),
        }),
      });
      if (res.schedule) {
        setDetail((prev) =>
          prev
            ? {
                ...prev,
                plants: (prev.plants || []).map((p) =>
                  p.id === careSchedulePlant.id
                    ? { ...p, care_schedules: [...(p.care_schedules || []), res.schedule] }
                    : p
                ),
              }
            : prev
        );
      }
      showToast('Jadwal perawatan ditambahkan!', 'success');
      setCareSchedulePlant(null);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCompleteCare = async (plantId, schedule) => {
    try {
      const res = await apiFetch(`/api/plants/${plantId}/care-logs`, {
        method: 'POST',
        body: JSON.stringify({
          care_schedule_id: schedule.id,
          care_type: schedule.care_type,
          notes: `Selesai menjalankan jadwal: ${schedule.title}`,
        }),
      });
      const nextDue = new Date();
      nextDue.setDate(nextDue.getDate() + (schedule.frequency_days || 1));
      const nextDueStr = nextDue.toISOString().split('T')[0];

      setDetail((prev) =>
        prev
          ? {
              ...prev,
              plants: (prev.plants || []).map((p) =>
                p.id === plantId
                  ? {
                      ...p,
                      care_schedules: (p.care_schedules || []).map((s) =>
                        s.id === schedule.id ? { ...s, next_due_date: nextDueStr } : s
                      ),
                      care_logs: res.care_log
                        ? [res.care_log, ...(p.care_logs || [])]
                        : p.care_logs,
                    }
                  : p
              ),
            }
          : prev
      );
      showToast('Perawatan dicatat & jadwal berikutnya diperbarui!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleResolveRec = async (recId) => {
    try {
      const res = await apiFetch(`/api/recommendations/${recId}/resolve`, { method: 'PATCH' });
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              recommendations: (prev.recommendations || []).map((r) =>
                r.id === recId ? { ...r, ...(res.recommendation || { is_resolved: true }) } : r
              ),
            }
          : prev
      );
      showToast('Rekomendasi ditandai sudah ditangani.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRecordHarvest = async (e) => {
    e.preventDefault();
    if (!harvestModalPlant) return;
    try {
      const res = await apiFetch(`/api/plants/${harvestModalPlant.id}/harvests`, {
        method: 'POST',
        body: JSON.stringify({
          ...harvestForm,
          quantity: Number(harvestForm.quantity),
        }),
      });
      if (res.harvest) {
        setDetail((prev) =>
          prev
            ? {
                ...prev,
                plants: (prev.plants || []).map((p) =>
                  p.id === harvestModalPlant.id
                    ? {
                        ...p,
                        status: res.harvest.status === 'completed' ? 'harvested' : p.status,
                        harvest_records: [res.harvest, ...(p.harvest_records || [])],
                      }
                    : p
                ),
              }
            : prev
        );
      }
      showToast('Catatan panen berhasil disimpan!', 'success');
      setHarvestModalPlant(null);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePublishToMarketplace = async (e) => {
    e.preventDefault();
    if (!publishPlant) return;
    try {
      await apiFetch('/api/seller/products', {
        method: 'POST',
        body: JSON.stringify({
          ...publishForm,
          price: Number(publishForm.price),
          stock: Number(publishForm.stock),
          greenhouse_plant_id: publishPlant.id,
          image: publishPlant.photo || null,
        }),
      });
      showToast('Produk berhasil dipublikasikan ke Marketplace!', 'success');
      setPublishPlant(null);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title="Greenhouse Management System"
      subtitle="Monitoring perkembangan, kondisi lingkungan (manual & siap-IoT), perawatan, rekomendasi, hingga panen"
      actions={
        <button type="button" onClick={openCreateGreenhouse} className={BTN_PRIMARY}>
          <Plus className="w-4 h-4" />
          Tambah Greenhouse
        </button>
      }
    >
      {loading ? (
        <div className={`${CARD_CLASS} p-10 text-center text-sm text-[#78847B]`}>Memuat data greenhouse...</div>
      ) : greenhouses.length === 0 ? (
        <EmptyState
          icon={Trees}
          title="Belum Ada Greenhouse"
          description="Buat unit greenhouse pertama Anda untuk mulai memantau pertumbuhan tanaman dan lingkungan."
          action={
            <button type="button" onClick={openCreateGreenhouse} className={BTN_PRIMARY}>
              <Plus className="w-4 h-4" />
              Buat Greenhouse
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Greenhouse Selector Pills */}
          <FilterPills
            value={selectedId}
            onChange={setSelectedId}
            options={greenhouses.map((gh) => ({
              value: gh.id,
              label: gh.name,
              icon: Trees,
            }))}
          />

          {detail && (
            <>
              {/* Greenhouse Visual Showcase (Below FilterPills, Above Detail) */}
              {detail.image ? (
                <button
                  type="button"
                  onClick={() => setZoomedImageOpen(true)}
                  className="group relative w-full h-52 sm:h-64 lg:h-72 rounded-2xl overflow-hidden border border-[#E7ECE7] bg-[#F7F9F5] shadow-[0_10px_28px_-8px_rgba(29,41,34,0.10)] hover:shadow-[0_16px_38px_-10px_rgba(36,107,69,0.18)] transition-all duration-300 text-left cursor-zoom-in block"
                >
                  <img
                    src={resolveAssetUrl(detail.image)}
                    alt={detail.name}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D2922]/65 via-transparent to-black/10" />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-pill text-[11px] font-semibold text-[#246B45]">
                    <Video className="w-3.5 h-3.5" />
                    Preview Kondisi • Siap Live Stream
                  </span>
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-pill text-[11px] font-semibold text-[#1D2922] group-hover:bg-white transition-colors">
                    <Maximize2 className="w-3.5 h-3.5 text-[#246B45]" />
                    Perbesar
                  </span>
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <p className="text-sm sm:text-base font-bold leading-snug truncate">{detail.name}</p>
                    <p className="text-xs text-white/85 truncate">{detail.location}</p>
                  </div>
                </button>
              ) : (
                <div className="w-full rounded-2xl border-2 border-dashed border-[#C5DEC7] bg-white/85 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-center sm:text-left">
                    <div className="w-11 h-11 rounded-xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center shrink-0">
                      <Video className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#1D2922]">Unit ini belum memiliki gambar preview</p>
                      <p className="text-xs text-[#78847B]">Unggah gambar kondisi greenhouse untuk persiapan fitur live streaming.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditGreenhouse(detail)}
                    className={`${BTN_SOFT} shrink-0`}
                  >
                    <Upload className="w-4 h-4" />
                    Unggah Gambar
                  </button>
                </div>
              )}

              {/* Greenhouse Info Banner (Clean Detail Only) */}
              <div className={`${CARD_CLASS} p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-[#1D2922]">{detail.name}</h3>
                    <button
                      type="button"
                      onClick={() => openEditGreenhouse(detail)}
                      className="p-1.5 rounded-lg bg-[#F7F9F5] hover:bg-[#DCEBDD] border border-[#E7ECE7] text-[#78847B] hover:text-[#246B45] transition cursor-pointer"
                      title="Edit Greenhouse"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGreenhouse(detail.id)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 transition cursor-pointer"
                      title="Hapus Greenhouse"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#78847B] mt-0.5">
                    {detail.location} {detail.area_m2 ? `• ${detail.area_m2} m²` : ''}
                  </p>
                  <div className="mt-2.5 inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F7F9F5] border border-[#E7ECE7] text-xs text-[#246B45] font-medium">
                    <span>Target Optimal:</span>
                    <span>Suhu {detail.target_temp_min}–{detail.target_temp_max}°C</span>
                    <span>•</span>
                    <span>Kelembapan {detail.target_humidity_min}–{detail.target_humidity_max}%</span>
                    <span>•</span>
                    <span>pH {detail.target_ph_min}–{detail.target_ph_max}</span>
                  </div>
                </div>

                <FilterPills
                  className="lg:ml-auto lg:justify-end lg:max-w-xl"
                  value={activeTab}
                  onChange={setActiveTab}
                  options={[
                    { value: 'plants', label: 'Tanaman & Perkembangan' },
                    { value: 'environment', label: 'Lingkungan (Siap IoT)' },
                    { value: 'care', label: 'Perawatan & Rekomendasi' },
                    { value: 'harvest', label: 'Panen & Marketplace' },
                  ]}
                />
              </div>

              {/* TAB 1: PLANTS & GROWTH */}
              {activeTab === 'plants' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <h4 className="font-bold text-[#1D2922] text-base">
                      Daftar Batch Tanaman ({detail.plants?.length || 0})
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowPlantModal(true)}
                      className={BTN_PRIMARY}
                    >
                      <Plus className="w-4 h-4" />
                      Tambah Tanaman
                    </button>
                  </div>

                  {detail.plants?.length === 0 ? (
                    <EmptyState
                      icon={Sprout}
                      title="Belum ada tanaman di greenhouse ini"
                      description="Tambahkan batch tanaman baru untuk mulai mencatat tinggi, daun, dan perawatan."
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {detail.plants.map((plant) => {
                        const latestGrowth = plant.growth_logs?.[0];
                        return (
                          <div key={plant.id} className={`${CARD_CLASS} p-5 space-y-4`}>
                            <div className="flex gap-4">
                              <img
                                src={resolveAssetUrl(plant.photo, 'https://placehold.co/200x200/f7f9f5/246b45?text=Plant')}
                                alt={plant.name}
                                className="w-20 h-20 rounded-xl object-cover border border-[#E7ECE7] shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <h5 className="font-bold text-[#1D2922] text-base truncate">{plant.name}</h5>
                                  <StatusBadge tone="green" className="uppercase text-[11px] shrink-0">
                                    {plant.status.replace('_', ' ')}
                                  </StatusBadge>
                                </div>
                                <p className="text-xs text-[#78847B] mt-0.5">
                                  Varietas: {plant.variety || '-'} • Jumlah: {plant.quantity}
                                </p>
                                <p className="text-xs text-[#78847B] mt-0.5">
                                  Tanam: {plant.planted_at}{' '}
                                  {plant.estimated_harvest_at ? `• Est. Panen: ${plant.estimated_harvest_at}` : ''}
                                </p>
                              </div>
                            </div>

                            {latestGrowth ? (
                              <div className={`${SUBCARD_CLASS} p-3.5 text-xs space-y-1.5`}>
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-[#1D2922]">Perkembangan Terbaru</span>
                                  <StatusBadge
                                    tone={
                                      latestGrowth.condition === 'sehat'
                                        ? 'green'
                                        : latestGrowth.condition === 'sakit'
                                          ? 'rose'
                                          : 'amber'
                                    }
                                    className="text-[11px] py-0.5"
                                  >
                                    {latestGrowth.condition}
                                  </StatusBadge>
                                </div>
                                <p className="text-[#78847B]">
                                  Tinggi: <strong className="text-[#1D2922]">{latestGrowth.height_cm ?? '-'} cm</strong> •
                                  Daun: <strong className="text-[#1D2922]">{latestGrowth.leaf_count ?? '-'} helai</strong>
                                </p>
                                {latestGrowth.notes && <p className="text-[#78847B] italic">{latestGrowth.notes}</p>}
                              </div>
                            ) : (
                              <p className="text-xs text-[#78847B] italic bg-[#F7F9F5] border border-[#E7ECE7] rounded-xl px-3.5 py-2.5">
                                Belum ada catatan perkembangan.
                              </p>
                            )}

                            <div className="flex flex-wrap gap-2 pt-3 border-t border-[#E7ECE7]">
                              <button
                                type="button"
                                onClick={() => setGrowthModalPlant(plant)}
                                className={`flex-1 ${BTN_SOFT} !px-3 !py-2 !text-xs`}
                              >
                                <Sprout className="w-3.5 h-3.5" />
                                Catat Perkembangan
                              </button>
                              <button
                                type="button"
                                onClick={() => setHistoryPlant(plant)}
                                className={`${BTN_SECONDARY} !px-3 !py-2 !text-xs`}
                                title="Riwayat Perkembangan"
                              >
                                <History className="w-3.5 h-3.5 text-sky-600" />
                                Riwayat ({plant.growth_logs?.length || 0})
                              </button>
                              <Link to="/lens-ai" className={`${BTN_SECONDARY} !px-3 !py-2 !text-xs`}>
                                <Camera className="w-3.5 h-3.5 text-[#246B45]" />
                                Scan AI
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDeletePlant(plant.id)}
                                className={`${BTN_DANGER_SOFT} !p-2`}
                                title="Hapus Tanaman"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ENVIRONMENT MONITORING (MANUAL + IOT READY) */}
              {activeTab === 'environment' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleRecordEnvironment}
                    className={`lg:col-span-5 ${CARD_CLASS} p-6 space-y-4 h-fit`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E7ECE7]">
                      <h4 className="font-bold text-[#1D2922]">Input Kondisi Lingkungan</h4>
                      <StatusBadge tone="sky" className="text-[11px]">
                        <Cpu className="w-3 h-3" />
                        Manual • Siap IoT
                      </StatusBadge>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={LABEL_CLASS}>Suhu (°C)</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={envForm.temperature_c}
                          onChange={(e) => setEnvForm({ ...envForm, temperature_c: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Kelembapan Udara (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={envForm.air_humidity_pct}
                          onChange={(e) => setEnvForm({ ...envForm, air_humidity_pct: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Kelembapan Tanah (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={envForm.soil_moisture_pct}
                          onChange={(e) => setEnvForm({ ...envForm, soil_moisture_pct: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>pH Tanah</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={envForm.soil_ph}
                          onChange={(e) => setEnvForm({ ...envForm, soil_ph: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Intensitas Cahaya (Lux - Opsional)</label>
                      <input
                        type="number"
                        placeholder="Mis. 18000"
                        value={envForm.light_lux}
                        onChange={(e) => setEnvForm({ ...envForm, light_lux: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>

                    <button type="submit" className={`w-full ${BTN_PRIMARY}`}>
                      Simpan Pembacaan Lingkungan
                    </button>
                  </form>

                  <div className={`lg:col-span-7 ${CARD_CLASS} p-6 space-y-4`}>
                    <div className="flex items-center justify-between pb-3 border-b border-[#E7ECE7]">
                      <h4 className="font-bold text-[#1D2922]">Riwayat Kondisi Lingkungan</h4>
                      <span className="text-xs text-[#78847B] font-medium">
                        {detail.environment_logs?.length || 0} log terakhir
                      </span>
                    </div>

                    {detail.environment_logs?.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                          <span className="text-[11px] font-semibold text-amber-800 block">Suhu Terkini</span>
                          <span className="text-lg font-bold text-amber-900">
                            {detail.environment_logs[0].temperature_c}°C
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                          <span className="text-[11px] font-semibold text-sky-800 block">Kelembapan Udara</span>
                          <span className="text-lg font-bold text-sky-900">
                            {detail.environment_logs[0].air_humidity_pct}%
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#DCEBDD]/70 border border-[#C5DEC7]">
                          <span className="text-[11px] font-semibold text-[#246B45] block">Kelembapan Tanah</span>
                          <span className="text-lg font-bold text-[#1D2922]">
                            {detail.environment_logs[0].soil_moisture_pct}%
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                          <span className="text-[11px] font-semibold text-indigo-800 block">pH Tanah</span>
                          <span className="text-lg font-bold text-indigo-900">
                            {detail.environment_logs[0].soil_ph}
                          </span>
                        </div>
                      </div>
                    )}

                    {detail.environment_logs?.length === 0 ? (
                      <p className="text-sm text-[#78847B] py-8 text-center">Belum ada catatan lingkungan.</p>
                    ) : (
                      <div className="space-y-2.5 max-h-[390px] overflow-y-auto pr-1">
                        {detail.environment_logs.map((log) => (
                          <div
                            key={log.id}
                            className={`${SUBCARD_CLASS} p-3.5 flex flex-wrap items-center justify-between gap-3`}
                          >
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                                <Thermometer className="w-3.5 h-3.5" /> {log.temperature_c}°C
                              </span>
                              <span className="inline-flex items-center gap-1 text-sky-700 font-semibold">
                                <Droplets className="w-3.5 h-3.5" /> Udara {log.air_humidity_pct}%
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#246B45] font-semibold">
                                <Droplets className="w-3.5 h-3.5" /> Tanah {log.soil_moisture_pct}%
                              </span>
                              <span className="inline-flex items-center gap-1 text-indigo-700 font-semibold">
                                <FlaskConical className="w-3.5 h-3.5" /> pH {log.soil_ph}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px]">
                              <StatusBadge tone="slate" className="py-0.5 text-[10px] uppercase">
                                {log.source === 'iot_sensor' ? `IoT: ${log.device_code}` : 'Manual'}
                              </StatusBadge>
                              <span className="text-[#78847B]">
                                {new Date(log.recorded_at).toLocaleString('id-ID')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: CARE SCHEDULES & RECOMMENDATIONS */}
              {activeTab === 'care' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className={`lg:col-span-6 ${CARD_CLASS} p-6 space-y-4`}>
                    <h4 className="font-bold text-[#1D2922] flex items-center gap-2 pb-3 border-b border-[#E7ECE7]">
                      <CalendarClock className="w-5 h-5 text-[#246B45]" />
                      Jadwal Perawatan Tanaman
                    </h4>
                    {(detail.plants || []).length === 0 ? (
                      <p className="text-sm text-[#78847B] py-6 text-center">Tambahkan tanaman terlebih dahulu.</p>
                    ) : (
                      (detail.plants || []).map((plant) => (
                        <div key={plant.id} className={`${SUBCARD_CLASS} p-4 space-y-3`}>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#1D2922] text-sm">{plant.name}</span>
                            <button
                              type="button"
                              onClick={() => setCareSchedulePlant(plant)}
                              className="text-xs font-semibold text-[#246B45] hover:underline cursor-pointer"
                            >
                              + Tambah Jadwal
                            </button>
                          </div>

                          {plant.care_schedules?.length === 0 ? (
                            <p className="text-xs text-[#78847B]">Belum ada jadwal perawatan.</p>
                          ) : (
                            <div className="space-y-2">
                              {plant.care_schedules.map((sch) => (
                                <div
                                  key={sch.id}
                                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white border border-[#E7ECE7] text-xs"
                                >
                                  <div>
                                    <p className="font-semibold text-[#1D2922]">{sch.title}</p>
                                    <p className="text-[#78847B] mt-0.5">
                                      Setiap {sch.frequency_days} hari • Berikutnya:{' '}
                                      <strong className="text-amber-700">{sch.next_due_date}</strong>
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleCompleteCare(plant.id, sch)}
                                    className={`${BTN_PRIMARY} !px-3 !py-1.5 !text-xs shrink-0`}
                                  >
                                    ✓ Selesai
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {plant.care_logs?.length > 0 && (
                            <div className="pt-2 border-t border-[#E7ECE7] space-y-1">
                              <p className="text-[10px] font-semibold uppercase text-[#78847B]">
                                Riwayat Perawatan Terakhir
                              </p>
                              {plant.care_logs.slice(0, 3).map((cl) => (
                                <p key={cl.id} className="text-[11px] text-[#78847B]">
                                  • {new Date(cl.performed_at).toLocaleDateString('id-ID')} — {cl.notes || cl.care_type}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className={`lg:col-span-6 ${CARD_CLASS} p-6 space-y-4`}>
                    <h4 className="font-bold text-[#1D2922] flex items-center gap-2 pb-3 border-b border-[#E7ECE7]">
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                      Rekomendasi Perawatan Otomatis
                    </h4>
                    {detail.recommendations?.length === 0 ? (
                      <p className="text-sm text-[#78847B] py-6 text-center">
                        Semua kondisi greenhouse optimal, belum ada peringatan.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {detail.recommendations.map((rec) => (
                          <div
                            key={rec.id}
                            className={`p-4 rounded-xl border space-y-2 ${
                              rec.is_resolved
                                ? 'bg-[#F7F9F5] border-[#E7ECE7] opacity-70'
                                : rec.severity === 'critical'
                                  ? 'bg-rose-50 border-rose-200'
                                  : 'bg-amber-50 border-amber-200'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <StatusBadge
                                  tone={rec.is_resolved ? 'slate' : rec.severity === 'critical' ? 'rose' : 'amber'}
                                  className="text-[10px] py-0.5 uppercase"
                                >
                                  {rec.source === 'ai_camera' ? 'AI Camera' : 'Sistem Monitoring'}
                                </StatusBadge>
                                <span className="font-bold text-sm text-[#1D2922]">{rec.title}</span>
                              </div>
                              {!rec.is_resolved ? (
                                <button
                                  type="button"
                                  onClick={() => handleResolveRec(rec.id)}
                                  className={`${BTN_PRIMARY} !px-2.5 !py-1 !text-[11px] shrink-0`}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Tangani
                                </button>
                              ) : (
                                <StatusBadge tone="green" className="text-[11px] py-0.5">
                                  Selesai
                                </StatusBadge>
                              )}
                            </div>
                            <p className="text-xs text-[#78847B] leading-relaxed">{rec.recommendation_text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: HARVEST & PUBLISH TO MARKETPLACE */}
              {activeTab === 'harvest' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {(detail.plants || []).map((plant) => (
                    <div key={plant.id} className={`${CARD_CLASS} p-5 space-y-4`}>
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E7ECE7]">
                        <div>
                          <h4 className="font-bold text-[#1D2922] text-base">{plant.name}</h4>
                          <p className="text-xs text-[#78847B]">Status: {plant.status}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setHarvestModalPlant(plant)}
                            className={`${BTN_SOFT} !px-3 !py-2 !text-xs`}
                          >
                            <PackageCheck className="w-3.5 h-3.5" />
                            Catat Panen
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPublishPlant(plant);
                              setPublishForm({
                                name: plant.name,
                                category: 'Sayuran Segar',
                                description: `Hasil budidaya greenhouse ${detail.name}. ${plant.notes || ''}`.trim(),
                                price: '15000',
                                stock: String(plant.quantity || 10),
                                unit: 'pack',
                              });
                            }}
                            className={`${BTN_PRIMARY} !px-3 !py-2 !text-xs`}
                          >
                            <Store className="w-3.5 h-3.5" />
                            Jual ke Toko
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-[#78847B] uppercase tracking-wide">Riwayat Panen</p>
                        {plant.harvest_records?.length === 0 ? (
                          <p className="text-xs text-[#78847B] italic">Belum ada data panen.</p>
                        ) : (
                          plant.harvest_records.map((h) => (
                            <div
                              key={h.id}
                              className={`${SUBCARD_CLASS} p-3 flex flex-wrap items-center justify-between gap-2 text-xs`}
                            >
                              <span className="text-[#78847B]">
                                {h.harvested_at || h.scheduled_date} •{' '}
                                <strong className="text-[#1D2922]">
                                  {h.quantity} {h.unit}
                                </strong>
                              </span>
                              <div className="flex items-center gap-2">
                                <StatusBadge tone={h.status === 'completed' ? 'green' : 'amber'} className="text-[11px] py-0.5">
                                  Grade {h.quality_grade} ({h.status})
                                </StatusBadge>
                                {h.status === 'scheduled' && (
                                  <button
                                    type="button"
                                    onClick={() => handleCompleteHarvest(h.id)}
                                    className={`${BTN_PRIMARY} !px-2.5 !py-1 !text-[11px]`}
                                  >
                                    Selesaikan
                                  </button>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {zoomedImageOpen && detail?.image && (
        <ImageLightboxModal
          src={resolveAssetUrl(detail.image)}
          title={detail.name}
          subtitle={`${detail.location}${detail.area_m2 ? ` • ${detail.area_m2} m²` : ''}`}
          badge="Preview Kondisi • Siap Live Stream"
          onClose={() => setZoomedImageOpen(false)}
        />
      )}

      {/* MODAL: CREATE / EDIT GREENHOUSE */}
      {showGhModal && (
        <DashboardModal
          title={editingGhId ? 'Edit Unit Greenhouse' : 'Tambah Unit Greenhouse'}
          subtitle="Lengkapi Informasi Unit Greenhouse Anda"
          onClose={closeGhModal}
        >
          <form onSubmit={handleSaveGreenhouse} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>
                Upload Gambar Greenhouse <span className="text-rose-600">*</span>
              </label>
              <p className="text-[11px] text-[#78847B] mb-2">
                Upload Gambar Greenhouse Anda (JPG, PNG, WEBP • Maks. 5 MB).
              </p>

              {ghImagePreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#C5DEC7] bg-[#F7F9F5] mb-2.5">
                  <img
                    src={ghImagePreview}
                    alt="Preview Unit Greenhouse"
                    className="w-full h-44 object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg liquid-glass-pill text-[11px] font-semibold text-[#246B45] inline-flex items-center gap-1">
                    <Video className="w-3.5 h-3.5" />
                    {ghImageFile ? 'Gambar Baru Siap Disimpan' : 'Gambar Unit Saat Ini'}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-[#C5DEC7] bg-[#F7F9F5] py-6 px-4 text-center mb-2.5">
                  <Upload className="w-6 h-6 text-[#246B45] mx-auto mb-1.5" />
                  <p className="text-xs font-semibold text-[#1D2922]">
                    Belum ada gambar Unit Greenhouse dipilih
                  </p>
                  <p className="text-[11px] text-[#78847B] mt-0.5">
                    Pilih file gambar di bawah sebelum menyimpan
                  </p>
                </div>
              )}

              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={(e) => handleGhImageChange(e.target.files?.[0] || null)}
                className={FILE_INPUT_CLASS}
              />
              {ghImageError && (
                <p className="text-xs font-semibold text-rose-600 mt-1.5">{ghImageError}</p>
              )}
            </div>

            <div>
              <label className={LABEL_CLASS}>Nama Greenhouse</label>
              <input
                type="text"
                required
                placeholder="Mis. Greenhouse Blok A"
                value={ghForm.name}
                onChange={(e) => setGhForm({ ...ghForm, name: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Lokasi</label>
              <input
                type="text"
                required
                placeholder="Lokasi unit greenhouse"
                value={ghForm.location}
                onChange={(e) => setGhForm({ ...ghForm, location: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Luas (m²)</label>
              <input
                type="number"
                step="0.1"
                placeholder="Mis. 120"
                value={ghForm.area_m2}
                onChange={(e) => setGhForm({ ...ghForm, area_m2: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Suhu Min (°C)</label>
                <input
                  type="number"
                  value={ghForm.target_temp_min}
                  onChange={(e) => setGhForm({ ...ghForm, target_temp_min: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Suhu Max (°C)</label>
                <input
                  type="number"
                  value={ghForm.target_temp_max}
                  onChange={(e) => setGhForm({ ...ghForm, target_temp_max: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>pH Min</label>
                <input
                  type="number"
                  step="0.1"
                  value={ghForm.target_ph_min}
                  onChange={(e) => setGhForm({ ...ghForm, target_ph_min: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>pH Max</label>
                <input
                  type="number"
                  step="0.1"
                  value={ghForm.target_ph_max}
                  onChange={(e) => setGhForm({ ...ghForm, target_ph_max: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="pt-2 flex justify-end gap-3 border-t border-[#E7ECE7]">
              <button type="button" onClick={closeGhModal} className={BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" disabled={ghSaving} className={BTN_PRIMARY}>
                {ghSaving ? 'Menyimpan...' : 'Simpan Greenhouse'}
              </button>
            </div>
          </form>
        </DashboardModal>
      )}

      {/* MODAL: CREATE PLANT */}
      {showPlantModal && (
        <DashboardModal
          title="Tambah Tanaman Greenhouse"
          subtitle="Catat batch tanaman baru untuk mulai pemantauan"
          onClose={() => setShowPlantModal(false)}
        >
          <form onSubmit={handleCreatePlant} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Nama Tanaman</label>
              <input
                type="text"
                required
                placeholder="Mis. Tomat Cherry"
                value={plantForm.name}
                onChange={(e) => setPlantForm({ ...plantForm, name: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Varietas (Opsional)</label>
              <input
                type="text"
                placeholder="Mis. F1 Sweet Million"
                value={plantForm.variety}
                onChange={(e) => setPlantForm({ ...plantForm, variety: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Tanggal Tanam</label>
                <input
                  type="date"
                  required
                  value={plantForm.planted_at}
                  onChange={(e) => setPlantForm({ ...plantForm, planted_at: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Estimasi Panen</label>
                <input
                  type="date"
                  value={plantForm.estimated_harvest_at}
                  onChange={(e) => setPlantForm({ ...plantForm, estimated_harvest_at: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Jumlah Bibit / Batang</label>
              <input
                type="number"
                min="1"
                required
                value={plantForm.quantity}
                onChange={(e) => setPlantForm({ ...plantForm, quantity: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Foto Tanaman (Opsional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPlantForm({ ...plantForm, photo: e.target.files?.[0] || null })}
                className={FILE_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Catatan Awal</label>
              <textarea
                rows="2"
                placeholder="Catatan awal media tanam atau posisi rak..."
                value={plantForm.notes}
                onChange={(e) => setPlantForm({ ...plantForm, notes: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="pt-2 flex justify-end gap-3 border-t border-[#E7ECE7]">
              <button type="button" onClick={() => setShowPlantModal(false)} className={BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" className={BTN_PRIMARY}>
                Simpan Tanaman
              </button>
            </div>
          </form>
        </DashboardModal>
      )}

      {/* MODAL: RECORD GROWTH LOG */}
      {growthModalPlant && (
        <DashboardModal
          title={`Catat Perkembangan: ${growthModalPlant.name}`}
          subtitle="Dokumentasikan tinggi, jumlah daun, kondisi, dan foto terbaru"
          onClose={() => setGrowthModalPlant(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleCreateGrowthLog} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Tinggi (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Mis. 24.5"
                  value={growthForm.height_cm}
                  onChange={(e) => setGrowthForm({ ...growthForm, height_cm: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Jumlah Daun</label>
                <input
                  type="number"
                  placeholder="Mis. 12"
                  value={growthForm.leaf_count}
                  onChange={(e) => setGrowthForm({ ...growthForm, leaf_count: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Kondisi Tanaman</label>
              <select
                value={growthForm.condition}
                onChange={(e) => setGrowthForm({ ...growthForm, condition: e.target.value })}
                className={`w-full ${SELECT_CLASS}`}
              >
                <option value="sehat">Kondisi: Sehat</option>
                <option value="perlu_perhatian">Kondisi: Perlu Perhatian</option>
                <option value="sakit">Kondisi: Sakit / Terinfeksi</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Foto Dokumentasi (Opsional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setGrowthForm({ ...growthForm, photo: e.target.files?.[0] || null })}
                className={FILE_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Catatan Pengamatan</label>
              <textarea
                rows="2"
                placeholder="Catatan kondisi daun, batang, atau hama..."
                value={growthForm.notes}
                onChange={(e) => setGrowthForm({ ...growthForm, notes: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="pt-2 flex justify-end gap-3 border-t border-[#E7ECE7]">
              <button type="button" onClick={() => setGrowthModalPlant(null)} className={BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" className={BTN_PRIMARY}>
                Simpan Perkembangan
              </button>
            </div>
          </form>
        </DashboardModal>
      )}

      {/* MODAL: ADD CARE SCHEDULE */}
      {careSchedulePlant && (
        <DashboardModal
          title={`Jadwal Perawatan: ${careSchedulePlant.name}`}
          subtitle="Atur rutinitas penyiraman, pemupukan, atau pengendalian hama"
          onClose={() => setCareSchedulePlant(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleCreateSchedule} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Jenis Perawatan</label>
              <select
                value={scheduleForm.care_type}
                onChange={(e) => setScheduleForm({ ...scheduleForm, care_type: e.target.value })}
                className={`w-full ${SELECT_CLASS}`}
              >
                <option value="watering">Penyiraman</option>
                <option value="fertilizing">Pemupukan</option>
                <option value="pest_control">Pengendalian Hama</option>
                <option value="pruning">Pemangkasan</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Judul Jadwal</label>
              <input
                type="text"
                required
                placeholder="Mis. Siram Pagi & Cek Nutrisi"
                value={scheduleForm.title}
                onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Ulangi (hari)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={scheduleForm.frequency_days}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, frequency_days: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Mulai Tanggal</label>
                <input
                  type="date"
                  required
                  value={scheduleForm.next_due_date}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, next_due_date: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Dosis / Catatan</label>
              <textarea
                rows="2"
                placeholder="Dosis pupuk atau catatan tambahan..."
                value={scheduleForm.dosage_notes}
                onChange={(e) => setScheduleForm({ ...scheduleForm, dosage_notes: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="pt-2 flex justify-end gap-3 border-t border-[#E7ECE7]">
              <button type="button" onClick={() => setCareSchedulePlant(null)} className={BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" className={BTN_PRIMARY}>
                Simpan Jadwal
              </button>
            </div>
          </form>
        </DashboardModal>
      )}

      {/* MODAL: RECORD HARVEST */}
      {harvestModalPlant && (
        <DashboardModal
          title={`Catat Panen: ${harvestModalPlant.name}`}
          subtitle="Simpan hasil produksi dan kualitas grade panen"
          onClose={() => setHarvestModalPlant(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleRecordHarvest} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Tanggal Panen / Jadwal</label>
              <input
                type="date"
                required
                value={harvestForm.scheduled_date}
                onChange={(e) => setHarvestForm({ ...harvestForm, scheduled_date: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Jumlah Panen</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  placeholder="Mis. 15"
                  value={harvestForm.quantity}
                  onChange={(e) => setHarvestForm({ ...harvestForm, quantity: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Satuan</label>
                <input
                  type="text"
                  required
                  placeholder="kg / pack"
                  value={harvestForm.unit}
                  onChange={(e) => setHarvestForm({ ...harvestForm, unit: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Kualitas</label>
                <select
                  value={harvestForm.quality_grade}
                  onChange={(e) => setHarvestForm({ ...harvestForm, quality_grade: e.target.value })}
                  className={`w-full ${SELECT_CLASS}`}
                >
                  <option value="A">Grade A</option>
                  <option value="B">Grade B</option>
                  <option value="C">Grade C</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Status</label>
                <select
                  value={harvestForm.status}
                  onChange={(e) => setHarvestForm({ ...harvestForm, status: e.target.value })}
                  className={`w-full ${SELECT_CLASS}`}
                >
                  <option value="completed">Panen Selesai</option>
                  <option value="scheduled">Dijadwalkan</option>
                </select>
              </div>
            </div>
            <div className="pt-2 flex justify-end gap-3 border-t border-[#E7ECE7]">
              <button type="button" onClick={() => setHarvestModalPlant(null)} className={BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" className={BTN_PRIMARY}>
                Simpan Panen
              </button>
            </div>
          </form>
        </DashboardModal>
      )}

      {/* MODAL: PUBLISH TO MARKETPLACE */}
      {publishPlant && (
        <DashboardModal
          title="Publikasikan ke Marketplace"
          subtitle={`Jual hasil budidaya ${publishPlant.name} ke etalase toko Anda`}
          onClose={() => setPublishPlant(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handlePublishToMarketplace} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Nama Produk</label>
              <input
                type="text"
                required
                placeholder="Nama Produk"
                value={publishForm.name}
                onChange={(e) => setPublishForm({ ...publishForm, name: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Kategori</label>
              <input
                type="text"
                required
                placeholder="Kategori"
                value={publishForm.category}
                onChange={(e) => setPublishForm({ ...publishForm, category: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className={LABEL_CLASS}>Harga (Rp)</label>
                <input
                  type="number"
                  required
                  value={publishForm.price}
                  onChange={(e) => setPublishForm({ ...publishForm, price: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Stok</label>
                <input
                  type="number"
                  required
                  value={publishForm.stock}
                  onChange={(e) => setPublishForm({ ...publishForm, stock: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Unit</label>
                <input
                  type="text"
                  required
                  value={publishForm.unit}
                  onChange={(e) => setPublishForm({ ...publishForm, unit: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Deskripsi</label>
              <textarea
                rows="3"
                required
                value={publishForm.description}
                onChange={(e) => setPublishForm({ ...publishForm, description: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="pt-2 flex justify-end gap-3 border-t border-[#E7ECE7]">
              <button type="button" onClick={() => setPublishPlant(null)} className={BTN_SECONDARY}>
                Batal
              </button>
              <button type="submit" className={BTN_PRIMARY}>
                Publikasikan Produk
              </button>
            </div>
          </form>
        </DashboardModal>
      )}

      {/* MODAL: GROWTH LOG HISTORY */}
      {historyPlant && (
        <DashboardModal
          title={`Riwayat Perkembangan: ${historyPlant.name}`}
          subtitle="Catatan pertumbuhan tinggi dan jumlah daun dari waktu ke waktu"
          onClose={() => setHistoryPlant(null)}
        >
          {historyPlant.growth_logs?.length === 0 ? (
            <p className="text-sm text-[#78847B] py-6 text-center">Belum ada catatan perkembangan.</p>
          ) : (
            <div className="space-y-3">
              {historyPlant.growth_logs.map((g) => (
                <div key={g.id} className={`${SUBCARD_CLASS} p-4 flex gap-3`}>
                  {g.photo && (
                    <img
                      src={resolveAssetUrl(g.photo)}
                      alt="Growth"
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E7ECE7]"
                    />
                  )}
                  <div className="flex-1 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1D2922]">
                        {new Date(g.recorded_at).toLocaleString('id-ID')}
                      </span>
                      <StatusBadge
                        tone={g.condition === 'sehat' ? 'green' : g.condition === 'sakit' ? 'rose' : 'amber'}
                        className="text-[11px] py-0.5"
                      >
                        {g.condition}
                      </StatusBadge>
                    </div>
                    <p className="text-[#1D2922]">
                      Tinggi: <strong>{g.height_cm ?? '-'} cm</strong> • Daun:{' '}
                      <strong>{g.leaf_count ?? '-'} helai</strong>
                    </p>
                    {g.notes && <p className="text-[#78847B] italic">{g.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </DashboardModal>
      )}
    </DashboardLayout>
  );
};

export default GreenhouseWorkspace;

