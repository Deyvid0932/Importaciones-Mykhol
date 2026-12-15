import { useEffect, useMemo, useState } from 'react';
import { PackageSearch, Tag } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { SearchAndFilters } from './components/SearchAndFilters';
import { StickyCartBar } from './components/StickyCartBar';
import { WhatsAppCheckoutModal } from './components/WhatsAppCheckoutModal';
import { STORE_INFO } from './config';
import { PRODUCTS } from './data/products';
import type { CartItem, CategoryFilter, ColorVariant, Product } from './types/catalog';
import { getAppliedPrice, isProductWholesale } from './utils/whatsapp';

function makeCartKey(productId: string, variantName: string): string {
  return `${productId}-${variantName}`;
}

export function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Todos');
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return PRODUCTS.filter((product) => {
      const matchesCategory =
        activeCategory === 'Todos'
          ? true
          : activeCategory === 'Más Vendidos'
            ? Boolean(product.bestSeller)
            : product.category === activeCategory;

      if (!matchesCategory) return false;
      if (!query) return true;

      const matchesName = product.name.toLowerCase().includes(query);
      const matchesVariant = product.variants.some((v) =>
        v.name.toLowerCase().includes(query),
      );
      return matchesName || matchesVariant;
    });
  }, [searchQuery, activeCategory]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);

  const totalUnits = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  useEffect(() => {
    if (totalUnits === 0) {
      setIsCartOpen(false);
      setIsCheckoutOpen(false);
    }
  }, [totalUnits]);

  const productQuantities = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const item of cartItems) {
      totals[item.productId] = (totals[item.productId] ?? 0) + item.quantity;
    }
    return totals;
  }, [cartItems]);

  const { totalAmount, savings, wholesaleModelsCount, totalModelsCount } = useMemo(() => {
    let total = 0;
    let totalAtUnit = 0;

    for (const item of cartItems) {
      const itemWholesale = isProductWholesale(productQuantities[item.productId] ?? 0);
      total += getAppliedPrice(item, itemWholesale) * item.quantity;
      totalAtUnit += item.priceUnit * item.quantity;
    }

    const modelEntries = Object.values(productQuantities);
    const wholesaleModels = modelEntries.filter((qty) => isProductWholesale(qty)).length;

    return {
      totalAmount: total,
      savings: Math.max(0, totalAtUnit - total),
      wholesaleModelsCount: wholesaleModels,
      totalModelsCount: modelEntries.length,
    };
  }, [cartItems, productQuantities]);

  const getVariantQuantity = (productId: string, variantName: string): number => {
    return cart[makeCartKey(productId, variantName)]?.quantity ?? 0;
  };

  const getProductTotalQuantity = (productId: string): number => {
    return productQuantities[productId] ?? 0;
  };

  const handleAddVariant = (product: Product, variant: ColorVariant) => {
    const key = makeCartKey(product.id, variant.name);
    setCart((prev) => {
      const existing = prev[key];
      if (existing) {
        return {
          ...prev,
          [key]: { ...existing, quantity: existing.quantity + 1 },
        };
      }
      return {
        ...prev,
        [key]: {
          key,
          productId: product.id,
          productName: product.name,
          variantName: variant.name,
          variantHex: variant.hex,
          variantImage: variant.image,
          priceWholesale: product.priceWholesale,
          priceUnit: product.priceUnit,
          quantity: 1,
        },
      };
    });
  };

  const handleDecrementByKey = (key: string) => {
    setCart((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return {
        ...prev,
        [key]: { ...existing, quantity: existing.quantity - 1 },
      };
    });
  };

  const handleIncrementByKey = (key: string) => {
    setCart((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      return {
        ...prev,
        [key]: { ...existing, quantity: existing.quantity + 1 },
      };
    });
  };

  const handleRemoveByKey = (key: string) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleClearCart = () => {
    setCart({});
    setIsCartOpen(false);
  };

  const handleOpenCheckoutFromDrawer = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen w-full bg-[#F8F9FA] flex flex-col">
      <Header />

      <SearchAndFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      {/* Product Catalog Grid */}
      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 ${
          totalUnits > 0 ? 'pb-36 md:pb-40' : 'pb-12'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-4 sm:mb-5">
          {/* Wholesale Minimum Notice */}
          <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#D81B60]/25 px-3.5 py-2 text-[11px] sm:text-xs font-extrabold tracking-wide text-[#1A0B14] shadow-2xs">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#D81B60] text-white shrink-0">
              <Tag className="w-3 h-3" />
            </span>
            <span>{STORE_INFO.wholesaleBadge}</span>
          </div>

          <p className="text-xs sm:text-sm font-semibold text-neutral-500 px-0.5">
            Mostrando{' '}
            <span className="text-[#1A0B14] font-bold">
              {filteredProducts.length}
            </span>{' '}
            {filteredProducts.length === 1 ? 'modelo' : 'modelos'}
          </p>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWholesaleActive={isProductWholesale(getProductTotalQuantity(product.id))}
                getVariantQuantity={getVariantQuantity}
                getProductTotalQuantity={getProductTotalQuantity}
                onAdd={handleAddVariant}
                onDecrement={(productId, variantName) =>
                  handleDecrementByKey(makeCartKey(productId, variantName))
                }
              />
            ))}
          </div>
        ) : (
          <div className="py-16 px-6 max-w-md mx-auto text-center bg-white rounded-2xl border border-black/[0.06]">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F8F9FA] flex items-center justify-center text-neutral-400 mb-3">
              <PackageSearch className="w-6 h-6" />
            </div>
            <p className="text-sm sm:text-base font-bold text-[#1A0B14]">
              No encontramos modelos con esa búsqueda
            </p>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Prueba con otro nombre o vuelve a ver todo el catálogo.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('Todos');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#1A0B14] text-white text-xs sm:text-sm font-bold hover:bg-[#2F1525] transition-colors cursor-pointer"
            >
              Ver todos los modelos
            </button>
          </div>
        )}

        {/* Subtle Store Footer */}
        <footer className="mt-10 pt-5 border-t border-black/5 text-center text-xs text-neutral-400 space-y-0.5">
          <p className="font-semibold text-neutral-500">{STORE_INFO.name}</p>
          <p>{STORE_INFO.address}</p>
        </footer>
      </main>

      {/* Sticky Bottom Cart Bar */}
      <StickyCartBar
        totalUnits={totalUnits}
        totalAmount={totalAmount}
        savings={savings}
        wholesaleModelsCount={wholesaleModelsCount}
        totalModelsCount={totalModelsCount}
        onOpenSummary={() => setIsCartOpen(true)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Cart Summary Drawer */}
      <CartDrawer
        isOpen={isCartOpen && cartItems.length > 0}
        items={cartItems}
        productQuantities={productQuantities}
        totalUnits={totalUnits}
        totalAmount={totalAmount}
        savings={savings}
        onClose={() => setIsCartOpen(false)}
        onIncrement={handleIncrementByKey}
        onDecrement={handleDecrementByKey}
        onRemove={handleRemoveByKey}
        onClearCart={handleClearCart}
        onProceedToWhatsApp={handleOpenCheckoutFromDrawer}
      />

      {/* Fast WhatsApp Micro-Form Modal */}
      <WhatsAppCheckoutModal
        isOpen={isCheckoutOpen && cartItems.length > 0}
        items={cartItems}
        productQuantities={productQuantities}
        totalUnits={totalUnits}
        totalAmount={totalAmount}
        savings={savings}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  );
}

export default App;
