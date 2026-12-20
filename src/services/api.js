const rawUrl = import.meta.env.VITE_API_URL ?? '';

export const API_BASE_URL = rawUrl
  ? (rawUrl.endsWith('/') ? rawUrl.slice(0, -1) : rawUrl)
  : (import.meta.env.DEV ? '' : 'http://127.0.0.1:8000');

export const GATE_OPTIONS = [
  {
    code: 'gate_1',
    label: 'Gate 1 Telkom University',
    title: 'Gate 1 Telkom University',
    description: 'Titik temu COD di area Gerbang 1 Telkom University.',
  },
  {
    code: 'gate_2',
    label: 'Gate 2 Telkom University',
    title: 'Gate 2 Telkom University',
    description: 'Titik temu COD di area Gerbang 2 Telkom University.',
  },
  {
    code: 'gate_3',
    label: 'Gate 3 Telkom University',
    title: 'Gate 3 Telkom University',
    description: 'Titik temu COD di area Gerbang 3 Telkom University.',
  },
  {
    code: 'indomaret_podomoro',
    label: 'Indomaret Fresh Podomoro Park',
    title: 'Indomaret Fresh Podomoro Park',
    description: 'Titik temu COD langsung di area Indomaret Fresh Podomoro Park.',
  },
  {
    code: 'alfamidi_podomoro',
    label: 'Alfamidi Super Podomoro Park',
    title: 'Alfamidi Super Podomoro Park',
    description: 'Titik temu COD langsung di area Alfamidi Super Podomoro Park.',
  },
];

export const getGateMeta = (gateCode) =>
  GATE_OPTIONS.find((g) => g.code === gateCode) || {
    code: gateCode,
    label: gateCode || '-',
    title: gateCode || '-',
    description: '',
  };

export const ORDER_STATUS_META = {
  pending: { label: 'Menunggu Konfirmasi', color: 'bg-amber-50 text-amber-800 border-amber-200', step: 1 },
  confirmed: { label: 'Dikonfirmasi Seller', color: 'bg-sky-50 text-sky-800 border-sky-200', step: 2 },
  preparing: { label: 'Sedang Disiapkan', color: 'bg-indigo-50 text-indigo-800 border-indigo-200', step: 3 },
  ready_at_gate: { label: 'Siap di Lokasi Gate', color: 'bg-[#DCEBDD] text-[#246B45] border-[#C4DFC7]', step: 4 },
  completed: { label: 'Selesai (COD Lunas)', color: 'bg-emerald-50 text-emerald-800 border-emerald-200', step: 5 },
  cancelled: { label: 'Dibatalkan', color: 'bg-rose-50 text-rose-800 border-rose-200', step: 0 },
};

export const formatRupiah = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const getStoredToken = () => localStorage.getItem('token') || '';

export const getStoredUser = () => {
  try {
    const token = getStoredToken();
    const stored = localStorage.getItem('user');
    if (!token || !stored) {
      if (stored && !token) {
        localStorage.removeItem('user');
      }
      return null;
    }
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

export const setStoredAuth = (token, user) => {
  if (token) localStorage.setItem('token', token);
  if (user) localStorage.setItem('user', JSON.stringify(user));
};

export const clearStoredAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getAuthHeaders = (extra = {}) => {
  const token = getStoredToken();
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
};

export async function apiFetch(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const isFormData = options.body instanceof FormData;

  const headers = getAuthHeaders({
    ...(!isFormData && options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  });

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && !url.endsWith('/api/login') && !url.endsWith('/api/register')) {
      clearStoredAuth();
      window.dispatchEvent(new Event('agrilens:unauthorized'));
    }
    const validationMsg = data?.errors ? Object.values(data.errors).flat()[0] : null;
    const message = validationMsg || data?.message || data?.error || `Request gagal (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const resolveAssetUrl = (path, fallback = '') => {
  if (!path) return fallback;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
};

export const getYouTubeVideoId = (url) => {
  try {
    if (!url) return null;
    if (url.includes('youtu.be/')) {
      return url.split('youtu.be/')[1].split('?')[0];
    }
    if (url.includes('youtube.com/watch')) {
      return new URL(url).searchParams.get('v');
    }
  } catch {
    return null;
  }
  return null;
};

export const getYouTubeThumbnail = (url, fallback = 'https://placehold.co/400x600/1e293b/4ade80?text=Module') => {
  const videoId = getYouTubeVideoId(url);
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : fallback;
};

export default API_BASE_URL;
