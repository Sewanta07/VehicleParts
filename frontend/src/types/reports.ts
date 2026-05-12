export interface TopPart {
  partName: string;
  quantitySold: number;
  revenue: number;
}

export interface RevenueBreakdown {
  label: string;
  amount: number;
}

export interface FinancialReport {
  period: string;
  type: string;
  totalRevenue: number;
  totalInvoices: number;
  totalDiscount: number;
  topSellingParts: TopPart[];
  revenueBreakdown: RevenueBreakdown[];
}
