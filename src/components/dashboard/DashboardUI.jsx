import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export const CARD_CLASS =
  'bg-white border border-[#E7ECE7] rounded-2xl shadow-[0_8px_28px_-6px_rgba(29,41,34,0.06),0_2px_8px_-2px_rgba(36,107,69,0.04)] transition-all duration-300';

export const SUBCARD_CLASS = 'bg-[#F7F9F5] border border-[#E7ECE7] rounded-xl shadow-[0_1px_3px_rgba(29,41,34,0.03)]';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 bg-[#246B45] hover:bg-[#1D5637] text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-all duration-200 shadow-[0_6px_18px_-4px_rgba(36,107,69,0.38)] hover:shadow-[0_10px_24px_-4px_rgba(36,107,69,0.45)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

export const BTN_SECONDARY =
  'inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F7F9F5] text-[#1D2922] border border-[#E7ECE7] font-semibold text-sm px-4 py-2.5 rounded-xl transition-all duration-200 shadow-[0_2px_8px_-2px_rgba(29,41,34,0.05)] hover:shadow-[0_6px_16px_-4px_rgba(29,41,34,0.09)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

export const BTN_SOFT =
  'inline-flex items-center justify-center gap-2 bg-[#DCEBDD]/75 hover:bg-[#DCEBDD] text-[#246B45] border border-[#C5DEC7] font-semibold text-sm px-4 py-2.5 rounded-xl transition-all duration-200 shadow-[0_4px_14px_-4px_rgba(36,107,69,0.18)] hover:shadow-[0_8px_20px_-4px_rgba(36,107,69,0.26)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

export const BTN_DANGER_SOFT =
  'inline-flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-xs px-3.5 py-2 rounded-xl transition-all duration-200 shadow-[0_2px_8px_-2px_rgba(225,29,72,0.10)] hover:shadow-[0_6px_14px_-4px_rgba(225,29,72,0.18)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

export const INPUT_CLASS =
  'w-full bg-white border border-[#E7ECE7] rounded-xl px-3.5 py-2.5 text-sm text-[#1D2922] placeholder:text-[#78847B]/70 focus:outline-none focus:border-[#246B45] focus:ring-2 focus:ring-[#DCEBDD] transition';

export const SELECT_CLASS =
  'bg-white border border-[#E7ECE7] rounded-xl px-3.5 py-2.5 text-sm text-[#1D2922] focus:outline-none focus:border-[#246B45] focus:ring-2 focus:ring-[#DCEBDD] transition';

export const LABEL_CLASS = 'text-xs font-semibold text-[#78847B] block mb-1.5';

export const FILE_INPUT_CLASS =
  'w-full bg-[#F7F9F5] border border-[#E7ECE7] rounded-xl px-3 py-2 text-xs text-[#78847B] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#DCEBDD] file:text-[#246B45] file:font-semibold hover:file:bg-[#C8E0CB] cursor-pointer';

const TONE_CLASSES = {
  green: 'bg-[#DCEBDD] text-[#246B45] border-[#C5DEC7]',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  sky: 'bg-sky-50 text-sky-800 border-sky-200',
  indigo: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  teal: 'bg-teal-50 text-teal-800 border-teal-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  slate: 'bg-[#F7F9F5] text-[#78847B] border-[#E7ECE7]',
};

const ICON_TONE_CLASSES = {
  green: 'bg-[#DCEBDD] text-[#246B45] shadow-[0_0_20px_rgba(36,107,69,0.22)]',
  amber: 'bg-amber-50 text-amber-700 shadow-[0_0_18px_rgba(217,119,6,0.18)]',
  sky: 'bg-sky-50 text-sky-700 shadow-[0_0_18px_rgba(2,132,199,0.18)]',
  indigo: 'bg-indigo-50 text-indigo-700 shadow-[0_0_18px_rgba(79,70,229,0.18)]',
  teal: 'bg-teal-50 text-teal-700 shadow-[0_0_18px_rgba(13,148,136,0.20)]',
  rose: 'bg-rose-50 text-rose-700 shadow-[0_0_18px_rgba(225,29,72,0.18)]',
  slate: 'bg-[#F7F9F5] text-[#78847B] shadow-[0_0_14px_rgba(29,41,34,0.06)]',
};

export const StatusBadge = ({ children, tone = 'green', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
      TONE_CLASSES[tone] || TONE_CLASSES.green
    } ${className}`}
  >
    {children}
  </span>
);

export const StatCard = ({ label, value, sub, icon: Icon, tone = 'green', className = '' }) => (
  <div
    className={`${CARD_CLASS} bg-gradient-to-br from-white via-white to-[#F7F9F5]/85 p-5 flex items-start justify-between gap-4 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(36,107,69,0.14)] ${className}`}
  >
    <div className="min-w-0">
      <p className="text-xs font-semibold text-[#78847B] tracking-wide uppercase">{label}</p>
      <p className="text-2xl sm:text-[26px] font-bold text-[#1D2922] mt-1.5 leading-tight truncate">{value}</p>
      {sub && <p className="text-xs text-[#78847B] mt-1 truncate">{sub}</p>}
    </div>
    {Icon && (
      <div
        className={`w-11 h-11 rounded-xl border border-white/85 flex items-center justify-center shrink-0 transition-transform duration-300 ${
          ICON_TONE_CLASSES[tone] || ICON_TONE_CLASSES.green
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>
    )}
  </div>
);

export const SectionCard = ({
  title,
  subtitle,
  icon: Icon,
  action,
  children,
  className = '',
  noPadding = false,
}) => (
  <section className={`${CARD_CLASS} ${noPadding ? 'overflow-hidden' : 'p-5 sm:p-6'} ${className}`}>
    {(title || action) && (
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          noPadding ? 'px-5 sm:px-6 py-4 border-b border-[#E7ECE7]' : 'mb-5'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {Icon && (
            <div className="w-9 h-9 rounded-xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_16px_rgba(36,107,69,0.20)] flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            {title && <h3 className="text-base font-bold text-[#1D2922] truncate">{title}</h3>}
            {subtitle && <p className="text-xs text-[#78847B] mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    )}
    {children}
  </section>
);

export const FilterPills = ({ options, value, onChange, className = '' }) => (
  <div className={`flex flex-wrap gap-2 ${className}`}>
    {options.map((opt) => {
      const Icon = opt.icon;
      const active = value === opt.value;
      return (
        <button
          key={String(opt.value)}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
            active
              ? 'liquid-glass-pill-active text-[#246B45]'
              : 'liquid-glass-pill text-[#78847B] hover:bg-white hover:text-[#1D2922]'
          }`}
        >
          {Icon && <Icon className="w-3.5 h-3.5" />}
          <span>{opt.label}</span>
          {opt.count !== undefined && (
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                active ? 'bg-white text-[#246B45]' : 'bg-[#F7F9F5] text-[#78847B]'
              }`}
            >
              {opt.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export const DashboardModal = ({ title, subtitle, onClose, maxWidth = 'max-w-lg', children }) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const modalContent = (
    <div
      className="fixed inset-0 z-[900] bg-[#1D2922]/38 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Modal Formulir'}
    >
      <div
        className="min-h-full w-full flex items-center justify-center p-4 sm:p-6"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose?.();
          }
        }}
      >
        <div
          className={`liquid-glass-panel rounded-3xl w-full ${maxWidth} animate-fade-scale flex flex-col max-h-[90vh] overflow-hidden`}
        >
          <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 bg-gradient-to-r from-white/85 via-[#DCEBDD]/30 to-white/85 border-b border-[#E7ECE7]/80 shrink-0">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-[#1D2922]">{title}</h3>
              {subtitle && <p className="text-xs text-[#78847B] mt-0.5">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/80 hover:bg-[#DCEBDD]/70 border border-[#E7ECE7] text-[#78847B] hover:text-[#1D2922] transition shrink-0 cursor-pointer"
              aria-label="Tutup modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="px-6 py-5 overflow-y-auto bg-white/95">{children}</div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className={`${CARD_CLASS} p-10 text-center space-y-3`}>
    {Icon && (
      <div className="w-12 h-12 rounded-2xl bg-[#DCEBDD] text-[#246B45] shadow-[0_0_22px_rgba(36,107,69,0.22)] flex items-center justify-center mx-auto">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h4 className="text-base font-bold text-[#1D2922]">{title}</h4>
    {description && <p className="text-xs text-[#78847B] max-w-md mx-auto">{description}</p>}
    {action && <div className="pt-2">{action}</div>}
  </div>
);

export const HorizontalBarChart = ({ items, valueFormatter = (v) => v }) => {
  const max = Math.max(...items.map((item) => item.value || 0), 1);

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.round(((item.value || 0) / max) * 100);
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="font-semibold text-[#1D2922]">{item.label}</span>
                {item.hint && <span className="text-[#78847B] ml-1.5">• {item.hint}</span>}
              </div>
              <span className="font-bold text-[#246B45] shrink-0">{valueFormatter(item.value || 0)}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F6F0] overflow-hidden border border-[#E7ECE7]/60">
              <div
                className="h-full rounded-full bg-[#246B45] transition-all duration-500"
                style={{ width: `${item.value > 0 ? Math.max(pct, 6) : 0}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const ImageLightboxModal = ({ src, title, subtitle, badge, onClose }) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!src) return null;

  const content = (
    <div
      className="fixed inset-0 z-[950] bg-[#1D2922]/72 backdrop-blur-xl animate-fade-scale flex flex-col items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Pratinjau Gambar Layar Penuh'}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div className="max-w-5xl w-full flex items-center justify-between gap-4 mb-3">
        <div className="min-w-0">
          {badge && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-white text-[11px] font-semibold mb-1.5">
              {badge}
            </span>
          )}
          {title && <h3 className="text-base sm:text-lg font-bold text-white truncate">{title}</h3>}
          {subtitle && <p className="text-xs text-white/80 truncate">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 hover:bg-white text-[#1D2922] text-xs font-bold shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition cursor-pointer shrink-0"
          aria-label="Tutup tampilan penuh"
        >
          <X className="w-4 h-4" />
          Tutup
        </button>
      </div>

      <div
        className="max-w-5xl w-full flex-1 min-h-0 flex items-center justify-center"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose?.();
          }
        }}
      >
        <img
          src={src}
          alt={title || 'Gambar Greenhouse'}
          className="max-w-full max-h-[82vh] object-contain rounded-3xl border border-white/30 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.5)] bg-black/20"
        />
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};

