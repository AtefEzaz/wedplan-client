export type Role = "admin" | "vendor" | "customer";
export type ServiceStatus = "pending" | "approved" | "rejected";
export type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  isBlocked?: boolean;
  businessName?: string | null;
  subscriptionPlan?: string | null;
}

export interface VendorInfo {
  _id: string;
  name: string;
  businessName?: string;
  image?: string;
  email?: string;
  isPremium?: boolean;
}

export interface Service {
  _id: string;
  vendorId: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ServiceStatus;
  isActive: boolean;
  createdAt: string;
  vendor?: VendorInfo | null;
}

export interface Booking {
  _id: string;
  serviceId: string;
  vendorId: string;
  customerId: string;
  serviceName: string;
  serviceImage?: string;
  eventDate: string;
  eventLocation: string;
  message?: string;
  status: BookingStatus;
  createdAt: string;
  customer?: {
    _id: string;
    name: string;
    email: string;
    image?: string;
  } | null;
  vendor?: VendorInfo | null;
}

export interface Transaction {
  _id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  status: "paid" | "failed";
  stripeSessionId?: string;
  stripeInvoiceId?: string;
  stripeSubscriptionId?: string;
  createdAt: string;
  vendor?: {
    name: string;
    email: string;
    businessName?: string;
    image?: string;
  } | null;
}

export interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  isBlocked?: boolean;
  businessName?: string;
  subscriptionPlan?: string;
  createdAt?: string;
  stats?: { services: number; bookings: number };
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface Me {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  businessName?: string;
  subscriptionPlan: string;
  subscriptionExpiresAt: string | null;
  subscriptionCancelAtPeriodEnd: boolean;
  isPremium: boolean;
}
