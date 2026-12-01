import { ArrowRight, Layers, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { HERO_IMAGE_PATH } from '../data/seedCatalog';
import type { Category, PageView, Product, StoreSettings } from '../types/store';
import { buildWhatsAppLink } from '../utils/format';

interface HomePageProps {
  categories: Category[];
  products: Product[];
  settings: StoreSettings;
  onNavigate: (page: PageView) => void;
  onSelectCategory: (categoryName: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onBuyNow: (product: Product, size: string, color: string) => void;
  onOpenWholesaleModal: () => void;
  onWhatsAppUnconfigured: (prefill: string) => void;
}

const CATEGORY_IMAGES: Record<string, string> = {
  'T-Shirts': '/src/assets/images/product_polos_tees_1796118567883.jpg',
  'Polo Shirts': '/src/assets/images/product_polos_tees_1796118567883.jpg',
  Jeans: '/src/assets/images/product_jeans_trousers_1796118567891.jpg',
  Trousers: '/src/assets/images/product_jeans_trousers_1796118567891.jpg',
  Shorts: '/src/assets/images/product_jeans_trousers_1796118567891.jpg',
  Shoes: '/src/assets/images/product_luxury_shoes_1796118568531.jpg',
  Slippers: '/src/assets/images/product_luxury_slippers_1796118568908.jpg',
  'Fashion Accessories': '/src/assets/images/product_accessories_set_1796118569578.jpg',
};

export function HomePage({
  categories,
  products,
  settings,
  onNavigate,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  onOpenWholesaleModal,
  onWhatsAppUnconfigured,
}: HomePageProps) {
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6);

  const wholesaleWaMsg =
    'Hello STIMART LUXURY, I would like to request your wholesale price list.';
  const waWholesaleHref = buildWhatsAppLink(settings.whatsappNumber, wholesaleWaMsg);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[560px] lg:min-h-[680px] flex items-center overflow-hidden border-b border-white/10">
        <img
          src={HERO_IMAGE_PATH}
          alt="STIMART LUXURY menswear editorial showcase"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#08080A] via-[#08080A]/80 to-[#08080A]/30"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-transparent to-black/40"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
              Port Harcourt, Nigeria · Premium Quality, Less Price
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
              ELEVATE YOUR STYLE WITH STIMART LUXURY.
            </h1>

            <p className="text-base sm:text-lg text-zinc-200 leading-relaxed max-w-xl">
              Discover premium men&apos;s fashion at affordable prices. Shop quality clothing,
              footwear and accessories with confidence.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold tracking-wider bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] transition-colors whitespace-nowrap cursor-pointer"
              >
                SHOP NOW
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('categories-showcase');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold tracking-wider border border-white/30 bg-black/45 backdrop-blur-sm text-white rounded-md hover:border-[#D4AF37] hover:text-[#F5E199] transition-colors whitespace-nowrap cursor-pointer"
              >
                EXPLORE COLLECTION
              </button>
            </div>

            <div className="pt-6 grid grid-cols-3 gap-6 border-t border-white/15 max-w-lg text-xs sm:text-sm">
              <div>
                <p className="text-white font-semibold">Retail & Wholesale</p>
                <p className="text-zinc-400">Single pieces or bulk cartons</p>
              </div>
              <div>
                <p className="text-white font-semibold">Port Harcourt Hub</p>
                <p className="text-zinc-400">Same-day local dispatch</p>
              </div>
              <div>
                <p className="text-white font-semibold">Nationwide Shipping</p>
                <p className="text-zinc-400">All 36 Nigerian states</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES & FEATURED COLLECTION */}
      <section
        id="categories-showcase"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
              Curated Wardrobe Departments
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
              Shop By Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#D4AF37] hover:text-[#F5E199] whitespace-nowrap cursor-pointer"
          >
            View All Products
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.slice(0, 8).map((cat) => {
            const imgSrc =
              CATEGORY_IMAGES[cat.name] || '/src/assets/images/product_polos_tees_1796118567883.jpg';
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.name)}
                className="group relative aspect-[4/3] rounded-lg overflow-hidden bg-[#121216] border border-white/10 hover:border-[#D4AF37]/60 text-left transition-all duration-200 cursor-pointer"
              >
                <img
                  src={imgSrc}
                  alt={cat.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-75 group-hover:opacity-90 group-hover:scale-[1.04] transition-all duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-white group-hover:text-[#F5E199] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-zinc-400 line-clamp-1 hidden sm:block">
                      {cat.description}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#D4AF37] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED COLLECTION GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
              Signature Arrivals
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
              Featured Menswear
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider border border-[#D4AF37]/50 text-[#F5E199] rounded-md hover:bg-[#D4AF37]/15 whitespace-nowrap cursor-pointer"
          >
            Browse Full Catalogue ({products.length})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {displayProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onAddToCart={(p, s, c) => onAddToCart(p, s, c)}
              onBuyNow={(p, s, c) => onBuyNow(p, s, c)}
            />
          ))}
        </div>
      </section>

      {/* 4. WHOLESALE & RETAIL SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-[#111116] border border-[#D4AF37]/30 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-12 space-y-6 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
              Wholesale & Retail Supply
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white [text-wrap:balance]">
              Single Pieces for Your Wardrobe. Bulk Volume for Your Boutique.
            </h2>
            <p className="text-zinc-300 leading-relaxed max-w-2xl">
              At STIMART LUXURY, you can shop individual items at transparent retail prices or
              unlock steep wholesale margins when stocking for your menswear store, corporate
              wardrobe, or event team. Every wholesale order ships verified from Port Harcourt.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm">
              <div className="p-4 rounded-lg bg-[#0A0A0E] border border-white/10 space-y-1.5">
                <Layers className="w-5 h-5 text-[#D4AF37]" />
                <p className="font-semibold text-white">Flexible MOQ</p>
                <p className="text-xs text-zinc-400">Bulk pricing unlocked from 6–12 units</p>
              </div>
              <div className="p-4 rounded-lg bg-[#0A0A0E] border border-white/10 space-y-1.5">
                <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                <p className="font-semibold text-white">Consistent Grading</p>
                <p className="text-xs text-zinc-400">Inspected fabric weights & clean stitching</p>
              </div>
              <div className="p-4 rounded-lg bg-[#0A0A0E] border border-white/10 space-y-1.5">
                <Truck className="w-5 h-5 text-[#D4AF37]" />
                <p className="font-semibold text-white">Nationwide Cargo</p>
                <p className="text-xs text-zinc-400">Reliable waybill & express courier delivery</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onOpenWholesaleModal}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold tracking-wider bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] transition-colors whitespace-nowrap cursor-pointer"
              >
                REQUEST WHOLESALE PRICES
              </button>

              {waWholesaleHref ? (
                <a
                  href={waWholesaleHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold border border-emerald-500/40 text-emerald-300 rounded-md hover:bg-emerald-500/10 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat Wholesale Desk
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onWhatsAppUnconfigured(wholesaleWaMsg)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold border border-emerald-500/40 text-emerald-300 rounded-md hover:bg-emerald-500/10 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat Wholesale Desk
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full bg-[#17171C]">
            <img
              src="/src/assets/images/product_accessories_set_1796118569578.jpg"
              alt="STIMART LUXURY wholesale accessories and curated menswear"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-widest text-[#D4AF37] font-semibold">
                  stimartluxury.com
                </p>
                <p className="font-display text-xl text-white">
                  Trusted by boutiques across Rivers, Lagos & Abuja.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
