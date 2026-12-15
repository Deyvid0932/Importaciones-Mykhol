import { useEffect, useState, type FormEvent } from 'react';
import { MapPin, MessageCircle, Store, Truck, User, X } from 'lucide-react';
import { CUSTOMER_STORAGE_KEY } from '../config';
import type { CartItem, CustomerOrderInfo, DeliveryMethod } from '../types/catalog';
import { buildWhatsAppUrl, formatSoles } from '../utils/whatsapp';

const DELIVERY_METHODS: DeliveryMethod[] = [
  'Recojo en tienda',
  'Delivery Lima',
  'Marvisur',
  'Shalom',
  'Otra agencia',
];

interface WhatsAppCheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  productQuantities: Record<string, number>;
  totalUnits: number;
  totalAmount: number;
  savings: number;
  onClose: () => void;
}

function loadSavedCustomer(): CustomerOrderInfo {
  try {
    const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!raw) {
      return { name: '', deliveryMethod: 'Recojo en tienda', location: '' };
    }
    const parsed = JSON.parse(raw) as Partial<CustomerOrderInfo>;
    const validMethod = DELIVERY_METHODS.includes(parsed.deliveryMethod as DeliveryMethod)
      ? (parsed.deliveryMethod as DeliveryMethod)
      : 'Recojo en tienda';

    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      deliveryMethod: validMethod,
      location: typeof parsed.location === 'string' ? parsed.location : '',
    };
  } catch {
    return { name: '', deliveryMethod: 'Recojo en tienda', location: '' };
  }
}

export function WhatsAppCheckoutModal({
  isOpen,
  items,
  productQuantities,
  totalUnits,
  totalAmount,
  savings,
  onClose,
}: WhatsAppCheckoutModalProps) {
  const [customer, setCustomer] = useState<CustomerOrderInfo>(() => loadSavedCustomer());
  const [error, setError] = useState<string>('');

  const needsLocation = customer.deliveryMethod !== 'Recojo en tienda';

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customer));
    } catch {
      // Ignore storage quota / private browsing errors
    }
  }, [customer]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customer.name.trim()) {
      setError('Ingresa tu nombre para continuar.');
      return;
    }
    if (needsLocation && !customer.location.trim()) {
      setError('Ingresa tu ciudad o distrito para el envío.');
      return;
    }

    setError('');
    const url = buildWhatsAppUrl({
      items,
      productQuantities,
      totalUnits,
      totalAmount,
      customer,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Handle (mobile) */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <span className="w-10 h-1 rounded-full bg-neutral-200" />
        </div>

        {/* Header */}
        <div className="px-5 pt-3 pb-3 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <h2 id="checkout-modal-title" className="text-base font-extrabold text-[#1A0B14]">
              Último paso — Enviar pedido
            </h2>
            <p className="text-xs text-neutral-500">
              Completa tus datos en segundos para enviar por WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="p-1.5 rounded-full text-neutral-500 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Compact Order Summary Strip */}
        <div className="px-5 py-2.5 bg-[#F8F9FA] border-b border-neutral-100 flex items-center justify-between text-xs">
          <span className="font-semibold text-neutral-600">
            {totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'}
            {savings > 0 && (
              <>
                {' '}•{' '}
                <span className="text-emerald-700 font-bold">
                  Ahorras {formatSoles(savings)}
                </span>
              </>
            )}
          </span>
          <span className="font-extrabold text-sm text-[#1A0B14] tabular-nums">
            {formatSoles(totalAmount)}
          </span>
        </div>

        {/* Micro-Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* 1. Nombre */}
          <div>
            <label
              htmlFor="customer-name"
              className="block text-xs font-bold text-[#1A0B14] mb-1.5"
            >
              1. Tu nombre <span className="text-[#D81B60]">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="customer-name"
                type="text"
                autoComplete="name"
                required
                value={customer.name}
                onChange={(e) => {
                  setCustomer((prev) => ({ ...prev, name: e.target.value }));
                  if (error) setError('');
                }}
                placeholder="Ej. María Torres"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F8F9FA] border border-neutral-200 text-sm text-[#1A0B14] placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-[#D81B60] focus:ring-2 focus:ring-[#D81B60]/15 transition-all"
              />
            </div>
          </div>

          {/* 2. Método de entrega */}
          <div>
            <span className="block text-xs font-bold text-[#1A0B14] mb-2">
              2. ¿Cómo lo recibes?
            </span>
            <div className="grid grid-cols-2 gap-2">
              {DELIVERY_METHODS.map((method) => {
                const isSelected = customer.deliveryMethod === method;
                const Icon = method === 'Recojo en tienda' ? Store : Truck;

                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => {
                      setCustomer((prev) => ({ ...prev, deliveryMethod: method }));
                      if (error) setError('');
                    }}
                    className={`h-10 px-3 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1A0B14] text-white border-[#1A0B14] shadow-sm'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-[#D81B60]/50'
                    } ${method === 'Otra agencia' ? 'col-span-2 justify-center' : ''}`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{method}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Ciudad o Distrito (solo si NO es Recojo en tienda) */}
          {needsLocation && (
            <div>
              <label
                htmlFor="customer-location"
                className="block text-xs font-bold text-[#1A0B14] mb-1.5"
              >
                3. Ciudad o Distrito <span className="text-[#D81B60]">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="customer-location"
                  type="text"
                  required
                  value={customer.location}
                  onChange={(e) => {
                    setCustomer((prev) => ({ ...prev, location: e.target.value }));
                    if (error) setError('');
                  }}
                  placeholder={
                    customer.deliveryMethod === 'Delivery Lima'
                      ? 'Ej. San Juan de Lurigancho, Los Olivos...'
                      : 'Ej. Arequipa, Trujillo, Cusco...'
                  }
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F8F9FA] border border-neutral-200 text-sm text-[#1A0B14] placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-[#D81B60] focus:ring-2 focus:ring-[#D81B60]/15 transition-all"
                />
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] active:scale-[0.99] text-white font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 shadow-md shadow-[#25D366]/30 transition-all cursor-pointer"
          >
            <MessageCircle className="w-5 h-5 fill-white" />
            ENVIAR PEDIDO POR WHATSAPP
          </button>
        </form>
      </div>
    </div>
  );
}
