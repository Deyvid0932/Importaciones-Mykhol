import { MapPin } from 'lucide-react';
import { STORE_INFO } from '../config';

export function Header() {
  return (
    <>
      {/* Fixed Demo Top Banner */}
      <div className="sticky top-0 z-40 w-full bg-[#D81B60] text-white text-[11px] sm:text-xs font-bold tracking-wider text-center py-1.5 px-3">
        {STORE_INFO.demoBanner}
      </div>

      {/* Main Dark Store Header */}
      <header className="w-full bg-[#1A0B14] text-white border-b border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-center sm:justify-between gap-3">
          {/* Transparent Metallic Gold Brand Logo */}
          <div className="flex items-center">
            <img
              src="/images/logo-mykhol.png"
              alt={STORE_INFO.name}
              className="h-16 sm:h-[74px] w-auto object-contain drop-shadow-[0_2px_14px_rgba(212,175,55,0.35)]"
            />
          </div>

          {/* Store Location */}
          <p className="flex items-center gap-1.5 text-xs sm:text-sm text-white/85 font-medium text-center sm:text-right">
            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E5C158] shrink-0" />
            <span>{STORE_INFO.address}</span>
          </p>
        </div>
      </header>
    </>
  );
}
