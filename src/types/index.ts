import type { OrderStatus, UserRole } from "@/lib/order-status";

export interface ProductDTO {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  isFeatured?: boolean;
  salesCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock?: number;
}

export interface WishlistItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  brand: string;
  category: string;
  stock: number;
  variants: string[];
}

export interface ShippingAddressDTO {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemDTO {
  product: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
}

export interface StatusHistoryEntryDTO {
  status: OrderStatus;
  reason?: string;
  changedBy?: string;
  changedByRole?: UserRole;
  timestamp: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  user: {
    _id: string;
    name: string;
    email: string;
  } | string;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: StatusHistoryEntryDTO[];
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  _id: string;
  product: string;
  user: {
    _id: string;
    name: string;
    image?: string;
  };
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserSummaryDTO {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  createdAt: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
