export type AdminDashboardFilters = {
  search: string;
  game: string;
  contactStatus: string;
  service: string;
  orderStatus: string;
  paymentStatus: string;
};

export type AdminDashboardData = {
  stats: {
    contacts: number;
    quotes: number;
    orders: number;
    payments: number;
  };
  filters: AdminDashboardFilters;
  contacts: Array<{
    id: string;
    name: string;
    whatsapp: string;
    game: string;
    service: string;
    status: string;
    createdAt: string;
  }>;
  quotes: Array<{
    id: string;
    createdAt: string;
    serviceKey: string;
    game: string;
    quote: {
      invalidSelection: boolean;
      steps: number;
      subtotal: number;
      discount: number;
      discountRate: number;
      total: number;
      queueLabel: string;
      currentLabel: string;
      targetLabel: string;
      couponApplied: boolean;
    };
  }>;
  orders: Array<{
    id: string;
    game: string;
    status: string;
    total: number;
    currentLabel: string;
    targetLabel: string;
    customerName: string | null;
    customerEmail: string | null;
    createdAt: string;
    userName: string | null;
    userEmail: string | null;
    paymentStatus: string | null;
  }>;
  payments: Array<{
    id: string;
    orderId: string;
    game: string;
    status: string;
    provider: string;
    amount: number;
    payerName: string;
    payerEmail: string;
    createdAt: string;
    paidAt: string | null;
  }>;
};

export const ADMIN_CONTACT_STATUS_OPTIONS = ["new", "contacted", "closed"] as const;
export const ADMIN_ORDER_STATUS_OPTIONS = ["pending", "awaiting_payment", "paid", "in_progress", "completed", "cancelled", "refunded"] as const;
export const ADMIN_PAYMENT_STATUS_OPTIONS = ["pending", "awaiting_payment", "paid", "expired", "refunded", "cancelled"] as const;
export const ADMIN_SERVICE_OPTIONS = ["Elojob", "Duojob", "Suporte", "Conta"] as const;
export const ADMIN_GAME_OPTIONS = ["League of Legends", "Valorant", "Wild Rift"] as const;
