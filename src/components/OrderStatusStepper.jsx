import { Check, Clock, Package, MapPin, CheckCircle2, XCircle } from 'lucide-react';
import { ORDER_STATUS_META } from '../services/api';

const STEPS = [
  { key: 'pending', label: 'Menunggu', icon: Clock },
  { key: 'confirmed', label: 'Dikonfirmasi', icon: Check },
  { key: 'preparing', label: 'Disiapkan', icon: Package },
  { key: 'ready_at_gate', label: 'Siap di Gate', icon: MapPin },
  { key: 'completed', label: 'Selesai COD', icon: CheckCircle2 },
];

const OrderStatusStepper = ({ status }) => {
  if (status === 'cancelled') {
    return (
      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold w-fit">
        <XCircle className="w-4 h-4" />
        Pesanan Dibatalkan
      </div>
    );
  }

  const currentStep = ORDER_STATUS_META[status]?.step || 1;

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="flex items-center justify-between min-w-[460px] gap-1 pt-1">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const stepNumber = idx + 1;
          const isDone = currentStep >= stepNumber;
          const isCurrent = currentStep === stepNumber;

          return (
            <div key={step.key} className="flex-1 flex items-center">
              <div className="flex flex-col items-center gap-1.5 flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 ${
                    isCurrent
                      ? 'bg-[#246B45] text-white border-[#246B45] ring-4 ring-[#DCEBDD]'
                      : isDone
                        ? 'bg-[#DCEBDD] text-[#246B45] border-[#BBD6BE]'
                        : 'bg-[#F7F9F5] text-[#78847B] border-[#E7ECE7]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-[11px] font-semibold text-center whitespace-nowrap ${
                    isCurrent ? 'text-[#1D2922]' : isDone ? 'text-[#246B45]' : 'text-[#78847B]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 -mt-5 mx-1 rounded-full transition-colors duration-300 ${
                    currentStep > stepNumber ? 'bg-[#246B45]' : 'bg-[#E7ECE7]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderStatusStepper;
