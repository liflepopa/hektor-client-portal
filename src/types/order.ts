export type ItemStatus = 'matched' | 'pending';

export interface OrderPayer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface OrderInvoice {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
  /** Marked true only for simulated items in non-default demo scenarios */
  isSimulatedMatch?: boolean;
}

export interface OrderData {
  number: string;
  paymentStatus: 'unpaid' | 'partial' | 'paid' | 'not_invoiced';
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: OrderPayer;
  invoice: OrderInvoice;
  items: OrderItem[];
  processingNote: string;
}

/**
 * Независимый трек обработки заявки глазами покупателя.
 * Отделён от статуса оплаты, чтобы клиент понимал и этап подбора/логистики,
 * и финансовое состояние счёта без смешения понятий.
 */
export type ProcessingStage =
  | 'received'
  | 'matching'
  | 'offer_ready'
  | 'fulfillment'
  | 'completed';

export type PaymentStage =
  | 'not_invoiced'
  | 'unpaid'
  | 'partial'
  | 'paid';

export type DemoScenarioId =
  | 'matching_base'
  | 'received'
  | 'offer_ready'
  | 'paid_fulfillment'
  | 'completed';

export interface BuyerActionGuidance {
  required: boolean;
  badgeText: string;
  nowTitle: string;
  nowDescription: string;
  nextStep: string;
  actionHint: string;
}

export interface DemoScenario {
  id: DemoScenarioId;
  shortLabel: string;
  description: string;
  isBaseData: boolean;
  processingStage: ProcessingStage;
  paymentStage: PaymentStage;
  invoiceAvailable: boolean;
  invoiceLabel: string;
  guidance: BuyerActionGuidance;
  order: OrderData;
}
