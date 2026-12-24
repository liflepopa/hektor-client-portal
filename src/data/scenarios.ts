import rawOrder from './order.json';
import type {
  DemoScenario,
  DemoScenarioId,
  OrderData,
  OrderItem,
  PaymentStage,
  ProcessingStage,
} from '../types/order';

const baseOrder = rawOrder as OrderData;

export interface StageMeta {
  id: ProcessingStage;
  stepNumber: number;
  title: string;
  shortTitle: string;
  description: string;
}

export const PROCESSING_STAGES: StageMeta[] = [
  {
    id: 'received',
    stepNumber: 1,
    title: 'Заявка принята',
    shortTitle: 'Принята',
    description: 'Заявка зарегистрирована в системе и передана менеджеру в работу.',
  },
  {
    id: 'matching',
    stepNumber: 2,
    title: 'Подбор поставщиков',
    shortTitle: 'Подбор',
    description: 'Сотрудники подбирают товары у поставщиков, уточняют цены и сроки отгрузки.',
  },
  {
    id: 'offer_ready',
    stepNumber: 3,
    title: 'Предложение и счёт готовы',
    shortTitle: 'Счёт готов',
    description: 'Все позиции оценены. Заявка ждёт подтверждения и оплаты покупателем.',
  },
  {
    id: 'fulfillment',
    stepNumber: 4,
    title: 'Комплектация и отгрузка',
    shortTitle: 'Отгрузка',
    description: 'Оплата поступила, товары бронируются у поставщиков и готовятся к отгрузке.',
  },
  {
    id: 'completed',
    stepNumber: 5,
    title: 'Отгружено и завершено',
    shortTitle: 'Завершено',
    description: 'Все позиции отгружены покупателю, закрывающие документы сформированы.',
  },
];

export const PAYMENT_STAGE_META: Record<
  PaymentStage,
  { label: string; description: string; tone: 'neutral' | 'amber' | 'blue' | 'emerald' }
> = {
  not_invoiced: {
    label: 'Счёт ещё не выставлен',
    description: 'Счёт появится после подбора и оценки товарных позиций.',
    tone: 'neutral',
  },
  unpaid: {
    label: 'Ожидает оплаты',
    description: 'Счёт сформирован, но оплата ещё не поступила.',
    tone: 'amber',
  },
  partial: {
    label: 'Частично оплачен',
    description: 'Оплачена часть позиций; остаток оформляется отдельным счётом или доплатой.',
    tone: 'blue',
  },
  paid: {
    label: 'Оплачено',
    description: 'Оплата подтверждена, отсчёт сроков отгрузки запущен.',
    tone: 'emerald',
  },
};

function recalcOrder(
  items: OrderItem[],
  paymentStatus: PaymentStage,
  processingNote: string
): OrderData {
  const matched = items.filter((i) => i.status === 'matched');
  const totalKopecks = matched.reduce((acc, item) => acc + (item.lineTotalKopecks ?? 0), 0);
  return {
    ...baseOrder,
    paymentStatus,
    processedCount: matched.length,
    totalCount: items.length,
    totalKopecks,
    items,
    processingNote,
  };
}

// Демо-подбор 10-й позиции для сценариев, где вся заявка уже обработана
const allMatchedItems: OrderItem[] = baseOrder.items.map((item) => {
  if (item.id !== 10) return item;
  return {
    ...item,
    supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45° (демо-подбор)',
    supplierSku: 'DEMO-010',
    unitPriceKopecks: 164000,
    lineTotalKopecks: 656000,
    shippingEta: '5-7 рабочих дней после оплаты',
    status: 'matched',
    isSimulatedMatch: true,
  };
});

// Демо-состояние, когда заявка только поступила и подбор ещё не начат
const allPendingItems: OrderItem[] = baseOrder.items.map((item) => ({
  ...item,
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
  status: 'pending',
}));

