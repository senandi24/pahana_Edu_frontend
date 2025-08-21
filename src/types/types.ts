// types/index.ts - Updated to match your existing structure
export const UserRole = {
  ADMIN: 'ADMIN',
  CASHIER: 'CASHIER',
  CUSTOMER: 'CUSTOMER'
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export interface User {
  userId: number;
  name: string;
  email: string;
  nic: string;
  phoneNumber: string;
  role: UserRole;
}

export interface RegisterData {
  name: string;
  password: string;
  email: string;
  nic: string;
  phoneNumber: string;
  role: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Item {
  id: number;
  code: string;
  name: string;
  price: number;
  quantity: number;
  image?: Uint8Array | string; // Can be byte array or base64
  discountRate?: number;
  category: Category;
}




export interface BillSummary {
  billId: number;
  billNumber: string;
  customerName: string;
  cashierName: string;
  finalAmount: number;
  billDate: string;
  itemCount: number;
}

export interface PaginatedBillsResponse {
  bills: BillSummary[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  size: number;
}

export interface CustomerBillsResponse {
  customerId: number;
  bills: BillSummary[];
  totalBills: number;
}

// Form data interfaces
export interface AddItemFormData {
  code: string;
  name: string;
  price: string;
  quantity: string;
  categoryId: string;
  image: File;
}

interface Bill {
  billId: number;
  billNumber: string;
  customerName: string;
  cashierName: string;
  finalAmount: number;
  billDate: string;
  itemCount: number;
}

interface BillItem {
  id: number;
  item: {
    id: number;
    name: string;
    code: string;
    price: number;
  };
  quantity: number;
  unitPrice: number;
  itemDiscount: number;
  totalPrice: number;
}

interface DetailedBill {
  id: number;
  billNumber: string;
  customer: {
    id: number;
    name: string;
    email: string;
  };
  cashier: {
    id: number;
    name: string;
  };
  billDate: string;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  billItems: BillItem[];
}

interface Customer {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
}


interface ManageBillsProps {
  user: User;
}