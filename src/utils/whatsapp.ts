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
  const divider = '────────────────────';

  const deliveryLine =
    customer.deliveryMethod !== 'Recojo en tienda' && customer.location.trim()
      ? `${customer.deliveryMethod} — ${customer.location.trim()}`
      : customer.deliveryMethod;

  let wholesaleCount = 0;
  const detailLines: string[] = [];

  for (const item of items) {
    const productQty = productQuantities[item.productId] ?? item.quantity;
    const itemWholesale = isProductWholesale(productQty);
    if (itemWholesale) wholesaleCount += 1;

    const unitPrice = getAppliedPrice(item, itemWholesale);
    const subtotal = unitPrice * item.quantity;
    const tariffLabel = itemWholesale ? 'Mayorista' : 'Unidad';

    detailLines.push(
      `▪️ *${item.quantity}x ${item.productName}* _(${item.variantName})_`,
      `   └ ${formatSoles(unitPrice)} c/u (${tariffLabel}) → *${formatSoles(subtotal)}*`,
    );
  }

  const tariffSummary =
    wholesaleCount === items.length
      ? ' _(Precio por mayor)_'
      : wholesaleCount > 0
        ? ' _(Mayorista + Unidad)_'
        : ' _(Precio por unidad)_';

  const lines: string[] = [
    `✨ *NUEVO PEDIDO — ${STORE_INFO.name.toUpperCase()}* ✨`,
    '',
    '¡Hola! 👋 Quisiera confirmar el siguiente pedido desde su catálogo web:',
    '',
    '🛍️ *DETALLE DEL PEDIDO:*',
    ...detailLines,
    '',
    divider,
    `📦 *Total de unidades:* ${totalUnits} und.${tariffSummary}`,
    `💰 *TOTAL A PAGAR: ${formatSoles(totalAmount)}*`,
    divider,
    '',
    `👤 *Cliente:* ${customer.name.trim()}`,
    `🚚 *Entrega:* ${deliveryLine}`,
    '',
    '¿Me confirman stock y los datos de Yape/cuenta para realizar el pago? 🙌',
  ];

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
