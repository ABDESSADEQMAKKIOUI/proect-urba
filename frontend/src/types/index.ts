export interface OrderLine {
  id?: number;
  orderId?: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  weightKg: number;
  stockAvailable: boolean;
  stockQuantity?: number;
}

export interface Order {
  id: number;
  reference: string;
  clientId: number;
  clientEmail: string;
  status: 'Draft' | 'Validated' | 'InProgress' | 'Shipped' | 'Cancelled';
  totalAmount: number;
  marginPercent: number;
  transportCost: number;
  sellingPrice: number;
  currency: string;
  orderDate: string;
  trackingNumber?: string;
  carrier?: string;
  lines: OrderLine[];
}

export interface CreateOrderDto {
  clientId: number;
  clientEmail: string;
  currency?: string;
  marginPercent?: number;
  lines: Omit<OrderLine, 'id' | 'orderId'>[];
}

export interface Client {
  id: number;
  nom: string;
  email: string;
  telephone?: string;
  pays?: string;
  createdAt: string;
}

export interface CreateClientDto {
  nom: string;
  email: string;
  telephone?: string;
  pays?: string;
}

export interface Document {
  id: number;
  orderId: number;
  typeDocument: 'Invoice' | 'CustomsDeclaration' | 'ProformaInvoice' | 'PackingList' | 'OriginCertificate';
  filePath: string;
  generatedAt: string;
}

export interface TransportQuote {
  carrier: string;
  priceEur: number;
  estimatedDays: number;
}

export interface RegisterUserDto {
  email: string;
  password: string;
  role: 'Admin' | 'Exporter';
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}
