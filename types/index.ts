export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type BookingFormData = {
  customerName: string;
  mobile: string;
  address: string;
  landmark: string;
  scrapTypes: string[];
  estimatedWeight: string;
  preferredDate: string;
  timeSlot: string;
  notes: string;
};

export type BookingStatus = 
  'pending' | 'confirmed' | 'assigned' | 
  'on_the_way' | 'collected' | 'completed' | 'cancelled'

export interface Booking {
  id: string
  booking_id: string
  customer_name: string
  mobile: string
  address: string
  landmark?: string
  scrap_types: string[]
  estimated_weight_kg?: number
  preferred_date: string
  preferred_time_slot: string
  notes?: string
  photo_urls?: string[]
  status: BookingStatus
  assigned_staff?: string
  created_at: string
}

export interface ScrapRate {
  id: string
  category_id: string
  rate_per_kg: number
  categories: {
    name: string
    slug: string
    icon_name: string
  }
}

export interface InvoiceItem {
  id?: string
  particular: string
  category_id: string
  weight_kg: number
  rate_per_kg: number
  subtotal: number
}

export interface Invoice {
  id: string
  invoice_number: string
  customer_name: string
  customer_mobile: string
  items: InvoiceItem[]
  subtotal: number
  transport_charge: number
  extra_charge: number
  discount: number
  total_amount: number
  total_weight_kg: number
  created_at: string
}