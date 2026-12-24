import { SCENARIO_LIST } from '../data/scenarios';
import type { DemoScenarioId } from '../types/order';

interface DemoScenarioBarProps {
  activeId: DemoScenarioId;
  onSelect: (id: DemoScenarioId) => void;
  onOpenLegend: () => void;
}

export function DemoScenarioBar({
  activeId,
  onSelect,
  onOpenLegend,
}: DemoScenarioBarProps) {
  return (
    <div className="border-b border-[#E2E6EC] bg-white">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-2.5 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand */}
        <div className="flex shrink-0 items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#181C20] text-sm font-bold text-white">
              Г
            </span>
            <div className="flex items-baseline gap-2 whitespace-nowrap">
              <span className="text-[15px] font-bold tracking-tight text-[#181C20]">
                Гектор
              </span>
              <span className="text-xs text-[#64707D]">Кабинет покупателя</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenLegend}
            className="text-xs font-medium text-[#0B5ED7] hover:underline lg:hidden cursor-pointer"
          >
            О статусах
          </button>
        </div>

        {/* Quiet Inline Scenario Switcher */}
        <div className="flex items-center gap-2.5 overflow-x-auto lg:overflow-visible">
          <span className="shrink-0 text-xs text-[#64707D]">Состояние:</span>
          <div
            className="inline-flex shrink-0 items-center rounded-md border border-[#E2E6EC] bg-[#F5F7FA] p-0.5"
            role="tablist"
            aria-label="Сценарии состояния заявки"
          >
            {SCENARIO_LIST.map((scenario) => {
              const isActive = scenario.id === activeId;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelect(scenario.id)}
                  title={scenario.description}
                  className={`whitespace-nowrap rounded-[5px] px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#181C20] shadow-2xs ring-1 ring-[#D8DEE6]'
                      : 'text-[#525E6B] hover:text-[#181C20]'
                  }`}
                >
                  {scenario.shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenLegend}
            className="hidden shrink-0 whitespace-nowrap text-xs font-medium text-[#0B5ED7] hover:underline lg:inline cursor-pointer"
          >
            О статусах
          </button>
        </div>
      </div>
    </div>
  );
}
