import type { Gender } from "./config";

export type Colour = { name: string; hex: string };
export type SizeStock = { size: string; stock: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string[];
  category: string;
  categoryName: string;
  collection: string | null;
  gender: Gender;
  price: number;
  compareAt: number | null;
  colours: Colour[];
  images: string[];
  sizes: SizeStock[];
  stock: number;
  featured: boolean;
  isNew: boolean;
  bestSeller: boolean;
  active: boolean;
  createdAt: string;
};

export type Category = { slug: string; name: string; parent: string | null; position: number };
export type CategoryNode = Category & { children: CategoryNode[] };

export type CartLine = { productId: string; size: string; colour: string; quantity: number };

export type OrderStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refunded";
export type PaymentMethod = "cash_on_delivery" | "momo_on_delivery" | "paystack";

export type OrderItem = {
  id: number;
  product_id: string | null;
  name: string;
  image: string;
  size: string;
  colour: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  number: string;
  access_token: string;
  user_id: string | null;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  region: string;
  country: string;
  note: string;
  currency: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
};

export type Zone = {
  id: string;
  country: string;
  name: string;
  fee: number;
  estimate: string;
  active: number;
  position: number;
};

export type FormState = { ok?: boolean; error?: string; fields?: Record<string, string> } | null;

export type MenuCard = { href: string; name: string; image: string | undefined; position?: string; price?: number; compareAt?: number | null };
export type MenuPreview = { links: { href: string; label: string }[]; cards: MenuCard[] };
