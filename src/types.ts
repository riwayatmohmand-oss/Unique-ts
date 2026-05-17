export type OrderStatus = 'pending' | 'completed' | 'delivered';

export interface Measurements {
  length: string;
  width: string;
  shoulder: string;
  sleeves: string;
  chest: string;
  shalwar: string;
  painsa: string;
  munda: string;
  side: string;
  cuffMeasurement: string;
  collarMeasurement: string;
}

export interface StylePreferences {
  collar: string;
  daman: string;
  cuff: string;
  patti: string;
  pockets: string;
}

export interface Order {
  id: string;
  invoiceNumber?: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  measurements: Measurements;
  style: StylePreferences;
  notes: string;
  totalAmount: number;
  advancePaid: number;
  dueDate: string; // ISO format date string representing YYYY-MM-DD
  status: OrderStatus;
  createdAt: number;
}
