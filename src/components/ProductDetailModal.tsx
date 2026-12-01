import { Check, MessageCircle, Minus, Plus, ShoppingBag, X, Zap } from 'lucide-react';
import { useState } from 'react';
import type { Product, StoreSettings } from '../types/store';
import { buildWhatsAppLink, formatNaira } from '../utils/format';

interface ProductDetailModalProps {
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onBuyNow: (product: Product, size: string, color: string, quantity: number) => void;
  onWhatsAppUnconfigured: (prefillMessage: string) => void;
}

export function ProductDetailModal({
  product,
  settings,
  onClose,
  onAddToCart,
  onBuyNow,
  onWhatsAppUnconfigured,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const activeSize = selectedSize && product.sizes.includes(selectedSize)
    ? selectedSize
    : product.sizes[0] || 'Standard';
  const activeColor = selectedColor && product.colors.includes(selectedColor)
    ? selectedColor
    : product.colors[0] || 'Black';

  const isWholesaleTier = quantity >= product.wholesaleMinQty;
  const activeUnitPrice = isWholesaleTier ? product.wholesalePrice : product.price;
  const outOfStock = product.stock <= 0;

  const enquiryMessage = `Hello STIMART LUXURY, I would like to enquire about:\n• Product: ${product.name}\n• Size: ${activeSize}\n• Colour: ${activeColor}\n• Quantity: ${quantity}\n• Listed Price: ${formatNaira(activeUnitPrice)}`;
  const waHref = buildWhatsAppLink(settings.whatsappNumber, enquiryMessage);

  const handleAdd = () => {
    onAddToCart(product, activeSize, activeColor, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="relative w-full max-w-4xl bg-[#111115] border border-white/15 rounded-xl overflow-hidden shadow-2xl my-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-md bg-black/70 border border-white/15 text-zinc-200 hover:text-white hover:border-[#D4AF37] inline-flex items-center justify-center cursor-pointer"
          aria-label="Close product details"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Visual */}
          <div className="bg-[#17171C] aspect-[4/3] md:aspect-auto md:min-h-[460px]">
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="uppercase tracking-wider text-[#D4AF37] font-semibold">
                  {product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {outOfStock ? 'Out of Stock' : `${product.stock} units ready`}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                {product.name}
              </h2>
            </div>

            <div className="flex flex-wrap items-baseline gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="text-2xl font-mono font-semibold text-white tabular-nums">
                  {formatNaira(activeUnitPrice)}
                </span>
                <span className="ml-2 text-xs text-zinc-400">
                  {isWholesaleTier ? 'Wholesale Rate Applied' : 'Retail Price'}
                </span>
              </div>
              <div className="text-xs text-[#D4AF37] font-mono tabular-nums">
                Bulk ({product.wholesaleMinQty}+ pcs): {formatNaira(product.wholesalePrice)}/pc
              </div>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed">{product.description}</p>

            {/* Size Selector */}
            <div className="space-y-2">
              <span className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                Select Size: <span className="text-white">{activeSize}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3.5 py-2 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                      activeSize === size
                        ? 'bg-[#D4AF37] text-[#08080A] border-[#D4AF37]'
                        : 'bg-[#18181E] text-zinc-200 border-white/15 hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selector */}
            <div className="space-y-2">
              <span className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                Available Colour: <span className="text-white">{activeColor}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-3.5 py-2 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                      activeColor === color
                        ? 'bg-[#D4AF37]/20 text-[#F5E199] border-[#D4AF37]'
                        : 'bg-[#18181E] text-zinc-300 border-white/15 hover:border-white/35'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Quantity
              </span>
              <div className="inline-flex items-center border border-white/15 rounded-md bg-[#18181E]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 inline-flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-mono tabular-nums text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="w-10 h-10 inline-flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAdd}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold border border-[#D4AF37] text-[#F5E199] rounded-md hover:bg-[#D4AF37]/15 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      Add to Cart
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onBuyNow(product, activeSize, activeColor, quantity);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-4 h-4" />
                  Buy Now
                </button>
              </div>

              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enquire About This Item on WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onWhatsAppUnconfigured(enquiryMessage)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enquire About This Item on WhatsApp
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
