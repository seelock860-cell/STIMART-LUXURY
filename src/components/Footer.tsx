import { Globe, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import type { Category, PageView, StoreSettings } from '../types/store';
import { buildWhatsAppLink, formatWhatsAppDisplay, sanitizeHref } from '../utils/format';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  categories: Category[];
  settings: StoreSettings;
  onNavigate: (page: PageView) => void;
  onSelectCategory: (categoryName: string) => void;
  onWhatsAppUnconfigured: (prefill: string) => void;
}

export function Footer({
  categories,
  settings,
  onNavigate,
  onSelectCategory,
  onWhatsAppUnconfigured,
}: FooterProps) {
  const defaultWaMsg = 'Hello STIMART LUXURY, I would like to make an inquiry.';
  const waHref = buildWhatsAppLink(settings.whatsappNumber, defaultWaMsg);

  const go = (page: PageView) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#050507] border-t border-white/10 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand & Crown Logo */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => go('home')}
              className="text-left cursor-pointer focus:outline-none"
            >
              <BrandLogo size="md" />
            </button>
            <p className="text-xs tracking-[0.2em] uppercase text-[#D4AF37] font-semibold">
              PREMIUM QUALITY, LESS PRICE.
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Port Harcourt&apos;s premier wholesale and retail destination for tailored men&apos;s
              apparel, fine leather footwear, and luxury accessories.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={sanitizeHref(settings.instagramUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="STIMART LUXURY Instagram"
                className="w-9 h-9 rounded-md bg-[#111115] border border-white/10 text-zinc-300 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 inline-flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={sanitizeHref(settings.facebookUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="STIMART LUXURY Facebook"
                className="w-9 h-9 rounded-md bg-[#111115] border border-white/10 text-zinc-300 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 inline-flex items-center justify-center transition-colors text-xs font-semibold"
              >
                FB
              </a>
              <a
                href={sanitizeHref(settings.tiktokUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="STIMART LUXURY TikTok"
                className="w-9 h-9 rounded-md bg-[#111115] border border-white/10 text-zinc-300 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 inline-flex items-center justify-center transition-colors text-xs font-semibold"
              >
                TT
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => go('home')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('shop')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Shop Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('wholesale')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Wholesale & Retail
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('about')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('contact')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('admin')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Product Categories */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Categories
            </h3>
            <ul className="grid grid-cols-1 gap-2.5 text-sm text-zinc-400">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.name);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Port Harcourt Flagship
            </h3>
            <div className="space-y-3 text-sm text-zinc-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{settings.locationLabel}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>{settings.website}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>{settings.businessEmail}</span>
              </div>
              <div className="pt-1">
                {waHref ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-emerald-600/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/25 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp: {formatWhatsAppDisplay(settings.whatsappNumber)}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onWhatsAppUnconfigured(defaultWaMsg)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-emerald-600/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/25 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Concierge
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} STIMART LUXURY. All rights reserved.</p>
          <p>Port Harcourt, Rivers State, Nigeria · Wholesale & Retail Menswear</p>
        </div>
      </div>
    </footer>
  );
}
