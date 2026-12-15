import { useState } from 'react';
import { CheckCircle2, Crown, Minus, Plus } from 'lucide-react';
import { WHOLESALE_MIN_UNITS } from '../config';
import type { ColorVariant, Product } from '../types/catalog';
import { formatSoles } from '../utils/whatsapp';

interface ProductCardProps {
  product: Product;
  isWholesaleActive: boolean;
  getVariantQuantity: (productId: string, variantName: string) => number;
  getProductTotalQuantity: (productId: string) => number;
  onAdd: (product: Product, variant: ColorVariant) => void;
  onDecrement: (productId: string, variantName: string) => void;
}

export function ProductCard({
  product,
  isWholesaleActive,
  getVariantQuantity,
  getProductTotalQuantity,
  onAdd,
  onDecrement,
}: ProductCardProps) {
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const activeVariant = product.variants[selectedVariantIndex] ?? product.variants[0];

  const activeQuantity = getVariantQuantity(product.id, activeVariant.name);
  const productTotalQty = getProductTotalQuantity(product.id);

  return (
    <article className="bg-white rounded-2xl border border-black/[0.06] shadow-sm overflow-hidden flex flex-col transition-all duration-200 hover:shadow-md md:hover:-translate-y-0.5">
      {/* Product Image Area */}
      <div className="relative aspect-square w-full bg-[#ECEBE7] overflow-hidden">
        <img
          src={activeVariant.image}
          alt={`${product.name} - ${activeVariant.name}`}
          loading="lazy"
          className="w-full h-full object-contain p-2.5 sm:p-3 transition-opacity duration-200"
        />

        {/* Best Seller Badge — Metallic Gold */}
        {product.bestSeller && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#B8860B] via-[#F7DF8D] to-[#C8962E] text-[#2B1700] border border-[#FFF4C2] text-[10px] sm:text-[11px] font-extrabold tracking-wide px-2.5 py-0.5 shadow-[0_3px_12px_rgba(184,134,11,0.5)]">
            <Crown className="w-3 h-3 fill-[#2B1700] text-[#2B1700] shrink-0" />
            Más Vendido
          </span>
        )}

        {/* Offer Badge */}
        {product.category === 'Ofertas' && !product.bestSeller && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center rounded-full bg-[#1A0B14] text-white text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 shadow-sm">
            Oferta
          </span>
        )}

        {/* Total Units in Cart Indicator for multi-color clarity */}
        {productTotalQty > 0 && (
          <span
            title={`${productTotalQty} unidad(es) de este modelo en el carrito`}
            className="absolute top-2.5 right-2.5 min-w-[24px] h-[24px] px-1.5 rounded-full bg-[#1A0B14] text-white text-[11px] font-extrabold flex items-center justify-center shadow"
          >
            {productTotalQty}
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          {/* Color Swatches */}
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 mb-2">
            {product.variants.map((variant, index) => {
              const isSelected = index === selectedVariantIndex;
              const variantQty = getVariantQuantity(product.id, variant.name);

              return (
                <button
                  key={variant.name}
                  type="button"
                  onClick={() => setSelectedVariantIndex(index)}
                  aria-label={`Color ${variant.name}`}
                  title={variant.name}
                  className={`relative w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-black/15 transition-transform cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-[#D81B60] ring-offset-1 scale-110'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: variant.hex }}
                >
                  {variantQty > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#25D366] border border-white" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Color Name */}
          <p className="text-[11px] sm:text-xs text-neutral-500 font-medium truncate">
            Color:{' '}
            <span className="text-[#1A0B14] font-semibold">
              {activeVariant.name}
            </span>
          </p>

          {/* Product Name */}
          <h2 className="mt-1 text-[13px] sm:text-[15px] font-bold text-[#1A0B14] leading-snug line-clamp-2 min-h-[2.3rem] sm:min-h-[2.6rem]">
            {product.name}
          </h2>

          {/* Prices */}
          <div className="mt-2 flex flex-col gap-0.5">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-base sm:text-lg font-extrabold text-[#D81B60] leading-none">
                {formatSoles(product.priceWholesale)}
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-[#D81B60] bg-[#D81B60]/10 px-1.5 py-0.5 rounded">
                x mayor
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
              Unidad:{' '}
              <span
                className={
                  isWholesaleActive
                    ? 'line-through text-neutral-400'
                    : 'text-neutral-700 font-semibold'
                }
              >
                {formatSoles(product.priceUnit)}
              </span>
            </p>

            {/* Per-product wholesale progress */}
            {productTotalQty > 0 && (
              <p
                className={`mt-1 text-[10px] sm:text-[11px] font-bold flex items-center gap-1 ${
                  isWholesaleActive ? 'text-emerald-600' : 'text-[#D81B60]'
                }`}
              >
                {isWholesaleActive ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    Precio mayorista activo
                  </>
                ) : (
                  <span>
                    Falta{WHOLESALE_MIN_UNITS - productTotalQty === 1 ? '' : 'n'}{' '}
                    {WHOLESALE_MIN_UNITS - productTotalQty} más para x mayor
                  </span>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Add / Quantity Stepper for Active Color */}
        <div className="pt-1">
          {activeQuantity === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(product, activeVariant)}
              className="w-full h-9 sm:h-10 rounded-xl bg-[#1A0B14] hover:bg-[#2F1525] active:scale-[0.98] text-white text-xs sm:text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Añadir
            </button>
          ) : (
            <div className="w-full h-9 sm:h-10 rounded-xl bg-[#D81B60]/10 border border-[#D81B60]/30 flex items-center justify-between px-1.5">
              <button
                type="button"
                onClick={() => onDecrement(product.id, activeVariant.name)}
                aria-label={`Quitar una unidad de ${product.name} ${activeVariant.name}`}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white text-[#1A0B14] hover:bg-neutral-100 active:scale-95 flex items-center justify-center shadow-xs transition-all cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              <span className="text-sm sm:text-base font-extrabold text-[#1A0B14] tabular-nums">
                {activeQuantity}
              </span>

              <button
                type="button"
                onClick={() => onAdd(product, activeVariant)}
                aria-label={`Agregar otra unidad de ${product.name} ${activeVariant.name}`}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#D81B60] text-white hover:bg-[#B81450] active:scale-95 flex items-center justify-center shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
