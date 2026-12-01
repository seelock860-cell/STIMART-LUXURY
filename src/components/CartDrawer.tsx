import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { DELIVERY_METHODS } from '../data/seedCatalog';
import { storeApi } from '../services/storeApi';
import type { CartItem, DeliveryMethodId, Order, StoreSettings } from '../types/store';
import { buildWhatsAppLink, formatNaira } from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  initialStep?: 'cart' | 'checkout';
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, color: string, quantity: number) => void;
  onRemoveItem: (productId: string, size: string, color: string) => void;
  onClearCart: () => void;
  onOrderCompleted: (order: Order) => void;
  onWhatsAppUnconfigured: (prefillMessage: string) => void;
}

export function CartDrawer({
  open,
  initialStep = 'cart',
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCompleted,
  onWhatsAppUnconfigured,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>(initialStep);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('Port Harcourt');
  const [stateName, setStateName] = useState('Rivers State');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('ph_same_day');
  const [notes, setNotes] = useState('');

  if (!open) return null;

  const effectiveStep = confirmedOrder ? 'confirmed' : step;

  const lineCalculations = items.map((item) => {
    const isWholesale = item.quantity >= item.product.wholesaleMinQty;
    const unitPrice = isWholesale ? item.product.wholesalePrice : item.product.price;
    return {
      ...item,
      isWholesale,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
    };
  });

  const subtotal = lineCalculations.reduce((sum, l) => sum + l.lineTotal, 0);
  const selectedDelivery =
    DELIVERY_METHODS.find((m) => m.id === deliveryMethod) || DELIVERY_METHODS[0];
  const total = subtotal + (items.length > 0 ? selectedDelivery.fee : 0);

  const cartSummaryText = [
    'Hello STIMART LUXURY, I would like to place this order:',
    ...lineCalculations.map(
      (l) =>
        `• ${l.product.name} (${l.size}, ${l.color}) x${l.quantity} — ${formatNaira(l.lineTotal)}`
    ),
    `Subtotal: ${formatNaira(subtotal)}`,
    `Delivery (${selectedDelivery.label}): ${formatNaira(selectedDelivery.fee)}`,
    `Total: ${formatNaira(total)}`,
  ].join('\n');

  const confirmedSummaryText = confirmedOrder
    ? [
        `Hello STIMART LUXURY, I just completed order ${confirmedOrder.orderCode}:`,
        ...confirmedOrder.items.map(
          (i) => `• ${i.name} (${i.size}, ${i.color}) x${i.quantity} — ${formatNaira(i.lineTotal)}`
        ),
        `Delivery: ${confirmedOrder.deliveryLabel} (${confirmedOrder.deliveryAddress}, ${confirmedOrder.city}, ${confirmedOrder.state})`,
        `Total Paid/Payable: ${formatNaira(confirmedOrder.total)}`,
        `Name: ${confirmedOrder.customerName} (${confirmedOrder.customerPhone})`,
      ].join('\n')
    : '';

  const waCartHref = buildWhatsAppLink(settings.whatsappNumber, cartSummaryText);
  const waConfirmedHref = buildWhatsAppLink(settings.whatsappNumber, confirmedSummaryText);

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const order = await storeApi.createOrder({
        customerName,
        customerPhone,
        customerEmail,
        deliveryAddress,
        city,
        state: stateName,
        deliveryMethod,
        notes,
        items,
      });
      setConfirmedOrder(order);
      onOrderCompleted(order);
      onClearCart();
      setStep('confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setStep('cart');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
    >
      <div className="w-full max-w-lg bg-[#0E0E12] border-l border-white/15 h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {effectiveStep === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="p-1.5 rounded hover:bg-white/10 text-zinc-300 cursor-pointer"
                aria-label="Back to shopping bag"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-xl font-semibold text-white">
              {effectiveStep === 'cart'
                ? 'Your Shopping Bag'
                : effectiveStep === 'checkout'
                  ? 'Delivery & Checkout'
                  : 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-md border border-white/15 text-zinc-300 hover:text-white inline-flex items-center justify-center cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {effectiveStep === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6">
              <div className="p-5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Order {confirmedOrder.orderCode} Confirmed</span>
                </div>
                <p className="text-sm text-zinc-300">
                  Thank you, {confirmedOrder.customerName}. Our Port Harcourt dispatch desk is
                  preparing your order for {confirmedOrder.deliveryLabel}.
                </p>
              </div>

              <div className="p-5 rounded-lg bg-[#141419] border border-white/10 space-y-3">
                <h3 className="text-xs uppercase tracking-wider text-[#D4AF37] font-semibold">
                  Receipt Summary
                </h3>
                <div className="space-y-2 text-sm">
                  {confirmedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-4 text-zinc-200">
                      <span>
                        {item.name} ({item.size}, {item.color}) × {item.quantity}
                      </span>
                      <span className="font-mono tabular-nums shrink-0">
                        {formatNaira(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-white/10 space-y-1.5 text-sm">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(confirmedOrder.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>{confirmedOrder.deliveryLabel}</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(confirmedOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-white font-semibold pt-1.5 border-t border-white/10">
                    <span>Total</span>
                    <span className="font-mono tabular-nums text-[#D4AF37]">
                      {formatNaira(confirmedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {waConfirmedHref ? (
                <a
                  href={waConfirmedHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Order Confirmation via WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onWhatsAppUnconfigured(confirmedSummaryText)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Order Confirmation via WhatsApp
                </button>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="w-full px-5 py-3 text-sm font-medium border border-white/15 text-zinc-200 rounded-md hover:border-[#D4AF37] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#16161C] border border-white/10 flex items-center justify-center text-[#D4AF37]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-lg text-white">Your shopping bag is empty</p>
                <p className="text-sm text-zinc-400 max-w-xs">
                  Explore our luxury menswear essentials, footwear, and accessories.
                </p>
              </div>
            </div>
          ) : effectiveStep === 'cart' ? (
            <div className="space-y-4">
              {lineCalculations.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}-${item.color}`}
                  className="flex gap-4 p-3.5 rounded-lg bg-[#141419] border border-white/10"
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 object-cover rounded-md bg-[#1C1C22] shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white truncate">
                        {item.product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          onRemoveItem(item.product.id, item.size, item.color)
                        }
                        className="text-zinc-500 hover:text-red-400 p-1 cursor-pointer"
                        aria-label={`Remove ${item.product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-400">
                      Size: {item.size} · Colour: {item.color}
                    </p>
                    {item.isWholesale && (
                      <p className="text-xs text-[#D4AF37]">
                        Bulk Wholesale Rate Applied
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center border border-white/15 rounded bg-[#0E0E12]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(
                              item.product.id,
                              item.size,
                              item.color,
                              item.quantity - 1
                            )
                          }
                          className="w-7 h-7 inline-flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-mono tabular-nums text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(
                              item.product.id,
                              item.size,
                              item.color,
                              item.quantity + 1
                            )
                          }
                          className="w-7 h-7 inline-flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-mono font-semibold text-white tabular-nums">
                        {formatNaira(item.lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
              {error && (
                <div className="p-3 rounded-md bg-red-500/15 border border-red-500/40 text-sm text-red-200">
                  {error}
                </div>
              )}

              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                  Customer & Delivery Details
                </h3>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Chinedu Okafor"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Phone / WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Street Address *</label>
                  <input
                    required
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House number, street, estate or landmark"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">City *</label>
                    <input
                      required
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">State *</label>
                    <input
                      required
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                  Preferred Delivery Method
                </h3>
                <div className="space-y-2">
                  {DELIVERY_METHODS.map((option) => {
                    const selected = deliveryMethod === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`block p-3 rounded-md border cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#D4AF37]/10 border-[#D4AF37]'
                            : 'bg-[#141419] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="deliveryMethod"
                            value={option.id}
                            checked={selected}
                            onChange={() => setDeliveryMethod(option.id)}
                            className="mt-1 accent-[#D4AF37]"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium text-white">
                                {option.label}
                              </span>
                              <span className="text-xs font-mono tabular-nums text-[#D4AF37]">
                                {option.fee === 0 ? 'Free' : formatNaira(option.fee)}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-400 mt-0.5">
                              {option.eta} · {option.description}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Delivery Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery window or fitting instructions"
                  className="w-full px-3.5 py-2 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && effectiveStep !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-white/10 bg-[#0A0A0D] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-zinc-200">
                  {formatNaira(subtotal)}
                </span>
              </div>
              {effectiveStep === 'checkout' && (
                <div className="flex justify-between text-zinc-400">
                  <span>{selectedDelivery.label}</span>
                  <span className="font-mono tabular-nums text-zinc-200">
                    {selectedDelivery.fee === 0 ? 'Free' : formatNaira(selectedDelivery.fee)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-white pt-1.5 border-t border-white/10">
                <span>Total</span>
                <span className="font-mono tabular-nums text-[#D4AF37]">
                  {formatNaira(effectiveStep === 'checkout' ? total : subtotal)}
                </span>
              </div>
            </div>

            {effectiveStep === 'cart' ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3.5 px-5 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
                {waCartHref ? (
                  <a
                    href={waCartHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold border border-emerald-500/40 text-emerald-300 rounded-md hover:bg-emerald-500/10 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order via WhatsApp Instead
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onWhatsAppUnconfigured(cartSummaryText)}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold border border-emerald-500/40 text-emerald-300 rounded-md hover:bg-emerald-500/10 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order via WhatsApp Instead
                  </button>
                )}
              </div>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Confirming Order...' : `Complete Order · ${formatNaira(total)}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
