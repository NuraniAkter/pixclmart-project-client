export type Role = "Admin" | "Seller" | "Buyer";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  status: "active" | "blocked";
  phone?: string;
  bio?: string;
  wishlist?: string[];
  createdAt?: string;
  verified?: boolean;
  stats?: {
    totalOrders: number;
    totalSpent: number;
    totalReviews: number;
    totalProducts: number;
  };
}

export interface Product {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  tags: string[];
  fileType: string;
  fileSize: string;
  regularPrice: number;
  discountPrice?: number | null;
  effectivePrice: number;
  status: "Pending" | "Approved" | "Rejected" | "Archived";
  rejectionReason?: string | null;
  sellerId: string;
  sellerName: string;
  sellerImage?: string | null;
  totalSales: number;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  reviews?: Review[];
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  productThumbnail?: string;
  buyerId: string;
  buyerName: string;
  buyerImage?: string | null;
  sellerId: string;
  rating: number;
  comment: string;
  verifiedPurchase?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  thumbnail: string;
  sellerId: string;
  sellerName: string;
  regularPrice: number;
  discountPrice?: number | null;
  price: number;
  quantity: number;
  commission: number;
  netEarning: number;
  downloadedAt?: string | null;
  downloadCount?: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus: string;
  transactionId?: string;
  createdAt: string;
  paidAt?: string | null;
}

export interface SellerApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userImage?: string | null;
  storeName: string;
  storeDescription: string;
  phone?: string;
  website?: string;
  status: "Pending" | "Approved" | "Rejected";
  adminNote?: string | null;
  createdAt: string;
  reviewedAt?: string;
}

export interface Payment {
  id: string;
  orderId: string;
  orderNumber: string;
  transactionId: string;
  buyerName: string;
  buyerEmail: string;
  paymentGateway: string;
  amount: number;
  currency: string;
  status: string;
  validationDate: string;
  gatewayDetails?: Record<string, unknown>;
}

export interface Category {
  name: string;
  count: number;
}

export interface Meta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface HomeData {
  featured: Product[];
  trending: Product[];
  recent: Product[];
  bestSellers: Product[];
  creators: {
    id: string;
    name: string;
    image?: string | null;
    bio?: string;
    productCount: number;
  }[];
  reviews: {
    id: string;
    reviewerName: string;
    reviewerImage?: string | null;
    rating: number;
    comment: string;
    createdAt: string;
    product: { id: string; name: string; thumbnail?: string | null };
  }[];
  categories: Category[];
  fileTypes: string[];
  stats: {
    totalProducts: number;
    totalCreators: number;
    paidOrders: number;
  };
}

export interface Recommendation extends Product {
  reason: string;
}
