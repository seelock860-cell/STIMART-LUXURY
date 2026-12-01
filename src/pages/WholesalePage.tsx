import { ArrowRight, Check, MessageCircle, PackageCheck } from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import { buildWhatsAppLink, formatNaira } from '../utils/format';

interface WholesalePageProps {
  products: Product[];
  settings: StoreSettings;
  onOpenWholesaleModal: () => void;
  onSelectProduct: (product: Product) => void;
  onWhatsAppUnconfigured: (prefill: string) => void;
}

export function WholesalePage({
  products,
  settings,
  onOpenWholesaleModal,
  onSelectProduct,
  onWhatsAppUnconfigured,
}: WholesalePageProps) {
  const waMsg =
    'Hello STIMART LUXURY, I want to enquire about wholesale bulk orders and boutique partnership rates.';
  const waHref = buildWhatsAppLink(settings.whatsappNumber, waMsg);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Header Banner */}
      <section className="rounded-xl bg-[#111116] border border-[#D4AF37]/35 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-5">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
            Wholesale & Retail Division · Port Harcourt
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white [text-wrap:balance]">
            Luxury Menswear Engineered for Retail Customers & Bulk Stockists
          </h1>
          <p className="text-base text-zinc-300 leading-relaxed max-w-2xl">
            Whether you are upgrading your personal wardrobe with a single polo or restocking a
            menswear boutique in Rivers State, Lagos, or Abuja, STIMART LUXURY delivers unmatched
            craftsmanship under our promise: <strong className="text-white">PREMIUM QUALITY, LESS PRICE.</strong>
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onOpenWholesaleModal}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] transition-colors cursor-pointer"
            >
              REQUEST WHOLESALE PRICES
              <ArrowRight className="w-4 h-4" />
            </button>
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border border-emerald-500/40 text-emerald-300 rounded-md hover:bg-emerald-500/10"
              >
                <MessageCircle className="w-4 h-4" />
                Message Wholesale Desk
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onWhatsAppUnconfigured(waMsg)}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border border-emerald-500/40 text-emerald-300 rounded-md hover:bg-emerald-500/10 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Message Wholesale Desk
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#09090C] border border-white/10 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#D4AF37] text-sm font-semibold">
            <PackageCheck className="w-5 h-5" />
            <span>Wholesale Partner Benefits</span>
          </div>
          <ul className="space-y-3 text-sm text-zinc-300">
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>Automatic wholesale pricing in cart when quantity meets item MOQ.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>Full size runs (S–2XL, Waist 30–38, EU 40–45) ready for dispatch.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>Dedicated cargo waybill logistics from Port Harcourt nationwide.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Transparent Retail vs Wholesale Rate Table */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              Live Retail & Bulk Rate Schedule
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Click any item to view details or add wholesale quantities directly to your bag.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#101014]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#15151B] text-xs uppercase tracking-wider text-zinc-400">
                <th className="py-3.5 px-4 font-semibold">Product</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold text-right">Retail Price</th>
                <th className="py-3.5 px-4 font-semibold text-right">Wholesale Unit</th>
                <th className="py-3.5 px-4 font-semibold text-right">Min Qty</th>
                <th className="py-3.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">{product.name}</td>
                  <td className="py-3.5 px-4 text-zinc-400">{product.category}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-zinc-300">
                    {formatNaira(product.price)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#D4AF37] font-semibold">
                    {formatNaira(product.wholesalePrice)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-zinc-300">
                    {product.wholesaleMinQty} pcs
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="px-3 py-1.5 text-xs font-semibold border border-[#D4AF37]/50 text-[#F5E199] rounded hover:bg-[#D4AF37]/15 cursor-pointer whitespace-nowrap"
                    >
                      Select & Order
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
