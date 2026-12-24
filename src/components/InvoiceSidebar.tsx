import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { DemoScenario } from '../types/order';
import {
  formatRubFromKopecks,
  getShippingBreakdown,
  pluralizePositions,
} from '../utils/format';

interface InvoiceSidebarProps {
  scenario: DemoScenario;
}

export function InvoiceSidebar({ scenario }: InvoiceSidebarProps) {
  const { order, invoiceAvailable, invoiceLabel } = scenario;
  const [copiedInn, setCopiedInn] = useState(false);

  const pendingItems = order.items.filter((i) => i.status === 'pending');
  const pendingCount = pendingItems.length;
  const progressPct = Math.round((order.processedCount / order.totalCount) * 100);
  const shippingGroups = getShippingBreakdown(order.items);

  const handleCopyInn = async () => {
    try {
      await navigator.clipboard.writeText(order.payer.inn);
      setCopiedInn(true);
      setTimeout(() => setCopiedInn(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <aside className="border-t border-[#E2E6EC] bg-[#FAFBFC] lg:border-t-0 lg:border-l">
      <div className="divide-y divide-[#E2E6EC] lg:sticky lg:top-0">
        {/* 1. Total & Invoice Download */}
        <div className="p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#181C20]">Итог и счёт</h2>
            <span className="text-xs text-[#64707D] tabular-nums">
              {order.invoice.number}
            </span>
          </div>

          <div className="mt-3.5">
            {order.processedCount === 0 ? (
              <div>
                <p className="text-2xl font-bold text-[#181C20]">На расчёте</p>
                <p className="mt-1 text-xs text-[#64707D]">
                  Позиции ещё не оценены — сумма появится по мере подбора.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[30px] font-bold leading-none tracking-tight text-[#181C20] tabular-nums">
                    {formatRubFromKopecks(order.totalKopecks)}
                  </p>
                  <span className="text-xs font-medium text-[#64707D]">
                    {pendingCount > 0 ? 'предварительно' : 'итого'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#64707D]">
                  По {order.processedCount} из {order.totalCount} позиций, без отдельного НДС
                </p>
              </div>
            )}

            {/* Thin Progress Bar */}
            <div className="mt-3.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E9F0]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    pendingCount === 0 ? 'bg-[#157347]' : 'bg-[#0B5ED7]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Preliminary Total Explanation */}
          {pendingCount > 0 && order.processedCount > 0 && (
            <div className="mt-4 rounded-md border border-[#F3D79B] bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#7C3A06]">
              <p className="font-semibold text-[#9A4A06]">Сумма ещё изменится</p>
              <p className="mt-1">
                В расчёт{' '}
                <strong className="tabular-nums">
                  {formatRubFromKopecks(order.totalKopecks)}
                </strong>{' '}
                не вошла позиция №{pendingItems[0].id} «{pendingItems[0].clientName}» (
                {pendingItems[0].quantity} {pendingItems[0].unit}) — она ожидает подбора и
                добавится после оценки.
              </p>
            </div>
          )}

          {/* Primary Download CTA */}
          <div className="mt-5 space-y-2">
            {invoiceAvailable ? (
              <>
                <a
                  href="/invoice-demo.pdf"
                  download={order.invoice.filename}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0B5ED7] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#094DB2]"
                >
                  <Download className="h-4 w-4" />
                  Скачать счёт PDF
                </a>
                <a
                  href="/invoice-demo.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-1 text-center text-xs font-medium text-[#0B5ED7] hover:underline"
                >
                  Открыть счёт в новой вкладке
                </a>
              </>
            ) : (
              <button
                type="button"
                disabled
                className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-[#D8DEE6] bg-[#F2F4F7] px-4 py-2.5 text-sm font-medium text-[#7C8794]"
              >
                Счёт пока не сформирован
              </button>
            )}

            <p className="pt-1 text-xs text-[#64707D] leading-snug">
              {invoiceLabel}.{' '}
              {order.invoice.isTraining && (
                <span className="text-[#8C96A3]">
                  Учебный документ, не для оплаты.
                </span>
              )}
              {!scenario.isBaseData && invoiceAvailable && (
                <span className="mt-1 block text-[#8C96A3]">
                  В демо-режиме скачивается приложенный учебный PDF по 9 базовым позициям.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* 2. Shipping Timeline Breakdown */}
        <div className="p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-[#181C20]">Сроки отгрузки</h3>
          <dl className="mt-3 space-y-2 text-xs">
            {shippingGroups.map((group) => (
              <div
                key={group.eta}
                className="flex items-baseline justify-between gap-3"
              >
                <dt
                  className={
                    group.isPending ? 'font-medium text-[#9A4A06]' : 'text-[#525E6B]'
                  }
                >
                  {group.eta}
                </dt>
                <dd
                  className={`shrink-0 font-semibold tabular-nums ${
                    group.isPending ? 'text-[#9A4A06]' : 'text-[#181C20]'
                  }`}
                >
                  {pluralizePositions(group.count)}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 3. Payer / Buyer Details */}
        <div className="p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#181C20]">Реквизиты покупателя</h3>
            {order.payer.isFictional && (
              <span className="text-[11px] text-[#8C96A3]">учебные</span>
            )}
          </div>

          <dl className="mt-3 space-y-2.5 text-xs">
            <div>
              <dt className="text-[#7C8794]">Плательщик</dt>
              <dd className="mt-0.5 font-semibold text-[#181C20]">{order.payer.name}</dd>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-[#7C8794]">ИНН</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[#181C20] tabular-nums">
                  <span>{order.payer.inn}</span>
                  <button
                    type="button"
                    onClick={handleCopyInn}
                    title="Скопировать ИНН"
                    className="text-[#8C96A3] hover:text-[#181C20] cursor-pointer"
                  >
                    {copiedInn ? (
                      <Check className="h-3 w-3 text-[#157347]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-[#7C8794]">КПП</dt>
                <dd className="mt-0.5 font-medium text-[#181C20] tabular-nums">
                  {order.payer.kpp}
                </dd>
              </div>
            </div>

            <div>
              <dt className="text-[#7C8794]">Адрес</dt>
              <dd className="mt-0.5 text-[#374151]">{order.payer.address}</dd>
            </div>

            <div>
              <dt className="text-[#7C8794]">Почта для документов</dt>
              <dd className="mt-0.5 text-[#374151]">{order.payer.email}</dd>
            </div>
          </dl>

          {order.payer.note && (
            <p className="mt-3.5 text-[11px] leading-snug text-[#8C96A3]">
              {order.payer.note}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
