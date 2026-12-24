import type { OrderItem } from '../types/order';

/**
 * Форматирует сумму из копеек в рубли без ошибок плавающей точки.
 * Если копейки равны 00 и showDecimals = false, выводит «131 786 ₽».
 */
export function formatRubFromKopecks(
  kopecks: number,
  options: { showDecimals?: boolean } = {}
): string {
  const { showDecimals = false } = options;
  const rubles = Math.floor(kopecks / 100);
  const remKopecks = Math.abs(kopecks % 100);

  const intPart = rubles.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');

  if (showDecimals || remKopecks > 0) {
    const decPart = remKopecks.toString().padStart(2, '0');
    return `${intPart},${decPart}\u00A0₽`;
  }

  return `${intPart}\u00A0₽`;
}

export interface ShippingGroup {
  eta: string;
  count: number;
  isPending: boolean;
}

/**
 * Группирует позиции по срокам отгрузки, чтобы покупатель сразу видел
 * ориентир по волнам поставки (например, 7 позиций за 2–3 дня, 2 за 5–7 дней).
 */
export function getShippingBreakdown(items: OrderItem[]): ShippingGroup[] {
  const map = new Map<string, { count: number; isPending: boolean }>();

  for (const item of items) {
    if (item.status === 'pending' || !item.shippingEta) {
      const key = 'Уточняется (после подбора)';
      const prev = map.get(key);
      map.set(key, { count: (prev?.count ?? 0) + 1, isPending: true });
    } else {
      const key = item.shippingEta;
      const prev = map.get(key);
      map.set(key, { count: (prev?.count ?? 0) + 1, isPending: false });
    }
  }

  return Array.from(map.entries())
    .map(([eta, info]) => ({ eta, count: info.count, isPending: info.isPending }))
    .sort((a, b) => Number(a.isPending) - Number(b.isPending));
}

export function pluralizePositions(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} позиция`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} позиции`;
  }
  return `${count} позиций`;
}
