import { STORE_INFO, WHOLESALE_MIN_UNITS, WHATSAPP_NUMBER } from '../config';
import type { CartItem, CustomerOrderInfo } from '../types/catalog';

export function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

export function isProductWholesale(productTotalQuantity: number): boolean {
  return productTotalQuantity >= WHOLESALE_MIN_UNITS;
}

export function getAppliedPrice(item: CartItem, isWholesale: boolean): number {
  return isWholesale ? item.priceWholesale : item.priceUnit;
}

export function buildWhatsAppMessage(params: {
  items: CartItem[];
  productQuantities: Record<string, number>;
  totalUnits: number;
  totalAmount: number;
  customer: CustomerOrderInfo;
}): string {
  const { items, productQuantities, totalUnits, totalAmount, customer } = params;

  const lines: string[] = [
    `🛍️ *NUEVO PEDIDO — ${STORE_INFO.name.toUpperCase()}*`,
    '',
    `👤 *Cliente:* ${customer.name.trim()}`,
    `🚚 *Entrega:* ${customer.deliveryMethod}`,
  ];

  if (customer.deliveryMethod !== 'Recojo en tienda' && customer.location.trim()) {
    lines.push(`📍 *Ciudad / Distrito:* ${customer.location.trim()}`);
  }

  lines.push('', '📋 *DETALLE DEL PEDIDO:*');

  for (const item of items) {
    const productQty = productQuantities[item.productId] ?? item.quantity;
    const itemWholesale = isProductWholesale(productQty);
    const unitPrice = getAppliedPrice(item, itemWholesale);
    const subtotal = unitPrice * item.quantity;
    const tariffTag = itemWholesale ? 'Mayorista' : 'Unidad';

    lines.push(
      `• *${item.quantity}x* ${item.productName} _(${item.variantName})_ — ${formatSoles(unitPrice)} c/u [${tariffTag}] = *${formatSoles(subtotal)}*`,
    );
  }

  lines.push(
    '',
    `📦 *Total de unidades:* ${totalUnits} ${totalUnits === 1 ? 'unidad' : 'unidades'}`,
    `💰 *TOTAL A PAGAR:* *${formatSoles(totalAmount)}*`,
    '',
    'Quedo atento(a) para confirmar stock y coordinar el pago. ¡Gracias! 🙌',
  );

  return lines.join('\n');
}

export function buildWhatsAppUrl(params: {
  items: CartItem[];
  productQuantities: Record<string, number>;
  totalUnits: number;
  totalAmount: number;
  customer: CustomerOrderInfo;
}): string {
  const message = buildWhatsAppMessage(params);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
