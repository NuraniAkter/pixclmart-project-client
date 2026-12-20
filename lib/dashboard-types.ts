import type { Order } from "@/lib/types";

export interface BuyerDashboardData {
  stats: {
    totalPurchases: number;
    totalAmountSpent: number;
    downloadableProducts: number;
    totalReviews: number;
  };
  recentPurchases: Order[];
  recentDownloads: {
    productId: string;
    name: string;
    thumbnail: string;
    downloadedAt: string;
    downloadCount: number;
    orderId: string;
    orderNumber: string;
  }[];
  monthlySpending: { month: string; spent: number; orders: number }[];
}

export interface SellerDashboardData {
  stats: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    archivedProducts: number;
    totalSales: number;
    grossSales: number;
    estimatedEarnings: number;
    platformCommission: number;
    averageRating: number;
    totalReviews: number;
  };
  statusDistribution: { status: string; count: number }[];
  monthlyStats: {
    month: string;
    gross: number;
    sales: number;
    netEarnings: number;
  }[];
  bestSellers: {
    id: string;
    name: string;
    thumbnail: string;
    totalSales: number;
    rating: number;
    reviewCount: number;
    effectivePrice: number;
    status: string;
    revenue: number;
  }[];
}

export interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalAdmins: number;
    totalProducts: number;
    pendingApprovals: number;
    totalOrders: number;
    paidOrders: number;
    verifiedGrossRevenue: number;
  };
  roleDistribution: { role: string; count: number }[];
  monthlyStats: {
    month: string;
    revenue: number;
    orders: number;
    unitsSold: number;
  }[];
  registrations: { month: string; users: number }[];
  categoryDistribution: { category: string; count: number }[];
}

export interface SellerSaleRow {
  orderId: string;
  orderNumber: string;
  productId: string;
  productName: string;
  productThumbnail: string;
  buyerName: string;
  buyerEmail: string;
  purchaseDate: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
  paymentStatus: string;
}

export interface SellerEarningsData {
  totals: {
    grossSales: number;
    platformCommission: number;
    netEarnings: number;
  };
  history: {
    id: string;
    orderId: string;
    orderNumber: string;
    buyerName: string;
    date: string;
    productName: string;
    productId: string;
    quantity: number;
    gross: number;
    commission: number;
    netEarnings: number;
  }[];
}
