export enum UserRole {
  ADMIN = 'admin',
  AGENT = 'agent',
  CUSTOMER = 'customer',
}

export enum ParcelStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  PICKED_UP = 'picked_up',
  IN_TRANSIT = 'in_transit',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum ParcelSize {
  SMALL = 'small',
  MEDIUM = 'medium',
  LARGE = 'large',
  EXTRA_LARGE = 'extra_large',
}

export enum ParcelType {
  DOCUMENT = 'document',
  PACKAGE = 'package',
  FRAGILE = 'fragile',
  ELECTRONICS = 'electronics',
  FOOD = 'food',
  OTHER = 'other',
}

export enum PaymentMethod {
  COD = 'cod',
  PREPAID = 'prepaid',
}
