import { Check } from 'lucide-react';
import { PAYMENT_STAGE_META, PROCESSING_STAGES } from '../data/scenarios';
import type { DemoScenario } from '../types/order';

interface StatusOverviewProps {
  scenario: DemoScenario;
}

export function StatusOverview({ scenario }: StatusOverviewProps) {
  const { order, processingStage, paymentStage, guidance } = scenario;
  const activeStepIndex = PROCESSING_STAGES.findIndex((s) => s.id === processingStage);
  const currentStageMeta = PROCESSING_STAGES[activeStepIndex];
  const paymentMeta = PAYMENT_STAGE_META[paymentStage];

  const paymentDotColor = {
    neutral: 'bg-[#8C96A3]',
    amber: 'bg-[#D97706]',
    blue: 'bg-[#0B5ED7]',
    emerald: 'bg-[#157347]',
  }[paymentMeta.tone];

  const paymentTextColor = {
    neutral: 'text-[#4B5563]',
    amber: 'text-[#9A4A06]',
    blue: 'text-[#0B5ED7]',
    emerald: 'text-[#157347]',
  }[paymentMeta.tone];

  const processingDotColor =
    processingStage === 'completed'
      ? 'bg-[#157347]'
      : processingStage === 'offer_ready'
        ? 'bg-[#0B5ED7]'
        : 'bg-[#0B5ED7]';

  return (
    <section className="px-5 py-6 sm:px-8 sm:py-7">
      {/* Top Order Identity & Dual Status Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#181C20] sm:text-[28px]">
              Заявка №{order.number}
            </h1>
            {!scenario.isBaseData && (
              <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#0B5ED7]">
                Демо-состояние
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#525E6B]">
            {order.payer.name} — подобрано{' '}
            <span className="font-medium text-[#181C20] tabular-nums">
              {order.processedCount} из {order.totalCount}
            </span>{' '}
            позиций
          </p>
        </div>

        {/* Two Explicitly Separated Status Indicators (Single Horizontal Row on Desktop) */}
        <div className="flex shrink-0 flex-wrap gap-x-5 gap-y-2 sm:flex-nowrap sm:items-start">
          <div className="whitespace-nowrap">
            <div className="text-xs text-[#64707D]">Обработка заявки</div>
            <div className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#181C20]">
              <span className={`h-2 w-2 shrink-0 rounded-full ${processingDotColor}`} />
              <span>{currentStageMeta.title}</span>
            </div>
          </div>

          <div className="whitespace-nowrap sm:border-l sm:border-[#E2E6EC] sm:pl-5">
            <div className="text-xs text-[#64707D]">Оплата</div>
            <div
              className={`mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold ${paymentTextColor}`}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${paymentDotColor}`} />
              <span>{paymentMeta.label}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Connected 5-Step Progress Track */}
      <div className="mt-7">
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-0">
          {PROCESSING_STAGES.map((stage, idx) => {
            const isCompleted =
              idx < activeStepIndex ||
              (processingStage === 'completed' && idx === activeStepIndex);
            const isCurrent = idx === activeStepIndex && processingStage !== 'completed';
            const isLast = idx === PROCESSING_STAGES.length - 1;

            return (
              <li key={stage.id} className="relative flex items-start gap-3 sm:block sm:pr-3">
                {/* Desktop Connector Line */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={`hidden sm:block absolute top-[11px] left-6 right-0 h-[2px] ${
                      idx < activeStepIndex ? 'bg-[#157347]' : 'bg-[#E2E6EC]'
                    }`}
                  />
                )}

                <div className="relative z-10 flex items-center">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      isCompleted
                        ? 'bg-[#157347] text-white'
                        : isCurrent
                          ? 'bg-[#0B5ED7] text-white ring-4 ring-[#DBEAFE]'
                          : 'border border-[#CFD6DF] bg-white text-[#7C8794]'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : stage.stepNumber}
                  </span>
                </div>

                <div className="sm:mt-2.5">
                  <p
                    className={`text-xs font-semibold leading-snug ${
                      isCurrent
                        ? 'text-[#0B5ED7]'
                        : isCompleted
                          ? 'text-[#181C20]'
                          : 'text-[#7C8794]'
                    }`}
                  >
                    <span className="sm:hidden">{stage.title}</span>
                    <span className="hidden sm:inline">{stage.shortTitle}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64707D]">
                    {isCompleted ? 'Пройден' : isCurrent ? 'Сейчас здесь' : 'Впереди'}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Plain-Language Action & Next-Step Strip */}
      <div
        className={`mt-6 rounded-md border-l-[3px] px-4 py-3.5 text-sm ${
          guidance.required
            ? 'border-l-[#D97706] bg-[#FFFBEB]'
            : processingStage === 'completed' || paymentStage === 'paid'
              ? 'border-l-[#157347] bg-[#F0FDF4]'
              : 'border-l-[#0B5ED7] bg-[#F5F8FC]'
        }`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-semibold text-[#181C20]">{guidance.nowTitle}</p>
          <span
            className={`text-xs font-semibold ${
              guidance.required
                ? 'text-[#9A4A06]'
                : processingStage === 'completed' || paymentStage === 'paid'
                  ? 'text-[#157347]'
                  : 'text-[#0B5ED7]'
            }`}
          >
            {guidance.badgeText}
          </span>
        </div>
        <p className="mt-1 text-[13px] leading-relaxed text-[#374151]">
          {guidance.nowDescription}
        </p>
        <div className="mt-2.5 flex flex-col gap-1 border-t border-black/5 pt-2.5 text-xs text-[#4B5563] sm:flex-row sm:gap-6">
          <p>
            <span className="font-semibold text-[#181C20]">Дальше: </span>
            {guidance.nextStep}
          </p>
          <p>
            <span className="font-semibold text-[#181C20]">От вас: </span>
            {guidance.actionHint}
          </p>
        </div>
      </div>
    </section>
  );
}
