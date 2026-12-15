import { Search, X } from 'lucide-react';
import type { CategoryFilter } from '../types/catalog';

const CATEGORIES: CategoryFilter[] = [
  'Todos',
  'Más Vendidos',
  'Carteras',
  'Mochilas',
  'Ofertas',
];

interface SearchAndFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
}

export function SearchAndFilters({
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
}: SearchAndFiltersProps) {
  return (
    <section
      aria-label="Buscador y categorías"
      className="sticky top-[28px] sm:top-[30px] z-30 w-full bg-[#F8F9FA]/95 backdrop-blur-md border-b border-black/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-6">
        {/* Search Bar */}
        <div className="relative w-full md:w-80 lg:w-96 shrink-0">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar cartera, mochila, modelo..."
            aria-label="Buscar producto por nombre"
            className="w-full h-10 pl-10 pr-9 rounded-xl bg-white border border-neutral-200 text-sm text-[#1A0B14] placeholder:text-neutral-400 focus:outline-none focus:border-[#D81B60] focus:ring-2 focus:ring-[#D81B60]/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filtrar por categoría"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 md:pb-0"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`shrink-0 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[13px] font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1A0B14] text-white shadow-sm'
                    : 'bg-white text-neutral-700 border border-neutral-200 hover:border-[#D81B60]/50 hover:text-[#D81B60]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
