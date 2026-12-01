import { ArrowRight, Award, HeartHandshake, ShieldCheck } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/seedCatalog';
import type { PageView } from '../types/store';

interface AboutPageProps {
  onNavigate: (page: PageView) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Editorial Story */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
            Our Heritage · Port Harcourt, Rivers State
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-tight [text-wrap:balance]">
            Redefining Men&apos;s Luxury Fashion in Nigeria
          </h1>
          <p className="text-base text-zinc-300 leading-relaxed">
            Founded in Port Harcourt, <strong className="text-white">STIMART LUXURY</strong> was
            established to bridge the gap between international tailoring standards and honest,
            accessible Nigerian pricing. Guided by our core ethos —{' '}
            <span className="text-[#D4AF37] font-semibold">PREMIUM QUALITY, LESS PRICE</span> — we
            supply both individual gentlemen and retail menswear boutiques across the nation.
          </p>
          <p className="text-base text-zinc-400 leading-relaxed">
            From heavyweight mercerized polo shirts and structured selvedge denim to handcrafted
            calfskin loafers and everyday leather slippers, every piece in our catalogue undergoes
            strict fabric, hardware, and stitching inspection before reaching your hands.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] cursor-pointer"
            >
              Explore Our Collection
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold border border-white/20 text-white rounded-md hover:border-[#D4AF37] cursor-pointer"
            >
              Visit or Contact Us
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-white/15 bg-[#121216] aspect-[4/3]">
          <img
            src={HERO_IMAGE_PATH}
            alt="STIMART LUXURY tailoring and showroom aesthetic"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Three Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-7 rounded-xl bg-[#111115] border border-white/10 space-y-3">
          <Award className="w-6 h-6 text-[#D4AF37]" />
          <h2 className="font-display text-xl font-semibold text-white">
            Uncompromising Quality
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            We source high-density cotton weaves, resilient denim, and full-grain leather designed
            to maintain sharp structure and rich colour wash after wash.
          </p>
        </div>

        <div className="p-7 rounded-xl bg-[#111115] border border-white/10 space-y-3">
          <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
          <h2 className="font-display text-xl font-semibold text-white">
            Honest Value, Less Price
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            By operating direct wholesale and retail supply lines out of Port Harcourt, we eliminate
            unnecessary markups while preserving executive luxury aesthetics.
          </p>
        </div>

        <div className="p-7 rounded-xl bg-[#111115] border border-white/10 space-y-3">
          <HeartHandshake className="w-6 h-6 text-[#D4AF37]" />
          <h2 className="font-display text-xl font-semibold text-white">
            Customer Satisfaction First
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Fast dispatch, responsive WhatsApp styling support, and clear sizing guidance ensure
            every retail shopper and boutique partner orders with total confidence.
          </p>
        </div>
      </section>
    </div>
  );
}
