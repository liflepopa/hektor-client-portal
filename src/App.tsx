import { useState } from 'react';
import { DEMO_SCENARIOS } from './data/scenarios';
import type { DemoScenarioId } from './types/order';
import { DemoScenarioBar } from './components/DemoScenarioBar';
import { StatusOverview } from './components/StatusOverview';
import { ItemsSection } from './components/ItemsSection';
import { InvoiceSidebar } from './components/InvoiceSidebar';
import { StatusLegendModal } from './components/StatusLegendModal';

export function App() {
  const [scenarioId, setScenarioId] = useState<DemoScenarioId>('matching_base');
  const [legendOpen, setLegendOpen] = useState(false);

  const scenario = DEMO_SCENARIOS[scenarioId];

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F4F7] text-[#181C20]">
      {/* Unified Top Bar: Brand + Quiet Scenario Switcher */}
      <DemoScenarioBar
        activeId={scenarioId}
        onSelect={setScenarioId}
        onOpenLegend={() => setLegendOpen(true)}
      />

      {/* Main Unified B2B Document Sheet */}
      <main className="mx-auto w-full max-w-[1180px] flex-1 px-0 py-0 sm:px-6 sm:py-6">
        <div className="overflow-hidden bg-white sm:rounded-lg sm:border sm:border-[#DCE1E8]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Primary Document Area: Statuses + Line Items */}
            <div className="lg:col-span-8">
              <StatusOverview scenario={scenario} />
              <ItemsSection items={scenario.order.items} />
            </div>

            {/* Secondary Rail: Totals, Invoice PDF, Shipping, Payer Details */}
            <div className="lg:col-span-4">
              <InvoiceSidebar scenario={scenario} />
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="mx-auto w-full max-w-[1180px] px-4 py-5 text-xs text-[#7C8794] sm:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p>Прототип кабинета покупателя, заявка №{scenario.order.number}</p>
          <p>Все реквизиты, цены и PDF-счёт учебные и не предназначены для оплаты.</p>
        </div>
      </footer>

      <StatusLegendModal open={legendOpen} onClose={() => setLegendOpen(false)} />
    </div>
  );
}

export default App;
