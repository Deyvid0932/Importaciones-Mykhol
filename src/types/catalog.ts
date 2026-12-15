export type ProductCategory = 'Carteras' | 'Mochilas' | 'Ofertas';

export type CategoryFilter =
  | 'Todos'
  | 'Más Vendidos'
  | 'Carteras'
  | 'Mochilas'
  | 'Ofertas';

export interface ColorVariant {
  name: string;
  hex: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  priceWholesale: number;
  priceUnit: number;
  image: string;
  bestSeller?: boolean;
  variants: ColorVariant[];
}

export interface CartItem {
  key: string; // `${productId}-${variantName}`
  productId: string;
  productName: string;
  variantName: string;
  variantHex: string;
  variantImage: string;
  priceWholesale: number;
  priceUnit: number;
  quantity: number;
}

export type DeliveryMethod =
  | 'Recojo en tienda'
  | 'Delivery Lima'
  | 'Marvisur'
  | 'Shalom'
  | 'Otra agencia';

export interface CustomerOrderInfo {
  name: string;
  deliveryMethod: DeliveryMethod;
  location: string;
}
