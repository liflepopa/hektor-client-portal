import { X } from 'lucide-react';
import { PAYMENT_STAGE_META, PROCESSING_STAGES } from '../data/scenarios';
import type { PaymentStage } from '../types/order';

interface StatusLegendModalProps {
  open: boolean;
  onClose: () => void;
}

export function StatusLegendModal({ open, onClose }: StatusLegendModalProps) {
  if (!open) return null;

  const paymentKeys: PaymentStage[] = ['not_invoiced', 'unpaid', 'partial', 'paid'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C20]/45 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-legend-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#D8DEE6] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E6EC] pb-4">
          <div>
            <h2 id="status-legend-title" className="text-base font-bold text-[#181C20]">
              Как устроены статусы заявки
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64707D]">
              Обработка заявки и оплата разделены на два независимых контура, чтобы
              покупатель одновременно видел этап подбора и состояние счёта.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#7C8794] hover:bg-[#F2F4F7] hover:text-[#181C20] cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm">
          <div>
            <h3 className="text-xs font-semibold text-[#525E6B]">
              1. Этапы обработки заявки
            </h3>
            <ol className="mt-2.5 divide-y divide-[#ECEFF3] border-y border-[#ECEFF3]">
              {PROCESSING_STAGES.map((stage) => (
                <li key={stage.id} className="flex items-baseline gap-3 py-2.5">
                  <span className="w-4 shrink-0 text-xs font-semibold text-[#0B5ED7] tabular-nums">
                    {stage.stepNumber}.
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#181C20]">{stage.title}</p>
                    <p className="mt-0.5 text-xs text-[#64707D]">{stage.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#525E6B]">
              2. Независимый статус оплаты
            </h3>
            <dl className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {paymentKeys.map((key) => {
                const meta = PAYMENT_STAGE_META[key];
                return (
                  <div
                    key={key}
                    className="rounded-md border border-[#E2E6EC] bg-[#FAFBFC] p-3"
                  >
                    <dt className="text-xs font-semibold text-[#181C20]">{meta.label}</dt>
                    <dd className="mt-1 text-xs text-[#64707D]">{meta.description}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
