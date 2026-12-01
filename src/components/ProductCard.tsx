import { Eye, ShoppingBag, Zap } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types/store';
import { formatNaira } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onBuyNow: (product: Product, size: string, color: string) => void;
}

export function ProductCard({
  product,
  onSelect,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const defaultSize = product.sizes[0] || 'Standard';
  const defaultColor = product.colors[0] || 'Obsidian Black';
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col bg-[#111115] border border-white/10 rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/40">
      {/* Uniform 4:3 Image Frame */}
      <div
        onClick={() => onSelect(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(product);
          }
        }}
        className="relative aspect-[4/3] w-full bg-[#17171C] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
      >
        {!imageError && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#16161B] via-[#101014] to-[#1D1810] p-6 text-center">
            <span className="font-display text-lg text-[#D4AF37] tracking-wider">
              STIMART LUXURY
            </span>
            <span className="text-xs text-zinc-400 mt-1">{product.category}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded">
            <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
            Quick View
          </span>
        </div>
      </div>

      {/* Product Body */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Clean unboxed metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 tracking-wide">
          <span className="uppercase font-medium text-[#D4AF37]/90 truncate">
            {product.category}
          </span>
          <span aria-hidden="true">·</span>
          <span className={`tabular-nums shrink-0 ${outOfStock ? 'text-red-400' : 'text-zinc-400'}`}>
            {outOfStock ? 'Out of Stock' : `${product.stock} in stock`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left font-display text-lg font-semibold text-white group-hover:text-[#F5E199] transition-colors line-clamp-1 cursor-pointer focus:outline-none"
        >
          {product.name}
        </button>

        <p className="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {/* Sizes & Colors preview */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 pt-1">
          <span>Sizes: {product.sizes.slice(0, 4).join(', ')}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-[160px]">{product.colors.join(', ')}</span>
        </div>

        {/* Price + Actions */}
        <div className="mt-auto pt-3 border-t border-white/10 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-semibold text-white font-mono tabular-nums">
              {formatNaira(product.price)}
            </span>
            <span className="text-xs text-zinc-400 font-mono tabular-nums">
              Bulk: {formatNaira(product.wholesalePrice)} ({product.wholesaleMinQty}+)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onAddToCart(product, defaultSize, defaultColor)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold border border-[#D4AF37]/50 text-[#F5E199] rounded-md hover:bg-[#D4AF37]/15 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onBuyNow(product, defaultSize, defaultColor)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