export const DEMO_SCENARIOS: Record<DemoScenarioId, DemoScenario> = {
  matching_base: {
    id: 'matching_base',
    shortLabel: 'Подбор 9/10',
    description: 'Исходные учебные данные из order.json',
    isBaseData: true,
    processingStage: 'matching',
    paymentStage: 'unpaid',
    invoiceAvailable: true,
    invoiceLabel: 'Предварительный счёт (9 из 10 поз.)',
    guidance: {
      required: false,
      badgeText: 'Действие не требуется',
      nowTitle: 'Подбираем оставшуюся позицию',
      nowDescription:
        'Подобрано 9 из 10 позиций на сумму 131 786 ₽. По позиции №10 («Тройник DN160/110 45°», 4 шт.) менеджер уточняет наличие и цену у поставщиков.',
      nextStep:
        'Как только подберём 10-ю позицию, обновим итог и пришлём финальный счёт на всю заявку.',
      actionHint:
        'Вы можете дождаться полного расчёта или уже сейчас скачать предварительный счёт по 9 готовым позициям.',
    },
    order: baseOrder,
  },
  received: {
    id: 'received',
    shortLabel: 'Принята 0/10',
    description: 'Демо: заявка только поступила в обработку',
    isBaseData: false,
    processingStage: 'received',
    paymentStage: 'not_invoiced',
    invoiceAvailable: false,
    invoiceLabel: 'Счёт появится после подбора',
    guidance: {
      required: false,
      badgeText: 'Действие не требуется',
      nowTitle: 'Заявка зарегистрирована и взята в работу',
      nowDescription:
        'Мы получили список из 10 товарных позиций и передали его менеджеру для подбора предложений поставщиков.',
      nextStep:
        'По мере подбора в таблице будут появляться товары поставщиков, цены и сроки отгрузки.',
      actionHint: 'От вас сейчас ничего не требуется — мы уведомим, когда предложение будет готово.',
    },
    order: recalcOrder(
      allPendingItems,
      'not_invoiced',
      'Демо-состояние: заявка только принята, подбор поставщиков ещё не завершён.'
    ),
  },
  offer_ready: {
    id: 'offer_ready',
    shortLabel: 'Счёт готов 10/10',
    description: 'Демо: все 10 позиций подобраны, ждём оплату',
    isBaseData: false,
    processingStage: 'offer_ready',
    paymentStage: 'unpaid',
    invoiceAvailable: true,
    invoiceLabel: 'Итоговый счёт (10 из 10 поз.)',
    guidance: {
      required: true,
      badgeText: 'Требуется действие: проверьте и оплатите счёт',
      nowTitle: 'Все 10 позиций подобраны, счёт готов к оплате',
      nowDescription:
        'Подобраны все товары, включая позицию №10 (демо-расчёт). Итоговая стоимость зафиксирована и больше не изменится.',
      nextStep:
        'После поступления оплаты мы сразу запустим комплектацию и отгрузку по срокам поставщиков.',
      actionHint: 'Проверьте соответствие позиций поставщиков и скачайте счёт для оплаты.',
    },
    order: recalcOrder(
      allMatchedItems,
      'unpaid',
      'Демо-состояние: все 10 позиций подобраны (позиция №10 смоделирована для примера). Ожидается оплата.'
    ),
  },
  paid_fulfillment: {
    id: 'paid_fulfillment',
    shortLabel: 'В отгрузке',
    description: 'Демо: счёт оплачен, идёт комплектация',
    isBaseData: false,
    processingStage: 'fulfillment',
    paymentStage: 'paid',
    invoiceAvailable: true,
    invoiceLabel: 'Оплаченный счёт (копия PDF)',
    guidance: {
      required: false,
      badgeText: 'Оплата подтверждена',
      nowTitle: 'Заказ оплачен и передан в комплектацию',
      nowDescription:
        'Средства поступили. Товары забронированы у поставщиков и готовятся к отгрузке: 7 позиций за 2–3 рабочих дня, 3 позиции за 5–7 рабочих дней.',
      nextStep:
        'Когда заказ будет готов к передаче в доставку или самовывозу, статус сменится на «Отгружено и завершено».',
      actionHint: 'Дополнительных действий не требуется. Копия счёта всегда доступна для скачивания.',
    },
    order: recalcOrder(
      allMatchedItems,
      'paid',
      'Демо-состояние: оплата получена, заказ в комплектации и отгрузке.'
    ),
  },
  completed: {
    id: 'completed',
    shortLabel: 'Завершено',
    description: 'Демо: заказ полностью отгружен',
    isBaseData: false,
    processingStage: 'completed',
    paymentStage: 'paid',
    invoiceAvailable: true,
    invoiceLabel: 'Архивный счёт (PDF)',
    guidance: {
      required: false,
      badgeText: 'Заявка закрыта',
      nowTitle: 'Все позиции отгружены, заявка завершена',
      nowDescription:
        'Поставка по заявке №853933 выполнена в полном объёме. Документы по сделке доступны в кабинете.',
      nextStep: 'При необходимости вы можете скачать копию счёта или оформить новую заявку.',
      actionHint: 'Заявка завершена — действия не требуются.',
    },
    order: recalcOrder(
      allMatchedItems,
      'paid',
      'Демо-состояние: заявка полностью выполнена и отгружена.'
    ),
  },
};

export const SCENARIO_LIST: DemoScenario[] = [
  DEMO_SCENARIOS.matching_base,
  DEMO_SCENARIOS.received,
  DEMO_SCENARIOS.offer_ready,
  DEMO_SCENARIOS.paid_fulfillment,
  DEMO_SCENARIOS.completed,
];
