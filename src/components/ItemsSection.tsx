import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { OrderItem } from '../types/order';
import { formatRubFromKopecks } from '../utils/format';

interface ItemsSectionProps {
  items: OrderItem[];
}

type FilterMode = 'all' | 'matched' | 'pending';

export function ItemsSection({ items }: ItemsSectionProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');

  const matchedCount = useMemo(
    () => items.filter((item) => item.status === 'matched').length,
    [items]
  );
  const pendingCount = items.length - matchedCount;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'matched' && item.status !== 'matched') return false;
      if (filter === 'pending' && item.status !== 'pending') return false;
      if (!q) return true;
      return (
        item.clientName.toLowerCase().includes(q) ||
        (item.supplierName?.toLowerCase().includes(q) ?? false) ||
        (item.supplierSku?.toLowerCase().includes(q) ?? false) ||
        String(item.id) === q
      );
    });
  }, [items, filter, query]);

  return (
    <section className="border-t border-[#E2E6EC]">
      {/* Section Header & Filter Toolbar */}
      <div className="px-5 pt-6 pb-4 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#181C20]">Состав заявки</h2>
            <p className="mt-0.5 text-xs text-[#64707D]">
              Верхняя строка — ваше наименование, ниже — подобранный товар поставщика
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C96A3]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию или артикулу"
              className="w-full rounded-md border border-[#D8DEE6] bg-white py-1.5 pl-8 pr-3 text-xs text-[#181C20] placeholder:text-[#8C96A3] focus:border-[#0B5ED7] focus:outline-none"
            />
          </div>

          <div className="inline-flex shrink-0 rounded-md border border-[#E2E6EC] bg-[#F5F7FA] p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`whitespace-nowrap rounded-[5px] px-2.5 py-1 transition cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-[#181C20] shadow-2xs ring-1 ring-[#D8DEE6]'
                  : 'text-[#525E6B] hover:text-[#181C20]'
              }`}
            >
              Все ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('matched')}
              className={`whitespace-nowrap rounded-[5px] px-2.5 py-1 transition cursor-pointer ${
                filter === 'matched'
                  ? 'bg-white text-[#157347] shadow-2xs ring-1 ring-[#D8DEE6]'
                  : 'text-[#525E6B] hover:text-[#181C20]'
              }`}
            >
              Подобраны ({matchedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('pending')}
              className={`whitespace-nowrap rounded-[5px] px-2.5 py-1 transition cursor-pointer ${
                filter === 'pending'
                  ? 'bg-white text-[#9A4A06] shadow-2xs ring-1 ring-[#D8DEE6]'
                  : 'text-[#525E6B] hover:text-[#181C20]'
              }`}
            >
              В подборе ({pendingCount})
            </button>
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="px-5 py-10 text-center sm:px-8">
          <p className="text-sm font-medium text-[#181C20]">Ничего не найдено</p>
          <p className="mt-1 text-xs text-[#64707D]">
            Сбросьте фильтр или измените запрос в строке поиска.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table: Clean Specification Sheet (No Boxes Inside Rows) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-y border-[#E2E6EC] bg-[#F8F9FB] text-xs font-medium text-[#64707D]">
                  <th className="w-10 py-2.5 pl-8 pr-2">№</th>
                  <th className="py-2.5 px-3">Позиция заявки и предложение поставщика</th>
                  <th className="w-20 py-2.5 px-3 text-right">Кол-во</th>
                  <th className="w-28 py-2.5 px-3 text-right">Цена</th>
                  <th className="w-28 py-2.5 px-3 text-right">Сумма</th>
                  <th className="w-40 py-2.5 pl-3 pr-8">Отгрузка</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFF3] text-sm">
                {filteredItems.map((item) => {
                  const isPending = item.status === 'pending';

                  return (
                    <tr
                      key={item.id}
                      className={`align-top ${
                        isPending
                          ? 'bg-[#FFFBEB]/80'
                          : 'hover:bg-[#FAFBFC]'
                      }`}
                    >
                      <td
                        className={`py-4 pl-8 pr-2 text-xs font-medium tabular-nums ${
                          isPending
                            ? 'border-l-[3px] border-l-[#D97706] pl-[29px] text-[#9A4A06]'
                            : 'text-[#7C8794]'
                        }`}
                      >
                        {item.id}
                      </td>

                      <td className="py-4 px-3">
                        <div className="font-medium text-[#181C20] leading-snug">
                          {item.clientName}
                        </div>

                        {isPending ? (
                          <p className="mt-1.5 text-xs text-[#9A4A06] leading-relaxed">
                            Ожидает подбора поставщика — менеджер уточняет наличие и цену,
                            позиция не включена в текущую сумму
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-[#525E6B] leading-relaxed">
                            <span className="text-[#7C8794]">Поставщик: </span>
                            <span className="text-[#374151]">{item.supplierName}</span>
                            {item.supplierSku && (
                              <span className="ml-1.5 text-[#7C8794] tabular-nums">
                                ({item.supplierSku})
                              </span>
                            )}
                            {item.isSimulatedMatch && (
                              <span className="ml-1.5 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#0B5ED7]">
                                демо
                              </span>
                            )}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-3 text-right text-[#181C20] whitespace-nowrap tabular-nums">
                        {item.quantity} {item.unit}
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap tabular-nums">
                        {isPending || item.unitPriceKopecks === null ? (
                          <span className="text-xs font-medium text-[#9A4A06]">
                            На расчёте
                          </span>
                        ) : (
                          <span className="text-[#374151]">
                            {formatRubFromKopecks(item.unitPriceKopecks)}
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap tabular-nums">
                        {isPending || item.lineTotalKopecks === null ? (
                          <span className="text-xs font-medium text-[#9A4A06]">
                            Не оценено
                          </span>
                        ) : (
                          <span className="font-semibold text-[#181C20]">
                            {formatRubFromKopecks(item.lineTotalKopecks)}
                          </span>
                        )}
                      </td>

                      <td className="py-4 pl-3 pr-8 text-xs leading-snug">
                        {isPending || !item.shippingEta ? (
                          <span className="font-medium text-[#9A4A06]">Уточняется</span>
                        ) : (
                          <span className="text-[#525E6B]">{item.shippingEta}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile List: Clean Horizontal Hairlines */}
          <div className="divide-y divide-[#E2E6EC] border-t border-[#E2E6EC] md:hidden">
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';

              return (
                <article
                  key={item.id}
                  className={`px-5 py-4 ${
                    isPending
                      ? 'border-l-[3px] border-l-[#D97706] bg-[#FFFBEB]/80 pl-[17px]'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-[#7C8794] tabular-nums">
                      Позиция {item.id}
                    </span>
                    <span
                      className={`font-medium ${
                        isPending ? 'text-[#9A4A06]' : 'text-[#157347]'
                      }`}
                    >
                      {isPending ? 'Ожидает подбора' : 'Подобрано'}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm font-semibold text-[#181C20] leading-snug">
                    {item.clientName}
                  </p>

                  {isPending ? (
                    <p className="mt-1.5 text-xs text-[#9A4A06] leading-relaxed">
                      Менеджер подбирает поставщика и цену. Позиция не включена в текущую
                      сумму.
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-[#525E6B] leading-relaxed">
                      <span className="text-[#7C8794]">Поставщик: </span>
                      {item.supplierName}
                      {item.supplierSku && (
                        <span className="ml-1 text-[#7C8794] tabular-nums">
                          ({item.supplierSku})
                        </span>
                      )}
                    </p>
                  )}

                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-black/5 pt-2.5 text-xs">
                    <div>
                      <span className="block text-[#7C8794]">Кол-во</span>
                      <span className="mt-0.5 block font-medium text-[#181C20] tabular-nums">
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[#7C8794]">Цена</span>
                      <span className="mt-0.5 block font-medium text-[#374151] tabular-nums">
                        {isPending || item.unitPriceKopecks === null
                          ? 'На расчёте'
                          : formatRubFromKopecks(item.unitPriceKopecks)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[#7C8794]">Сумма</span>
                      <span
                        className={`mt-0.5 block font-semibold tabular-nums ${
                          isPending ? 'text-[#9A4A06]' : 'text-[#181C20]'
                        }`}
                      >
                        {isPending || item.lineTotalKopecks === null
                          ? 'Не оценено'
                          : formatRubFromKopecks(item.lineTotalKopecks)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-xs text-[#64707D]">
                    Отгрузка:{' '}
                    <span className={isPending ? 'font-medium text-[#9A4A06]' : 'text-[#374151]'}>
                      {isPending || !item.shippingEta ? 'уточняется' : item.shippingEta}
                    </span>
                  </p>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
