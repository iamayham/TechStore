export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAt: number | null;
  images: string[];
  stock: number;
  featured: boolean;
  bestSeller: boolean;
  rating: number;
  reviewCount: number;
  specs: Record<string, string> | null;
  categoryId: string;
  category?: Category;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  createdAt?: string;
  updatedAt?: string;
  _count?: { products: number };
}

export interface CartItem {
  id: string;
  quantity: number;
  product: Product;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  avatar: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  zipCode: string | null;
  createdAt: string;
  /** Public demo account (see /api/auth/demo). */
  demo?: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  shippingName: string;
  shippingEmail: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingZip: string;
  createdAt: string;
  items: OrderItem[];
  user?: { id: string; name: string; email: string };
}

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: Product;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: Order[];
}
