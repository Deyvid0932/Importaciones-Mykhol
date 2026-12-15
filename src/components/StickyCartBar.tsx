import { CheckCircle2, ChevronUp, MessageCircle, ShoppingBag, Tag } from 'lucide-react';
import { WHOLESALE_MIN_UNITS } from '../config';
import { formatSoles } from '../utils/whatsapp';

interface StickyCartBarProps {
  totalUnits: number;
  totalAmount: number;
  savings: number;
  wholesaleModelsCount: number;
  totalModelsCount: number;
  onOpenSummary: () => void;
  onOpenCheckout: () => void;
}

export function StickyCartBar({
  totalUnits,
  totalAmount,
  savings,
  wholesaleModelsCount,
  totalModelsCount,
  onOpenSummary,
  onOpenCheckout,
}: StickyCartBarProps) {
  if (totalUnits === 0) return null;

  const hasAnyWholesale = wholesaleModelsCount > 0;
  const allWholesale = hasAnyWholesale && wholesaleModelsCount === totalModelsCount;

  return (
    <div className="fixed bottom-0 md:bottom-5 left-0 right-0 z-40 flex justify-center md:px-6 pointer-events-none">
      <div className="w-full md:max-w-2xl pointer-events-auto md:rounded-2xl md:border md:border-black/10 overflow-hidden shadow-[0_-8px_30px_rgba(26,11,20,0.16)] md:shadow-[0_12px_40px_rgba(26,11,20,0.22)]">
        {/* Per-Product Wholesale Status Strip */}
        {hasAnyWholesale ? (
          <div className="bg-emerald-600 text-white px-4 sm:px-5 py-1.5 text-[11px] sm:text-xs font-bold flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {allWholesale
                ? '¡Precio mayorista activo!'
                : `Mayorista activo en ${wholesaleModelsCount} de ${totalModelsCount} modelos`}
            </span>
            {savings > 0 && (
              <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] shrink-0">
                Ahorras {formatSoles(savings)}
              </span>
            )}
          </div>
        ) : (
          <div className="bg-[#1A0B14] text-white px-4 sm:px-5 py-1.5 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 text-center">
            <Tag className="w-3.5 h-3.5 text-[#F48FB1] shrink-0" />
            <span>
              Lleva{' '}
              <strong className="text-[#F48FB1]">
                {WHOLESALE_MIN_UNITS} unidades del mismo modelo
              </strong>{' '}
              para activar precio mayorista
            </span>
          </div>
        )}

        {/* Main Bar */}
        <div className="bg-white border-t border-black/5 px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
          {/* Summary Trigger */}
          <button
            type="button"
            onClick={onOpenSummary}
            className="flex items-center gap-3 text-left group cursor-pointer min-w-0"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1A0B14]/5 group-hover:bg-[#D81B60]/10 flex items-center justify-center shrink-0 transition-colors">
              <ShoppingBag className="w-5 h-5 text-[#1A0B14] group-hover:text-[#D81B60] transition-colors" />
              <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#D81B60] text-white text-[10px] font-extrabold flex items-center justify-center">
                {totalUnits}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[11px] sm:text-xs text-neutral-500 font-semibold">
                <span>
                  {totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'}
                </span>
                <span>•</span>
                <span className="inline-flex items-center text-[#D81B60] font-bold">
                  Ver pedido
                  <ChevronUp className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-[#1A0B14] leading-tight tabular-nums">
                {formatSoles(totalAmount)}
              </p>
            </div>
          </button>

          {/* Primary WhatsApp CTA */}
          <button
            type="button"
            onClick={onOpenCheckout}
            className="shrink-0 h-11 sm:h-12 px-4 sm:px-6 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 shadow-md shadow-[#25D366]/30 transition-all cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
            <span>PEDIR POR WHATSAPP</span>
          </button>
        </div>
      </div>
    </div>
  );
}
