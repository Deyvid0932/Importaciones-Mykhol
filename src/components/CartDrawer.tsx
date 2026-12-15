import { CheckCircle2, MessageCircle, Minus, Plus, Tag, Trash2, X } from 'lucide-react';
import { WHOLESALE_MIN_UNITS } from '../config';
import type { CartItem } from '../types/catalog';
import { formatSoles, getAppliedPrice, isProductWholesale } from '../utils/whatsapp';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  productQuantities: Record<string, number>;
  totalUnits: number;
  totalAmount: number;
  savings: number;
  onClose: () => void;
  onIncrement: (key: string) => void;
  onDecrement: (key: string) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
  onProceedToWhatsApp: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  productQuantities,
  totalUnits,
  totalAmount,
  savings,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
  onClearCart,
  onProceedToWhatsApp,
}: CartDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resumen de tu pedido"
      className="fixed inset-0 z-50 flex items-end md:items-stretch justify-center md:justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg md:max-w-md bg-white rounded-t-3xl md:rounded-none md:rounded-l-3xl max-h-[85vh] md:max-h-full md:h-full flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle (mobile only) */}
        <div className="flex justify-center pt-2.5 pb-1 md:hidden">
          <span className="w-10 h-1 rounded-full bg-neutral-200" />
        </div>

        {/* Drawer Header */}
        <div className="px-4 py-2.5 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-[#1A0B14]">
              Tu pedido ({totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'})
            </h2>
            <p className="text-xs text-neutral-500">
              Revisa o ajusta colores y cantidades
            </p>
          </div>
          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-semibold text-neutral-400 hover:text-red-600 px-2 py-1 rounded-lg transition-colors cursor-pointer"
              >
                Vaciar
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar resumen"
              className="p-1.5 rounded-full text-neutral-500 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Per-Model Wholesale Banner */}
        {savings > 0 ? (
          <div className="bg-emerald-50 border-b border-emerald-100 px-4 py-2 text-xs font-bold text-emerald-700 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Descuento mayorista aplicado
            </span>
            <span>Ahorras {formatSoles(savings)}</span>
          </div>
        ) : (
          <div className="bg-[#D81B60]/5 border-b border-[#D81B60]/10 px-4 py-2 text-xs font-semibold text-[#1A0B14] flex items-center gap-1.5">
            <Tag className="w-4 h-4 text-[#D81B60] shrink-0" />
            Lleva{' '}
            <strong className="text-[#D81B60]">
              {WHOLESALE_MIN_UNITS}+ unidades del mismo modelo
            </strong>{' '}
            para activar precio mayorista.
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {items.map((item) => {
            const productQty = productQuantities[item.productId] ?? item.quantity;
            const itemWholesale = isProductWholesale(productQty);
            const missingForModel = Math.max(0, WHOLESALE_MIN_UNITS - productQty);
            const unitPrice = getAppliedPrice(item, itemWholesale);
            const subtotal = unitPrice * item.quantity;

            return (
              <div
                key={item.key}
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F8F9FA] border border-black/[0.05]"
              >
                <div className="w-16 h-16 rounded-xl bg-[#ECEBE7] shrink-0 overflow-hidden p-1">
                  <img
                    src={item.variantImage}
                    alt={`${item.productName} - ${item.variantName}`}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-[#1A0B14] leading-snug truncate">
                      {item.productName}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemove(item.key)}
                      aria-label={`Eliminar ${item.productName} ${item.variantName}`}
                      className="text-neutral-400 hover:text-red-500 p-0.5 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: item.variantHex }}
                    />
                    <span className="text-[11px] font-medium text-neutral-600 truncate">
                      {item.variantName}
                    </span>
                    <span className="text-[11px] text-neutral-400">•</span>
                    <span className="text-[11px] font-semibold text-neutral-700">
                      {formatSoles(unitPrice)} c/u
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        itemWholesale
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-neutral-200/80 text-neutral-600'
                      }`}
                    >
                      {itemWholesale ? 'Mayorista' : 'Unidad'}
                    </span>
                  </div>

                  {!itemWholesale && (
                    <p className="mt-1 text-[10px] font-semibold text-[#D81B60]">
                      Agrega {missingForModel} más de este modelo para precio mayorista ({formatSoles(item.priceWholesale)})
                    </p>
                  )}

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 bg-white border border-neutral-200 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => onDecrement(item.key)}
                        aria-label="Restar unidad"
                        className="w-6 h-6 rounded-md hover:bg-neutral-100 flex items-center justify-center text-[#1A0B14] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-extrabold w-5 text-center tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onIncrement(item.key)}
                        aria-label="Sumar unidad"
                        className="w-6 h-6 rounded-md bg-[#D81B60] text-white hover:bg-[#B81450] flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-extrabold text-[#1A0B14] tabular-nums">
                      {formatSoles(subtotal)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-neutral-100 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-neutral-600">
              Total estimado
            </span>
            <span className="text-xl font-extrabold text-[#1A0B14] tabular-nums">
              {formatSoles(totalAmount)}
            </span>
          </div>

          <button
            type="button"
            onClick={onProceedToWhatsApp}
            className="w-full h-12 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] active:scale-[0.99] text-white font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 shadow-md shadow-[#25D366]/30 transition-all cursor-pointer"
          >
            <MessageCircle className="w-5 h-5 fill-white" />
            PEDIR POR WHATSAPP
          </button>
        </div>
      </div>
    </div>
  );
}
