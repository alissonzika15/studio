export type Operator = {
  number: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  code: string;
  price: number;
  stock: number;
  imageUrl?: string;
  imageHint?: string;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export type Sale = {
  id: string;
  operatorName: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'Dinheiro' | 'Cartão' | 'PIX';
  change: number;
  amountReceived: number;
  timestamp: string;
};

export type Withdrawal = {
  id: string;
  amount: number;
  description: string;
  timestamp: string;
};

export type Section = 'sales' | 'products' | 'history' | 'cash-drawer' | 'operators';
