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

  // Group items by productId so multiple colors stay compact on one line
  const grouped = new Map<
    string,
    {
      productName: string;
      totalQty: number;
      unitPrice: number;
      isWholesale: boolean;
      variants: { name: string; qty: number }[];
    }
  >();

  for (const item of items) {
    const productQty = productQuantities[item.productId] ?? item.quantity;
    const itemWholesale = isProductWholesale(productQty);
    const unitPrice = getAppliedPrice(item, itemWholesale);

    const existing = grouped.get(item.productId);
    if (existing) {
      existing.totalQty += item.quantity;
      existing.variants.push({ name: item.variantName, qty: item.quantity });
    } else {
      grouped.set(item.productId, {
        productName: item.productName,
        totalQty: item.quantity,
        unitPrice,
        isWholesale: itemWholesale,
        variants: [{ name: item.variantName, qty: item.quantity }],
      });
    }
  }

  let wholesaleModels = 0;
  const detailLines: string[] = [];

  for (const group of grouped.values()) {
    if (group.isWholesale) wholesaleModels += 1;
    const subtotal = group.unitPrice * group.totalQty;
    const tariffTag = group.isWholesale ? 'x mayor' : 'c/u';

    if (group.variants.length === 1) {
      detailLines.push(
        `▪️ *${group.totalQty}x ${group.productName}* (${group.variants[0].name}, ${formatSoles(group.unitPrice)} ${tariffTag}) → *${formatSoles(subtotal)}*`,
      );
    } else {
      const colorsSummary = group.variants
        .map((v) => `${v.qty} ${v.name}`)
        .join(', ');
      detailLines.push(
        `▪️ *${group.totalQty}x ${group.productName}* (${formatSoles(group.unitPrice)} ${tariffTag}) → *${formatSoles(subtotal)}*`,
        `   _Colores:_ ${colorsSummary}`,
      );
    }
  }

  const totalModels = grouped.size;
  const tariffSummary =
    wholesaleModels === totalModels
      ? ' _(Precio por mayor)_'
      : wholesaleModels > 0
        ? ' _(Mayorista + Unidad)_'
        : ' _(Precio por unidad)_';

  const lines: string[] = [
    `✨ *NUEVO PEDIDO — ${STORE_INFO.name.toUpperCase()}* ✨`,
    '',
    '¡Hola! 👋 Quisiera confirmar el siguiente pedido:',
    '',
    '🛍️ *DETALLE DEL PEDIDO:*',
    ...detailLines,
    '',
    divider,
    `📦 *Total:* ${totalUnits} und.${tariffSummary}`,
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
