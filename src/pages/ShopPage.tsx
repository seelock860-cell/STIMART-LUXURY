import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import type { Category, Product } from '../types/store';

interface ShopPageProps {
  categories: Category[];
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onBuyNow: (product: Product, size: string, color: string) => void;
}

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'newest';

export function ShopPage({
  categories,
  products,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ShopPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedSize !== 'All' && !p.sizes.includes(selectedSize)) return false;
      if (query) {
        const haystack = `${p.name} ${p.category} ${p.description} ${p.colors.join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'newest') {
      return [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, selectedCategory, selectedSize, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' || selectedSize !== 'All' || searchQuery.trim() !== '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Page Header */}
      <div className="border-b border-white/10 pb-8 space-y-3">
        <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
          STIMART LUXURY Catalogue
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white">
            Men&apos;s Fashion Store
          </h1>
          <p className="text-sm text-zinc-400 tabular-nums">
            Showing {filteredProducts.length} of {products.length} pieces
          </p>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => onSelectCategory('All')}
          className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-[#D4AF37] text-[#08080A]'
              : 'bg-[#121216] text-zinc-300 border border-white/10 hover:border-[#D4AF37]/50'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.name)}
            className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === cat.name
                ? 'bg-[#D4AF37] text-[#08080A]'
                : 'bg-[#121216] text-zinc-300 border border-white/10 hover:border-[#D4AF37]/50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search, Size & Sort Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[#101014] border border-white/10 rounded-lg p-4">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search shirts, loafers, trousers, colours..."
            aria-label="Search products"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#D4AF37] shrink-0" />
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            aria-label="Filter by size"
            className="w-full px-3 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
          >
            {allSizes.map((size) => (
              <option key={size} value={size}>
                {size === 'All' ? 'All Sizes' : `Size: ${size}`}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="w-full px-3 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Sort: Newest Arrivals</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory('All');
                setSelectedSize('All');
                setSearchQuery('');
              }}
              title="Reset filters"
              className="p-2.5 rounded-md border border-white/15 text-zinc-300 hover:text-white hover:border-[#D4AF37] shrink-0 cursor-pointer"
              aria-label="Clear all filters"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-[#101014] border border-white/10 rounded-xl space-y-4">
          <p className="font-display text-2xl text-white">No matching pieces found</p>
          <p className="text-sm text-zinc-400">
            Try clearing your search filter or exploring another menswear category.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              setSelectedSize('All');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onAddToCart={(p, s, c) => onAddToCart(p, s, c)}
              onBuyNow={(p, s, c) => onBuyNow(p, s, c)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
