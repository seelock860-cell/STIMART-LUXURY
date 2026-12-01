import { Loader2, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProductDetailModal } from './components/ProductDetailModal';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { WholesaleModal } from './components/WholesaleModal';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_SETTINGS } from './data/seedCatalog';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { WholesalePage } from './pages/WholesalePage';
import { storeApi } from './services/storeApi';
import type {
  CartItem,
  Category,
  PageView,
  Product,
  StoreSettings,
} from './types/store';

const CART_STORAGE_KEY = 'stimart_luxury_bag_v1';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [adminInitialTab, setAdminInitialTab] = useState<
    'products' | 'orders' | 'categories' | 'inquiries' | 'settings'
  >('products');

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>('cart');

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [wholesaleModalOpen, setWholesaleModalOpen] = useState(false);
  const [whatsappPrompt, setWhatsappPrompt] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const loadStoreData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await storeApi.fetchBootstrap();
      setCategories(data.categories);
      setProducts(data.products);
      setSettings(data.settings);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to connect to STIMART LUXURY storefront.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStoreData();
  }, [loadStoreData]);

  const handleAddToCart = (
    product: Product,
    size: string,
    color: string,
    quantity = 1
  ) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (i) => i.product.id === product.id && i.size === size && i.color === color
      );
      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: Math.min(product.stock, next[existingIdx].quantity + quantity),
        };
        return next;
      }
      return [...prev, { product, size, color, quantity: Math.min(product.stock, quantity) }];
    });
  };

  const handleBuyNow = (
    product: Product,
    size: string,
    color: string,
    quantity = 1
  ) => {
    handleAddToCart(product, size, color, quantity);
    setCartInitialStep('checkout');
    setCartOpen(true);
  };

  const handleUpdateQty = (
    productId: string,
    size: string,
    color: string,
    quantity: number
  ) => {
    if (quantity <= 0) {
      handleRemoveItem(productId, size, color);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.size === size && item.color === color
          ? { ...item, quantity: Math.min(item.product.stock, quantity) }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: string, size: string, color: string) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId && item.size === size && item.color === color)
      )
    );
  };

  const handleSelectCategory = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setCurrentPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#08080A] text-[#F7F6F2]">
      <Header
        currentPage={currentPage}
        onNavigate={(page) => {
          if (page === 'admin') setAdminInitialTab('products');
          setCurrentPage(page);
        }}
        cartCount={totalBagCount}
        onOpenCart={() => {
          setCartInitialStep('cart');
          setCartOpen(true);
        }}
      />

      <main className="flex-1">
        {loading && products.length === 0 ? (
          <div className="py-32 flex flex-col items-center justify-center gap-3 text-zinc-400">
            <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin" />
            <p className="text-sm">Loading STIMART LUXURY collection...</p>
          </div>
        ) : loadError ? (
          <div className="max-w-lg mx-auto my-20 p-6 rounded-xl bg-[#111115] border border-red-500/40 text-center space-y-4">
            <p className="font-display text-xl text-white">Storefront Connection Issue</p>
            <p className="text-sm text-zinc-400">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadStoreData()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Loading
            </button>
          </div>
        ) : (
          <>
            {currentPage === 'home' && (
              <HomePage
                categories={categories}
                products={products}
                settings={settings}
                onNavigate={setCurrentPage}
                onSelectCategory={handleSelectCategory}
                onSelectProduct={setActiveProduct}
                onAddToCart={(p, s, c) => {
                  handleAddToCart(p, s, c, 1);
                  setCartInitialStep('cart');
                  setCartOpen(true);
                }}
                onBuyNow={(p, s, c) => handleBuyNow(p, s, c, 1)}
                onOpenWholesaleModal={() => setWholesaleModalOpen(true)}
                onWhatsAppUnconfigured={(msg) => setWhatsappPrompt(msg)}
              />
            )}

            {currentPage === 'shop' && (
              <ShopPage
                categories={categories}
                products={products}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onSelectProduct={setActiveProduct}
                onAddToCart={(p, s, c) => {
                  handleAddToCart(p, s, c, 1);
                  setCartInitialStep('cart');
                  setCartOpen(true);
                }}
                onBuyNow={(p, s, c) => handleBuyNow(p, s, c, 1)}
              />
            )}

            {currentPage === 'wholesale' && (
              <WholesalePage
                products={products}
                settings={settings}
                onOpenWholesaleModal={() => setWholesaleModalOpen(true)}
                onSelectProduct={setActiveProduct}
                onWhatsAppUnconfigured={(msg) => setWhatsappPrompt(msg)}
              />
            )}

            {currentPage === 'about' && <AboutPage onNavigate={setCurrentPage} />}

            {currentPage === 'contact' && (
              <ContactPage
                settings={settings}
                onWhatsAppUnconfigured={(msg) => setWhatsappPrompt(msg)}
              />
            )}

            {currentPage === 'admin' && (
              <AdminDashboard
                categories={categories}
                products={products}
                settings={settings}
                initialTab={adminInitialTab}
                onRefreshStore={loadStoreData}
              />
            )}
          </>
        )}
      </main>

      <Footer
        categories={categories}
        settings={settings}
        onNavigate={setCurrentPage}
        onSelectCategory={handleSelectCategory}
        onWhatsAppUnconfigured={(msg) => setWhatsappPrompt(msg)}
      />

      {/* Pumping WhatsApp Button & Concierge */}
      <WhatsAppWidget
        settings={settings}
        cartItems={cartItems}
        externalPrompt={whatsappPrompt}
        onClearExternalPrompt={() => setWhatsappPrompt(null)}
        onGoToAdminSettings={() => {
          setAdminInitialTab('settings');
          setCurrentPage('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Product Detail Quick View */}
      <ProductDetailModal
        product={activeProduct}
        settings={settings}
        onClose={() => setActiveProduct(null)}
        onAddToCart={(p, s, c, qty) => handleAddToCart(p, s, c, qty)}
        onBuyNow={(p, s, c, qty) => handleBuyNow(p, s, c, qty)}
        onWhatsAppUnconfigured={(msg) => setWhatsappPrompt(msg)}
      />

      {/* Slide-Over Shopping Cart & Checkout */}
      <CartDrawer
        key={`${cartOpen}-${cartInitialStep}`}
        open={cartOpen}
        initialStep={cartInitialStep}
        items={cartItems}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        onOrderCompleted={() => {
          void loadStoreData();
        }}
        onWhatsAppUnconfigured={(msg) => {
          setCartOpen(false);
          setWhatsappPrompt(msg);
        }}
      />

      {/* Wholesale Price Request Modal */}
      <WholesaleModal
        open={wholesaleModalOpen}
        categories={categories}
        settings={settings}
        onClose={() => setWholesaleModalOpen(false)}
        onWhatsAppUnconfigured={(msg) => setWhatsappPrompt(msg)}
      />
    </div>
  );
}
