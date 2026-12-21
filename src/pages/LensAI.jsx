import { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  Leaf,
  Bug,
  FlaskConical,
  CheckCircle2,
  AlertTriangle,
  Sprout,
  History,
  X,
  Aperture,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
} from 'lucide-react';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_SOFT,
  CARD_CLASS,
  EmptyState,
  FILE_INPUT_CLASS,
  FilterPills,
  INPUT_CLASS,
  LABEL_CLASS,
  SELECT_CLASS,
  StatusBadge,
  SUBCARD_CLASS,
} from '../components/dashboard/DashboardUI';
import { apiFetch, resolveAssetUrl } from '../services/api';
import { useApp } from '../context/useApp';

const TEXTURE_LABELS = {
  lempung: 'Lempung (Gembur)',
  berpasir: 'Berpasir',
  liat: 'Liat / Tanah Merah',
  humus: 'Humus / Kaya Kompos',
  cocopeat_sekam: 'Campuran Cocopeat & Sekam',
};

const PlantAnalysisView = ({ analysis }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-up">
    <div className={`${SUBCARD_CLASS} bg-white p-5 hover:border-[#C5DEC7] hover:shadow-sm transition-all`}>
      <div className="flex items-center gap-2 text-[#246B45] text-xs font-bold uppercase mb-1.5">
        <Sprout className="w-4 h-4 drop-shadow-[0_0_6px_rgba(36,107,69,0.35)]" /> Identifikasi Tanaman
      </div>
      <p className="text-lg font-bold text-[#1D2922]">{analysis.plant_name}</p>
    </div>

    <div className={`${SUBCARD_CLASS} bg-white p-5 hover:border-[#C5DEC7] hover:shadow-sm transition-all`}>
      <div className="flex items-center gap-2 text-teal-700 text-xs font-bold uppercase mb-1.5">
        <Leaf className="w-4 h-4 drop-shadow-[0_0_6px_rgba(13,148,136,0.35)]" /> Kondisi Daun
      </div>
      <p className="text-lg font-bold text-[#1D2922]">{analysis.leaf_condition}</p>
    </div>

    <div className={`${SUBCARD_CLASS} bg-white p-5 hover:border-[#C5DEC7] hover:shadow-sm transition-all`}>
      <div className="flex items-center gap-2 text-amber-700 text-xs font-bold uppercase mb-1.5">
        <Bug className="w-4 h-4 drop-shadow-[0_0_6px_rgba(217,119,6,0.35)]" /> Indikasi Penyakit / Hama
      </div>
      <p className="text-sm text-[#1D2922] leading-relaxed">{analysis.disease_indication}</p>
    </div>

    <div className={`${SUBCARD_CLASS} bg-white p-5 hover:border-[#C5DEC7] hover:shadow-sm transition-all`}>
      <div className="flex items-center gap-2 text-sky-700 text-xs font-bold uppercase mb-1.5">
        <FlaskConical className="w-4 h-4 drop-shadow-[0_0_6px_rgba(2,132,199,0.35)]" /> Gejala Kekurangan Nutrisi
      </div>
      <p className="text-sm text-[#1D2922] leading-relaxed">{analysis.nutrient_deficiency}</p>
    </div>

    <div className="md:col-span-2 p-5 sm:p-6 rounded-2xl bg-[#DCEBDD]/50 border border-[#C5DEC7] space-y-3">
      <div className="flex items-center gap-2 text-[#246B45] font-bold">
        <CheckCircle2 className="w-5 h-5" />
        Rekomendasi Penanganan
      </div>
      {(analysis.handling_recommendations || []).length > 0 ? (
        <ul className="space-y-2">
          {analysis.handling_recommendations.map((step, i) => (
            <li key={i} className="text-sm text-[#1D2922] flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#246B45] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-[#78847B]">Tidak ada langkah penanganan tambahan.</p>
      )}
      {analysis.summary && (
        <p className="text-xs text-[#78847B] pt-2 border-t border-[#C5DEC7] leading-relaxed">
          {analysis.summary}
        </p>
      )}
    </div>
  </div>
);

const SoilRecommendationView = ({ result, inputPayload = null, imagePath = null }) => (
  <div className="space-y-5 animate-fade-up">
    {(imagePath || inputPayload) && (
      <div className={`${SUBCARD_CLASS} bg-white p-4 flex flex-col sm:flex-row gap-4 items-start`}>
        {imagePath && (
          <img
            src={resolveAssetUrl(imagePath)}
            alt="Foto Kondisi Tanah"
            className="w-full sm:w-32 h-32 rounded-xl object-cover border border-[#E7ECE7] shrink-0"
          />
        )}
        {inputPayload && (
          <div className="flex-1 min-w-0 space-y-2">
            <p className="text-xs font-bold text-[#78847B] uppercase">Parameter Input Tanah Manual</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <StatusBadge tone="green">pH {inputPayload.soil_ph ?? '-'}</StatusBadge>
              <StatusBadge tone="slate">
                Tekstur: {TEXTURE_LABELS[inputPayload.soil_texture] || inputPayload.soil_texture || '-'}
              </StatusBadge>
              <StatusBadge tone="sky">Kelembapan: {inputPayload.soil_moisture_level || '-'}</StatusBadge>
              <StatusBadge tone="teal">Drainase: {inputPayload.drainage || '-'}</StatusBadge>
              <StatusBadge tone="amber">Cahaya: {inputPayload.sunlight_exposure || '-'}</StatusBadge>
            </div>
            {inputPayload.notes && (
              <p className="text-xs text-[#78847B]">
                <strong className="text-[#1D2922]">Catatan:</strong> {inputPayload.notes}
              </p>
            )}
          </div>
        )}
      </div>
    )}

    <div className="p-5 rounded-2xl bg-[#DCEBDD]/50 border border-[#C5DEC7]">
      <p className="text-xs font-bold text-[#246B45] uppercase mb-1">Evaluasi Kondisi Tanah</p>
      <p className="text-sm text-[#1D2922] leading-relaxed">{result.soil_summary || '-'}</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {(result.recommended_plants || []).map((plant, idx) => (
        <div
          key={idx}
          className={`${SUBCARD_CLASS} bg-white p-5 hover:border-[#246B45]/40 transition-colors`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <h4 className="font-bold text-[#1D2922] text-base">{plant.name}</h4>
            <StatusBadge tone="green" className="text-[11px] py-0.5">
              {plant.suitability}
            </StatusBadge>
          </div>
          <p className="text-xs text-[#78847B] mb-2 leading-relaxed">{plant.reason}</p>
          <p className="text-xs text-[#246B45] font-semibold">Tips Media: {plant.media_tips}</p>
        </div>
      ))}
    </div>

    {result.soil_improvement_tips?.length > 0 && (
      <div className={`${SUBCARD_CLASS} bg-white p-5`}>
        <p className="text-sm font-bold text-[#1D2922] mb-2">Tips Perbaikan Media Tanam</p>
        <ul className="list-disc list-inside text-xs text-[#78847B] space-y-1">
          {result.soil_improvement_tips.map((tip, i) => (
            <li key={i}>{tip}</li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

const LensAI = () => {
  const { user, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('plant');

  // Plant Camera Vision State
  const [analyzing, setAnalyzing] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [base64Data, setBase64Data] = useState('');
  const [mediaType, setMediaType] = useState('image/jpeg');
  const [plantAnalysis, setPlantAnalysis] = useState(null);
  const [plantError, setPlantError] = useState(null);
  const [userPlants, setUserPlants] = useState([]);
  const [linkedPlantId, setLinkedPlantId] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);

  // Manual Soil Recommendation State
  const [soilForm, setSoilForm] = useState({
    soil_ph: '6.5',
    soil_texture: 'lempung',
    soil_moisture_level: 'lembap',
    drainage: 'baik',
    sunlight_exposure: 'penuh',
    notes: '',
  });
  const [soilPhotoFile, setSoilPhotoFile] = useState(null);
  const [soilPhotoPreview, setSoilPhotoPreview] = useState('');
  const [soilResultImage, setSoilResultImage] = useState('');
  const [soilLoading, setSoilLoading] = useState(false);
  const [soilResult, setSoilResult] = useState(null);
  const [soilError, setSoilError] = useState(null);

  // Diagnosis History
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openHistoryIds, setOpenHistoryIds] = useState({});

  const fileInputRef = useRef(null);
  const soilFileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const isVerifiedSeller =
    user?.role === 'seller' && user?.seller_profile?.verification_status === 'approved';

  useEffect(() => {
    if (!isVerifiedSeller) {
      return () => stopCamera();
    }
    let active = true;
    apiFetch('/api/greenhouses?with_plants=1')
      .then((res) => {
        if (!active) return;
        const list = [];
        for (const gh of res.greenhouses || []) {
          for (const p of gh.plants || []) {
            list.push({ id: p.id, label: `${gh.name} — ${p.name}` });
          }
        }
        setUserPlants(list);
      })
      .catch(() => { });
    return () => {
      active = false;
      stopCamera();
    };
  }, [isVerifiedSeller]);

  const loadHistory = async () => {
    if (!user) return;
    setHistoryLoading(true);
    try {
      const res = await apiFetch('/api/ai/diagnoses');
      setHistory(res.diagnoses || []);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleOpenCamera = async () => {
    setPlantError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch {
      setPlantError('Kamera tidak dapat diakses dari browser. Silakan gunakan tombol unggah foto.');
    }
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setImagePreview(dataUrl);
    setBase64Data(dataUrl.split(',')[1]);
    setMediaType('image/jpeg');
    setPlantAnalysis(null);
    setPlantError(null);
    stopCamera();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const resStr = String(reader.result || '');
      setImagePreview(resStr);
      setBase64Data(resStr.split(',')[1] || '');
      setMediaType(file.type || 'image/jpeg');
      setPlantAnalysis(null);
      setPlantError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzePlant = async () => {
    if (!base64Data) {
      setPlantError('Silakan ambil foto kamera atau pilih gambar terlebih dahulu.');
      return;
    }

    setAnalyzing(true);
    setPlantError(null);
    setPlantAnalysis(null);

    try {
      const res = await apiFetch('/api/ai/analyze-plant', {
        method: 'POST',
        body: JSON.stringify({
          base64: base64Data,
          mediaType,
          plant_id: linkedPlantId ? Number(linkedPlantId) : null,
        }),
      });

      if (!res.analysis?.is_plant) {
        setPlantError(res.analysis?.summary || 'Gambar tidak terdeteksi sebagai tanaman.');
      } else {
        setPlantAnalysis(res.analysis);
        if (res.recommendation_created) {
          showToast('Diagnosa tersimpan & rekomendasi perawatan greenhouse ditambahkan!', 'success');
        } else {
          showToast('Analisis tanaman selesai!', 'success');
        }
      }
    } catch (err) {
      setPlantError(err.message || 'Gagal menganalisis foto tanaman.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSoilPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSoilPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setSoilPhotoPreview(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const clearSoilPhoto = () => {
    setSoilPhotoFile(null);
    setSoilPhotoPreview('');
    if (soilFileInputRef.current) {
      soilFileInputRef.current.value = '';
    }
  };

  const handleSoilSubmit = async (e) => {
    e.preventDefault();
    setSoilLoading(true);
    setSoilError(null);
    setSoilResult(null);
    setSoilResultImage('');

    try {
      const formData = new FormData();
      formData.append('soil_ph', String(Number(soilForm.soil_ph)));
      formData.append('soil_texture', soilForm.soil_texture);
      formData.append('soil_moisture_level', soilForm.soil_moisture_level);
      formData.append('drainage', soilForm.drainage);
      formData.append('sunlight_exposure', soilForm.sunlight_exposure);
      if (soilForm.notes.trim()) {
        formData.append('notes', soilForm.notes.trim());
      }
      if (soilPhotoFile) {
        formData.append('photo', soilPhotoFile);
      }

      const res = await apiFetch('/api/ai/recommend-soil-plants', {
        method: 'POST',
        body: formData,
      });
      setSoilResult(res.result);
      setSoilResultImage(res.diagnosis?.image_path || '');
      showToast('Rekomendasi tanaman berdasarkan tanah siap!', 'success');
    } catch (err) {
      setSoilError(err.message || 'Gagal memproses rekomendasi tanah.');
    } finally {
      setSoilLoading(false);
    }
  };

  const toggleHistoryItem = (id) => {
    setOpenHistoryIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tabOptions = [
    { value: 'plant', label: 'AI Camera Tanaman', icon: Camera },
    { value: 'soil', label: 'Input Data Tanah Manual', icon: SlidersHorizontal },
    ...(user ? [{ value: 'history', label: 'Riwayat Diagnosa', icon: History }] : []),
  ];

  const handleTabChange = (val) => {
    setActiveTab(val);
    if (val === 'history') {
      loadHistory();
    }
  };

  return (
    <main className="container mx-auto px-4 sm:px-6 py-10 max-w-6xl">
      <div className={`${CARD_CLASS} relative overflow-hidden p-6 sm:p-10 space-y-8`}>
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#DCEBDD]/65 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-100/45 blur-3xl" />

        <div className="relative z-10 text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-2xl sm:text-4xl font-bold text-[#1D2922]">
            Diagnosa Tanaman & Rekomendasi Media
          </h1>
          <p className="text-sm text-[#78847B] leading-relaxed">
            Gunakan kamera atau unggah foto untuk memeriksa kondisi daun, penyakit, dan defisiensi nutrisi. Untuk pemilihan tanaman berdasarkan tanah, gunakan form input parameter manual yang akurat.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex justify-center">
          <FilterPills value={activeTab} onChange={handleTabChange} options={tabOptions} />
        </div>

        {/* TAB 1: PLANT VISION CAMERA */}
        {activeTab === 'plant' && (
          <div className="space-y-6 animate-fade-up">
            <div className="border-2 border-dashed border-[#C5DEC7] rounded-2xl p-6 sm:p-10 text-center bg-[#F7F9F5]">
              {cameraOpen ? (
                <div className="max-w-md mx-auto space-y-4">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-2xl border border-[#C5DEC7] shadow-sm bg-black"
                  />
                  <div className="flex justify-center gap-3">
                    <button type="button" onClick={handleCapturePhoto} className={BTN_PRIMARY}>
                      <Aperture className="w-4 h-4" />
                      Ambil Foto
                    </button>
                    <button type="button" onClick={stopCamera} className={BTN_SECONDARY}>
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-5">
                  {imagePreview ? (
                    <div className="relative w-full max-w-xs h-64 rounded-2xl overflow-hidden border border-[#C5DEC7] shadow-sm bg-white">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null);
                          setBase64Data('');
                          setPlantAnalysis(null);
                          setPlantError(null);
                        }}
                        className="absolute top-2.5 right-2.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 rounded-full p-2 shadow-sm cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_26px_rgba(36,107,69,0.28)] flex items-center justify-center">
                      <Sprout className="w-10 h-10" />
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    className="hidden"
                  />

                  {isVerifiedSeller && userPlants.length > 0 && (
                    <div className="w-full max-w-md text-left">
                      <label className={LABEL_CLASS}>
                        Tautkan ke Tanaman Greenhouse (Opsional — untuk Rekomendasi Perawatan)
                      </label>
                      <select
                        value={linkedPlantId}
                        onChange={(e) => setLinkedPlantId(e.target.value)}
                        className={SELECT_CLASS + ' w-full'}
                      >
                        <option value="">-- Umum / Tidak ditautkan --</option>
                        {userPlants.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={handleOpenCamera} className={BTN_SECONDARY}>
                      <Camera className="w-4 h-4 text-[#246B45]" />
                      Buka Kamera
                    </button>
                    <button type="button" onClick={() => fileInputRef.current?.click()} className={BTN_SOFT}>
                      <Upload className="w-4 h-4" />
                      Unggah Foto
                    </button>
                    <button
                      type="button"
                      onClick={handleAnalyzePlant}
                      disabled={analyzing || !base64Data}
                      className={`${BTN_PRIMARY} px-6`}
                    >
                      <Sparkles className="w-4 h-4" />
                      {analyzing ? 'Menganalisis...' : 'Mulai Analisis'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {plantError && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{plantError}</span>
              </div>
            )}

            {plantAnalysis && <PlantAnalysisView analysis={plantAnalysis} />}
          </div>
        )}

        {/* TAB 2: MANUAL SOIL RECOMMENDATION */}
        {activeTab === 'soil' && (
          <div className="space-y-6 animate-fade-up">
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs sm:text-sm flex items-start gap-3">
              <FlaskConical className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
              <p>
                Rekomendasi tanaman berdasarkan tanah dihitung dari <strong>data pengukuran manual</strong> (pH tanah, tekstur, kelembapan, drainase, dan cahaya) agar hasil agronomi akurat—tidak diklaim dari analisis foto semata.
              </p>
            </div>

            <form
              onSubmit={handleSoilSubmit}
              className={`${SUBCARD_CLASS} grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6`}
            >
              <div>
                <label className={LABEL_CLASS}>
                  pH Tanah: <span className="text-[#246B45] font-bold">{soilForm.soil_ph}</span>
                </label>
                <input
                  type="range"
                  min="3.5"
                  max="9.0"
                  step="0.1"
                  value={soilForm.soil_ph}
                  onChange={(e) => setSoilForm({ ...soilForm, soil_ph: e.target.value })}
                  className="w-full accent-[#246B45] mt-2"
                />
                <div className="flex justify-between text-[10px] text-[#78847B] mt-1">
                  <span>Asam (3.5)</span>
                  <span>Netral (6.5–7.0)</span>
                  <span>Basa (9.0)</span>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Tekstur Tanah / Media</label>
                <select
                  value={soilForm.soil_texture}
                  onChange={(e) => setSoilForm({ ...soilForm, soil_texture: e.target.value })}
                  className={`w-full ${SELECT_CLASS}`}
                >
                  <option value="lempung">Lempung (Gembur)</option>
                  <option value="berpasir">Berpasir</option>
                  <option value="liat">Liat / Tanah Merah</option>
                  <option value="humus">Humus / Kaya Kompos</option>
                  <option value="cocopeat_sekam">Campuran Cocopeat & Sekam</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Kelembapan Media</label>
                <select
                  value={soilForm.soil_moisture_level}
                  onChange={(e) => setSoilForm({ ...soilForm, soil_moisture_level: e.target.value })}
                  className={`w-full ${SELECT_CLASS}`}
                >
                  <option value="kering">Cenderung Kering</option>
                  <option value="lembap">Lembap Ideal</option>
                  <option value="basah">Basah / Sering Tergenang</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Drainase</label>
                <select
                  value={soilForm.drainage}
                  onChange={(e) => setSoilForm({ ...soilForm, drainage: e.target.value })}
                  className={`w-full ${SELECT_CLASS}`}
                >
                  <option value="baik">Baik (Cepat Mengalir)</option>
                  <option value="sedang">Sedang</option>
                  <option value="buruk">Buruk (Menahan Air)</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Paparan Cahaya</label>
                <select
                  value={soilForm.sunlight_exposure}
                  onChange={(e) => setSoilForm({ ...soilForm, sunlight_exposure: e.target.value })}
                  className={`w-full ${SELECT_CLASS}`}
                >
                  <option value="penuh">Sinar Penuh (6–8 jam)</option>
                  <option value="parsial">Parsial / Paranet</option>
                  <option value="teduh">Teduh</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Catatan Tambahan</label>
                <input
                  type="text"
                  placeholder="Mis. polybag ukuran 30cm..."
                  value={soilForm.notes}
                  onChange={(e) => setSoilForm({ ...soilForm, notes: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3 pt-1">
                <label className={LABEL_CLASS}>Foto Kondisi Tanah (Opsional — untuk dokumentasi riwayat)</label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-white border border-[#E7ECE7]">
                  {soilPhotoPreview ? (
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-[#C5DEC7] shrink-0">
                      <img src={soilPhotoPreview} alt="Preview Tanah" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={clearSoilPhoto}
                        className="absolute top-1 right-1 bg-white/95 hover:bg-rose-50 text-rose-600 border border-rose-200 rounded-full p-1 shadow-sm cursor-pointer"
                        aria-label="Hapus foto tanah"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#F7F9F5] border border-[#E7ECE7] text-[#78847B] flex items-center justify-center shrink-0">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}
                  <div className="flex-1 space-y-1.5">
                    <input
                      ref={soilFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleSoilPhotoChange}
                      className={FILE_INPUT_CLASS}
                    />
                    <p className="text-[11px] text-[#78847B]">
                      Format JPG, PNG, atau WEBP (maks. 5 MB). Foto disimpan di riwayat sebagai dokumentasi kondisi fisik media tanam.
                    </p>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2 lg:col-span-3 pt-2">
                <button type="submit" disabled={soilLoading} className={`${BTN_PRIMARY} px-7 py-3`}>
                  {soilLoading ? 'Menghitung Rekomendasi...' : 'Dapatkan Rekomendasi Tanaman'}
                </button>
              </div>
            </form>

            {soilError && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
                {soilError}
              </div>
            )}

            {soilResult && <SoilRecommendationView result={soilResult} imagePath={soilResultImage} />}
          </div>
        )}

        {/* TAB 3: HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-4 animate-fade-up">
            {historyLoading ? (
              <p className="text-center text-sm text-[#78847B] py-8">Memuat riwayat diagnosa...</p>
            ) : history.length === 0 ? (
              <EmptyState
                icon={History}
                title="Belum ada riwayat diagnosa AI"
                description="Hasil analisis foto tanaman atau rekomendasi tanah Anda akan tersimpan otomatis di sini."
              />
            ) : (
              history.map((item) => {
                const isOpen = Boolean(openHistoryIds[item.id]);
                const parsed = item.parsed_result || item.result_details || {};
                const isSoil = item.mode === 'soil_manual';
                const summaryPreview = isSoil
                  ? parsed.soil_summary
                  : item.disease_indication || parsed.summary;

                return (
                  <div
                    key={item.id}
                    className={`${SUBCARD_CLASS} overflow-hidden transition-all`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleHistoryItem(item.id)}
                      className="w-full p-5 flex flex-col sm:flex-row sm:items-center gap-4 text-left hover:bg-white/70 transition-colors cursor-pointer"
                    >
                      {item.image_path && (
                        <img
                          src={resolveAssetUrl(item.image_path)}
                          alt="Diagnosis"
                          className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#E7ECE7]"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <StatusBadge tone="green" className="text-[11px] py-0.5">
                            {isSoil ? 'Input Tanah Manual' : 'AI Camera Tanaman'}
                          </StatusBadge>
                          {item.plant && (
                            <StatusBadge tone="sky" className="text-[11px] py-0.5">
                              Greenhouse: {item.plant.name}
                            </StatusBadge>
                          )}
                          <span className="text-xs text-[#78847B] sm:ml-auto">
                            {new Date(item.created_at).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <h4 className="font-bold text-[#1D2922]">
                          {isSoil
                            ? `Tanah pH ${item.input_payload?.soil_ph ?? '-'} (${TEXTURE_LABELS[item.input_payload?.soil_texture] || item.input_payload?.soil_texture || '-'})`
                            : `${item.identified_plant || 'Tanaman'} — ${item.leaf_condition || 'Hasil Analisis'}`}
                        </h4>
                        {summaryPreview && (
                          <p className="text-xs text-[#78847B] mt-1 line-clamp-1">{summaryPreview}</p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E7ECE7] text-xs font-semibold text-[#246B45] shrink-0 self-start sm:self-center">
                        <span>{isOpen ? 'Tutup Detail' : 'Lihat Detail'}</span>
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-[#E7ECE7] bg-[#F7F9F5] p-5 space-y-4">
                        {isSoil ? (
                          <SoilRecommendationView
                            result={{
                              soil_summary: parsed.soil_summary ?? item.summary ?? '',
                              recommended_plants: parsed.recommended_plants ?? item.recommendations ?? [],
                              soil_improvement_tips: parsed.soil_improvement_tips ?? [],
                            }}
                            inputPayload={item.input_payload}
                            imagePath={item.image_path}
                          />
                        ) : (
                          <PlantAnalysisView
                            analysis={{
                              plant_name: parsed.plant_name ?? item.identified_plant ?? '-',
                              leaf_condition: parsed.leaf_condition ?? item.leaf_condition ?? '-',
                              disease_indication: parsed.disease_indication ?? item.disease_indication ?? '-',
                              nutrient_deficiency: parsed.nutrient_deficiency ?? item.nutrient_deficiency ?? '-',
                              handling_recommendations: parsed.handling_recommendations ?? item.recommendations ?? [],
                              summary: parsed.summary ?? item.summary ?? '',
                            }}
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default LensAI;
