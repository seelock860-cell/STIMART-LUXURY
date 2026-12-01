import {
  Check,
  Database,
  Edit3,
  FolderPlus,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Package,
  Plus,
  Settings,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { storeApi } from '../services/storeApi';
import type {
  AdminAuthStatus,
  Category,
  ContactMessage,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types/store';
import { cleanWhatsAppDigits, formatNaira } from '../utils/format';

interface AdminDashboardProps {
  categories: Category[];
  products: Product[];
  settings: StoreSettings;
  initialTab?: 'products' | 'orders' | 'categories' | 'inquiries' | 'settings';
  onRefreshStore: () => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

export function AdminDashboard({
  categories,
  products,
  settings,
  initialTab = 'products',
  onRefreshStore,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'products' | 'orders' | 'categories' | 'inquiries' | 'settings'
  >(initialTab);

  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Product editor modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState(categories[0]?.name || 'Polo Shirts');
  const [prodPrice, setProdPrice] = useState('35000');
  const [prodWholesalePrice, setProdWholesalePrice] = useState('26000');
  const [prodWholesaleMin, setProdWholesaleMin] = useState('10');
  const [prodStock, setProdStock] = useState('25');
  const [prodSizes, setProdSizes] = useState('M, L, XL, 2XL');
  const [prodColors, setProdColors] = useState('Obsidian Black, Gold Accent');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState(
    '/src/assets/images/product_polos_tees_1796118567883.jpg'
  );
  const [prodFeatured, setProdFeatured] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category editor state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Settings state
  const [whatsappInput, setWhatsappInput] = useState(settings.whatsappNumber);
  const [emailInput, setEmailInput] = useState(settings.businessEmail);
  const [locationInput, setLocationInput] = useState(settings.locationLabel);
  const [igInput, setIgInput] = useState(settings.instagramUrl);
  const [fbInput, setFbInput] = useState(settings.facebookUrl);
  const [ttInput, setTtInput] = useState(settings.tiktokUrl);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setWhatsappInput(settings.whatsappNumber);
    setEmailInput(settings.businessEmail);
    setLocationInput(settings.locationLabel);
    setIgInput(settings.instagramUrl);
    setFbInput(settings.facebookUrl);
    setTtInput(settings.tiktokUrl);
  }, [settings]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadAdminStatus = async () => {
    setAuthLoading(true);
    try {
      const status = await storeApi.getAdminStatus();
      setAuthStatus(status);
      if (status.authenticated) {
        await loadAdminData();
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to check admin status.');
    } finally {
      setAuthLoading(false);
    }
  };

  const loadAdminData = async () => {
    setDataLoading(true);
    try {
      const [ordList, msgList] = await Promise.all([
        storeApi.fetchAdminOrders(),
        storeApi.fetchContactMessages(),
      ]);
      setOrders(ordList);
      setMessages(msgList);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminStatus();
  }, []);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setErrorMsg(null);
    setTimeout(() => setFeedback(null), 3200);
  };

  const handleFirstRunClaim = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (loginPassword.length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (loginPassword !== confirmPassword) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      await storeApi.claimFirstRunAdmin(loginPassword);
      setLoginPassword('');
      setConfirmPassword('');
      await loadAdminStatus();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not set admin passcode.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      await storeApi.loginAdmin({ email: loginEmail, password: loginPassword });
      setLoginPassword('');
      await loadAdminStatus();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await storeApi.logoutAdmin();
    setOrders([]);
    setMessages([]);
    await loadAdminStatus();
  };

  const openNewProductModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory(categories[0]?.name || 'Polo Shirts');
    setProdPrice('35000');
    setProdWholesalePrice('26000');
    setProdWholesaleMin('10');
    setProdStock('30');
    setProdSizes('M, L, XL, 2XL');
    setProdColors('Obsidian Black, Gold Accent');
    setProdDesc('');
    setProdImageUrl('/src/assets/images/product_polos_tees_1796118567883.jpg');
    setProdFeatured(true);
    setProductModalOpen(true);
  };

  const openEditProductModal = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPrice(String(p.price));
    setProdWholesalePrice(String(p.wholesalePrice));
    setProdWholesaleMin(String(p.wholesaleMinQty));
    setProdStock(String(p.stock));
    setProdSizes(p.sizes.join(', '));
    setProdColors(p.colors.join(', '));
    setProdDesc(p.description);
    setProdImageUrl(p.imageUrl);
    setProdFeatured(p.featured);
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setErrorMsg(null);
    try {
      const uploadedUrl = await storeApi.uploadProductImage(file);
      setProdImageUrl(uploadedUrl);
      showToast('Product image uploaded.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    setErrorMsg(null);
    try {
      await storeApi.saveProduct(
        {
          name: prodName.trim(),
          category: prodCategory,
          price: Number(prodPrice),
          wholesalePrice: Number(prodWholesalePrice),
          wholesaleMinQty: Number(prodWholesaleMin),
          stock: Number(prodStock),
          sizes: prodSizes
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          colors: prodColors
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean),
          description: prodDesc.trim(),
          imageUrl: prodImageUrl.trim(),
          featured: prodFeatured,
        },
        editingProduct?.id
      );
      setProductModalOpen(false);
      await onRefreshStore();
      showToast(editingProduct ? 'Product updated.' : 'New product published.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setErrorMsg(null);
    try {
      await storeApi.deleteProduct(product.id);
      await onRefreshStore();
      showToast(`Deleted "${product.name}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setErrorMsg(null);
    try {
      const updated = await storeApi.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Order ${updated.orderCode} marked as ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update order status.');
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setErrorMsg(null);
    try {
      await storeApi.saveCategory(newCatName.trim(), newCatDesc.trim(), editingCatId || undefined);
      setNewCatName('');
      setNewCatDesc('');
      setEditingCatId(null);
      await onRefreshStore();
      showToast(editingCatId ? 'Category updated.' : 'Category created.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save category.');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setErrorMsg(null);
    try {
      await storeApi.deleteCategory(id);
      await onRefreshStore();
      showToast('Category removed.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setErrorMsg(null);
    try {
      await storeApi.updateSettings({
        whatsappNumber: cleanWhatsAppDigits(whatsappInput),
        businessEmail: emailInput.trim(),
        locationLabel: locationInput.trim(),
        instagramUrl: igInput.trim(),
        facebookUrl: fbInput.trim(),
        tiktokUrl: ttInput.trim(),
      });
      await onRefreshStore();
      showToast('Store settings saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save store settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-3">
        <Loader2 className="w-7 h-7 text-[#D4AF37] animate-spin mx-auto" />
        <p className="text-sm text-zinc-400">Verifying admin session...</p>
      </div>
    );
  }

  // Protected Login / First-Run Setup Gate
  if (!authStatus?.authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="p-8 rounded-xl bg-[#111115] border border-[#D4AF37]/35 space-y-6 shadow-2xl">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] mx-auto flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-white">
              {authStatus?.requiresFirstRunSetup
                ? 'Initialize Admin Access'
                : 'STIMART LUXURY Admin'}
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {authStatus?.mode === 'supabase'
                ? 'Sign in with your Supabase administrator account to manage products, orders, and store settings.'
                : authStatus?.requiresFirstRunSetup
                  ? 'Set your first-run owner passcode (min. 8 characters) to lock and protect the STIMART LUXURY Admin Dashboard.'
                  : 'Enter your administrator passcode to unlock inventory, orders, and WhatsApp settings.'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-md bg-red-500/15 border border-red-500/40 text-xs text-red-200">
              {authError}
            </div>
          )}

          {authStatus?.requiresFirstRunSetup ? (
            <form onSubmit={handleFirstRunClaim} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Create Admin Passcode *</label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Confirm Passcode *</label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-50 cursor-pointer"
              >
                {authSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Claim & Unlock Admin Dashboard
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {authStatus?.mode === 'supabase' && (
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Admin Email *</label>
                  <input
                    required
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@stimartluxury.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  {authStatus?.mode === 'supabase' ? 'Password *' : 'Admin Passcode *'}
                </label>
                <input
                  required
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-50 cursor-pointer"
              >
                {authSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign In to Dashboard
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
            Protected Owner Console
          </p>
          <h1 className="font-display text-3xl font-semibold text-white">
            STIMART LUXURY Admin
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400 inline-flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[#D4AF37]" />
            {isSupabaseConfigured ? 'Supabase Connected' : 'Express Store Active'}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-white/15 text-zinc-200 rounded-md hover:border-red-400 hover:text-red-300 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg bg-[#111115] border border-white/10">
          <p className="text-xs text-zinc-400">Catalogue Products</p>
          <p className="text-2xl font-mono font-semibold text-white tabular-nums mt-1">
            {products.length}
          </p>
        </div>
        <div className="p-5 rounded-lg bg-[#111115] border border-white/10">
          <p className="text-xs text-zinc-400">Customer Orders</p>
          <p className="text-2xl font-mono font-semibold text-white tabular-nums mt-1">
            {orders.length}
          </p>
        </div>
        <div className="p-5 rounded-lg bg-[#111115] border border-white/10">
          <p className="text-xs text-zinc-400">Order Volume</p>
          <p className="text-2xl font-mono font-semibold text-[#D4AF37] tabular-nums mt-1">
            {formatNaira(totalRevenue)}
          </p>
        </div>
        <div className="p-5 rounded-lg bg-[#111115] border border-white/10">
          <p className="text-xs text-zinc-400">Active Categories</p>
          <p className="text-2xl font-mono font-semibold text-white tabular-nums mt-1">
            {categories.length}
          </p>
        </div>
      </div>

      {/* Notifications */}
      {feedback && (
        <div className="p-3.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-sm text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-md bg-red-500/15 border border-red-500/40 text-sm text-red-200">
          {errorMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 pb-3">
        {[
          { id: 'products', label: 'Products', icon: Package },
          { id: 'orders', label: 'Orders', icon: ShoppingCart },
          { id: 'categories', label: 'Categories', icon: FolderPlus },
          { id: 'inquiries', label: 'Inquiries', icon: Mail },
          { id: 'settings', label: 'Store & WhatsApp Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D4AF37] text-[#08080A]'
                  : 'bg-[#121216] text-zinc-300 border border-white/10 hover:border-[#D4AF37]/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl text-white">Inventory & Pricing</h2>
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#101014]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-[#15151B] text-xs uppercase tracking-wider text-zinc-400">
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Retail</th>
                  <th className="py-3 px-4 text-right">Wholesale</th>
                  <th className="py-3 px-4 text-right">Stock</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-11 h-11 rounded object-cover bg-[#18181E] shrink-0"
                        />
                        <div>
                          <p className="font-medium text-white">{p.name}</p>
                          <p className="text-xs text-zinc-400">{p.sizes.join(', ')}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-zinc-300">{p.category}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-white">
                      {formatNaira(p.price)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#D4AF37]">
                      {formatNaira(p.wholesalePrice)} ({p.wholesaleMinQty}+)
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-zinc-300">
                      {p.stock}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProductModal(p)}
                          className="p-2 rounded border border-white/15 text-zinc-300 hover:text-[#D4AF37] hover:border-[#D4AF37] cursor-pointer"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p)}
                          className="p-2 rounded border border-white/15 text-zinc-300 hover:text-red-400 hover:border-red-400 cursor-pointer"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-white">Customer Orders</h2>
            <button
              type="button"
              onClick={() => void loadAdminData()}
              className="px-3.5 py-2 text-xs font-medium border border-white/15 text-zinc-300 rounded-md hover:border-[#D4AF37] cursor-pointer"
            >
              Refresh Orders
            </button>
          </div>

          {dataLoading ? (
            <div className="py-12 text-center text-sm text-zinc-400">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center bg-[#101014] border border-white/10 rounded-lg text-sm text-zinc-400">
              No orders placed yet.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 rounded-lg bg-[#101014] border border-white/10 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-[#D4AF37]">
                          {order.orderCode}
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {order.customerName}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        {order.customerPhone} · {order.deliveryAddress}, {order.city}, {order.state}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {formatNaira(order.total)}
                      </span>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Order status for ${order.orderCode}`}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#18181E] border border-[#D4AF37]/50 rounded text-[#F5E199] focus:outline-none"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
                    {order.items.map((item, i) => (
                      <div
                        key={i}
                        className="flex justify-between gap-2 p-2 rounded bg-[#16161C]"
                      >
                        <span>
                          {item.name} ({item.size}, {item.color}) × {item.quantity}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatNaira(item.lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSaveCategory}
              className="p-6 rounded-lg bg-[#101014] border border-white/10 space-y-4"
            >
              <h2 className="font-display text-xl text-white">
                {editingCatId ? 'Edit Category' : 'Add Product Category'}
              </h2>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Category Name *</label>
                <input
                  required
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Blazers & Jackets"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short editorial description"
                  className="w-full px-3.5 py-2 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] cursor-pointer"
                >
                  {editingCatId ? 'Update Category' : 'Create Category'}
                </button>
                {editingCatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(null);
                      setNewCatName('');
                      setNewCatDesc('');
                    }}
                    className="px-4 py-2.5 text-xs border border-white/15 text-zinc-300 rounded-md cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 rounded-lg bg-[#101014] border border-white/10 flex items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-semibold text-white text-sm">{cat.name}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{cat.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(cat.id);
                      setNewCatName(cat.name);
                      setNewCatDesc(cat.description);
                    }}
                    className="p-2 rounded border border-white/15 text-zinc-300 hover:text-[#D4AF37] cursor-pointer"
                    aria-label={`Edit ${cat.name}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-2 rounded border border-white/15 text-zinc-300 hover:text-red-400 cursor-pointer"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl text-white">
            Customer & Wholesale Inquiries
          </h2>
          {messages.length === 0 ? (
            <div className="py-12 text-center bg-[#101014] border border-white/10 rounded-lg text-sm text-zinc-400">
              No contact or wholesale inquiries received yet.
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="p-5 rounded-lg bg-[#101014] border border-white/10 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-white text-sm">{m.name}</span>
                    <span className="text-xs text-[#D4AF37] uppercase tracking-wider">
                      {m.inquiryType}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    {m.email} {m.phone ? `· ${m.phone}` : ''} · {m.subject}
                  </p>
                  <p className="text-sm text-zinc-200 whitespace-pre-line pt-1">{m.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: STORE & WHATSAPP SETTINGS */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 p-6 rounded-xl bg-[#101014] border border-white/10 space-y-4"
          >
            <h2 className="font-display text-xl text-white">
              Configurable WhatsApp & Store Details
            </h2>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Business WhatsApp Number (International digits, e.g. 2348012345678)
              </label>
              <input
                type="text"
                value={whatsappInput}
                onChange={(e) => setWhatsappInput(e.target.value)}
                placeholder="Enter your official WhatsApp number"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
              />
              <p className="text-xs text-zinc-500 mt-1">
                All WhatsApp buttons across the storefront and checkout immediately use this
                number.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Business Email</label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Showroom Location</label>
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={igInput}
                  onChange={(e) => setIgInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Facebook URL</label>
                <input
                  type="url"
                  value={fbInput}
                  onChange={(e) => setFbInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">TikTok URL</label>
                <input
                  type="url"
                  value={ttInput}
                  onChange={(e) => setTtInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-50 cursor-pointer"
            >
              {savingSettings && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Store Settings
            </button>
          </form>

          <div className="lg:col-span-5 p-6 rounded-xl bg-[#101014] border border-white/10 space-y-4">
            <h3 className="font-display text-lg text-white">Supabase Integration Status</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {isSupabaseConfigured
                ? 'Supabase client is active via VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Products, orders, storage images, and auth sync directly with your Supabase project.'
                : 'To connect your live Supabase project, add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment secrets and run the schema in supabase/schema.sql inside your Supabase SQL Editor.'}
            </p>
            <div className="p-3.5 rounded bg-[#09090C] border border-white/10 text-xs font-mono text-zinc-300 space-y-1">
              <p>Tables: categories, products, orders</p>
              <p>Tables: store_settings, contact_messages</p>
              <p>Storage Bucket: product-images</p>
              <p>Security: RLS enabled · Secret keys server-only</p>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT ADD / EDIT MODAL */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? 'Edit Product' : 'Add Product'}
        >
          <div className="w-full max-w-2xl bg-[#111115] border border-[#D4AF37]/40 rounded-xl shadow-2xl overflow-hidden my-auto">
            <div className="px-6 py-4 bg-[#0B0B0E] border-b border-white/10 flex items-center justify-between">
              <h2 className="font-display text-xl text-white">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close product modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Category *</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Retail (₦) *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Wholesale (₦) *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={prodWholesalePrice}
                    onChange={(e) => setProdWholesalePrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Bulk MOQ</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={prodWholesaleMin}
                    onChange={(e) => setProdWholesaleMin(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Stock Qty *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={prodSizes}
                    onChange={(e) => setProdSizes(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Colours (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={prodColors}
                    onChange={(e) => setProdColors(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs text-zinc-400">
                  Product Image (Upload file or paste URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <input
                    type="text"
                    value={prodImageUrl}
                    onChange={(e) => setProdImageUrl(e.target.value)}
                    placeholder="/src/assets/images/..."
                    className="flex-1 px-3.5 py-2 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold border border-[#D4AF37]/50 text-[#F5E199] rounded-md hover:bg-[#D4AF37]/15 cursor-pointer whitespace-nowrap">
                    {uploadingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4" />
                    )}
                    {uploadingImage ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodFeatured}
                  onChange={(e) => setProdFeatured(e.target.checked)}
                  className="accent-[#D4AF37]"
                />
                Feature this product on Homepage
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-medium border border-white/15 text-zinc-300 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-50 cursor-pointer"
                >
                  {savingProduct && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingProduct ? 'Save Changes' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
