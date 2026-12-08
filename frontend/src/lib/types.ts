export interface User {
  _id: string;
  username: string;
  email: string;
  phone?: string;
  profilePic?: string;
  balance?: number;
  role?: "user" | "trainer" | "admin";
  hedef?: string;
  tercihler?: string;
  createdAt?: string;
}

export interface Trainer {
  _id: string;
  name: string;
  bio?: string;
  specialties?: string[];
  experience?: number;
  certificates?: string[];
  imageUrl?: string;
}

export interface Product {
  _id: string;
  name: string;
  price: number;
  stock?: number;
  description?: string;
  imageUrl?: string;
}

export interface MembershipPackage {
  _id: string;
  name: string;
  description?: string;
  price: number;
  durationDays: number;
  isActive: boolean;
}

export interface Membership {
  _id: string;
  packageId?: MembershipPackage | null;
  startDate: string;
  endDate: string;
  status: "active" | "cancelled" | "expired";
  createdAt: string;
}

export interface Reservation {
  _id: string;
  trainerId?: Trainer | null;
  date: string;
  status: "pending" | "confirmed" | "cancelled";
}

export interface Purchase {
  _id: string;
  product?: Pick<Product, "_id" | "name" | "price" | "imageUrl"> | null;
  quantity: number;
  totalPrice: number;
  purchasedAt: string;
}
