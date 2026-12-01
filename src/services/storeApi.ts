import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  DELIVERY_METHODS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/seedCatalog';
import type {
  AdminAuthStatus,
  Category,
  ContactMessage,
  DeliveryMethodId,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types/store';

// In-memory Bearer token for local/hybrid admin session (never persisted in localStorage/sessionStorage)
let inMemoryAdminToken: string | null = null;

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (inMemoryAdminToken) {
    headers.Authorization = `Bearer ${inMemoryAdminToken}`;
  }
  return headers;
}

function mapSupabaseProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name || ''),
    slug: String(row.slug || ''),
    category: String(row.category || ''),
    price: Number(row.price || 0),
    wholesalePrice: Number(row.wholesale_price || row.price || 0),
    wholesaleMinQty: Number(row.wholesale_min_qty || 10),
    sizes: Array.isArray(row.sizes) ? row.sizes.map(String) : ['Standard'],
    colors: Array.isArray(row.colors) ? row.colors.map(String) : ['Black'],
    description: String(row.description || ''),
    imageUrl: String(row.image_url || '/src/assets/images/product_polos_tees_1796118567883.jpg'),
    stock: Number(row.stock || 0),
    featured: Boolean(row.featured),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function mapSupabaseCategory(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name || ''),
    slug: String(row.slug || ''),
    description: String(row.description || ''),
    displayOrder: Number(row.display_order || 0),
    isActive: row.is_active !== false,
  };
}

function mapSupabaseOrder(row: Record<string, unknown>): Order {
  const methodId = (row.delivery_method as DeliveryMethodId) || 'ph_same_day';
  const methodOpt = DELIVERY_METHODS.find((m) => m.id === methodId) || DELIVERY_METHODS[0];
  return {
    id: String(row.id),
    orderCode: String(row.order_code || ''),
    customerName: String(row.customer_name || ''),
    customerPhone: String(row.customer_phone || ''),
    customerEmail: String(row.customer_email || ''),
    deliveryAddress: String(row.delivery_address || ''),
    city: String(row.city || ''),
    state: String(row.state || ''),
    deliveryMethod: methodId,
    deliveryLabel: methodOpt.label,
    deliveryFee: Number(row.delivery_fee || 0),
    subtotal: Number(row.subtotal || 0),
    total: Number(row.total || 0),
    status: (row.status as OrderStatus) || 'Pending',
    items: Array.isArray(row.items) ? (row.items as OrderItemSnapshot[]) : [],
    notes: String(row.notes || ''),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export const storeApi = {
  async fetchBootstrap(): Promise<{
    categories: Category[];
    products: Product[];
    settings: StoreSettings;
    source: 'supabase' | 'server';
  }> {
    const envWhatsapp = ((import.meta.env.VITE_WHATSAPP_NUMBER as string) || '').replace(/[^\d]/g, '');

    if (isSupabaseConfigured && supabase) {
      try {
        const [catRes, prodRes, setRes] = await Promise.all([
          supabase.from('categories').select('*').order('display_order', { ascending: true }),
          supabase.from('products').select('*').order('created_at', { ascending: false }),
          supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
        ]);

        const categories =
          !catRes.error && catRes.data && catRes.data.length > 0
            ? catRes.data.map(mapSupabaseCategory)
            : INITIAL_CATEGORIES;
        const products =
          !prodRes.error && prodRes.data && prodRes.data.length > 0
            ? prodRes.data.map(mapSupabaseProduct)
            : INITIAL_PRODUCTS;
        const settings: StoreSettings =
          !setRes.error && setRes.data
            ? {
                whatsappNumber: String(setRes.data.whatsapp_number || envWhatsapp || ''),
                businessEmail: String(setRes.data.business_email || INITIAL_SETTINGS.businessEmail),
                locationLabel: String(setRes.data.location_label || INITIAL_SETTINGS.locationLabel),
                website: INITIAL_SETTINGS.website,
                instagramUrl: String(setRes.data.instagram_url || INITIAL_SETTINGS.instagramUrl),
                facebookUrl: String(setRes.data.facebook_url || INITIAL_SETTINGS.facebookUrl),
                tiktokUrl: String(setRes.data.tiktok_url || INITIAL_SETTINGS.tiktokUrl),
              }
            : { ...INITIAL_SETTINGS, whatsappNumber: envWhatsapp };

        return { categories, products, settings, source: 'supabase' };
      } catch {
        // Fall through to backend API
      }
    }

    try {
      const res = await fetch('/api/bootstrap');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        const settings: StoreSettings = {
          ...INITIAL_SETTINGS,
          ...data.settings,
          whatsappNumber: data.settings?.whatsappNumber || envWhatsapp || '',
        };
        return {
          categories: data.categories,
          products: data.products,
          settings,
          source: 'server',
        };
      }
    } catch {
      // Static hosting fallback (e.g. Vercel before Supabase env vars are added)
    }

    return {
      categories: INITIAL_CATEGORIES,
      products: INITIAL_PRODUCTS,
      settings: { ...INITIAL_SETTINGS, whatsappNumber: envWhatsapp },
      source: 'server',
    };
  },

  async getAdminStatus(): Promise<AdminAuthStatus> {
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getSession();
      return {
        mode: 'supabase',
        hasConfiguredPasscode: true,
        requiresFirstRunSetup: false,
        authenticated: Boolean(data.session),
        userEmail: data.session?.user?.email,
      };
    }

    const res = await fetch('/api/admin/status', { headers: authHeaders() });
    if (!res.ok) throw new Error('Unable to verify admin status.');
    return res.json();
  },

  async claimFirstRunAdmin(password: string): Promise<void> {
    const res = await fetch('/api/admin/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to set admin passcode.');
    inMemoryAdminToken = data.token;
  },

  async loginAdmin(credentials: { email?: string; password: string }): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      if (!credentials.email) throw new Error('Admin email is required.');
      const { error } = await supabase.auth.signInWithPassword({
        email: credentials.email.trim(),
        password: credentials.password,
      });
      if (error) throw new Error(error.message);
      return;
    }

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: credentials.password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Authentication failed.');
    inMemoryAdminToken = data.token;
  },

  async logoutAdmin(): Promise<void> {
    inMemoryAdminToken = null;
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
  },

  async createOrder(payload: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    deliveryAddress: string;
    city: string;
    state: string;
    deliveryMethod: DeliveryMethodId;
    notes: string;
    items: Array<{ product: Product; size: string; color: string; quantity: number }>;
  }): Promise<Order> {
    if (isSupabaseConfigured && supabase) {
      const deliveryOption =
        DELIVERY_METHODS.find((m) => m.id === payload.deliveryMethod) || DELIVERY_METHODS[0];
      const snapshots: OrderItemSnapshot[] = payload.items.map((item) => {
        const isWholesaleRate = item.quantity >= item.product.wholesaleMinQty;
        const unitPrice = isWholesaleRate ? item.product.wholesalePrice : item.product.price;
        return {
          productId: item.product.id,
          name: item.product.name,
          category: item.product.category,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
          isWholesaleRate,
          imageUrl: item.product.imageUrl,
        };
      });
      const subtotal = snapshots.reduce((sum, s) => sum + s.lineTotal, 0);
      const orderCode = `STL-${Math.floor(1000 + Math.random() * 9000)}`;
      const { data, error } = await supabase
        .from('orders')
        .insert({
          order_code: orderCode,
          customer_name: payload.customerName,
          customer_phone: payload.customerPhone,
          customer_email: payload.customerEmail,
          delivery_address: payload.deliveryAddress,
          city: payload.city,
          state: payload.state,
          delivery_method: payload.deliveryMethod,
          delivery_fee: deliveryOption.fee,
          subtotal,
          total: subtotal + deliveryOption.fee,
          status: 'Pending',
          items: snapshots,
          notes: payload.notes,
        })
        .select()
        .single();

      if (!error && data) {
        return mapSupabaseOrder(data as Record<string, unknown>);
      }
    }

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        customerEmail: payload.customerEmail,
        deliveryAddress: payload.deliveryAddress,
        city: payload.city,
        state: payload.state,
        deliveryMethod: payload.deliveryMethod,
        notes: payload.notes,
        items: payload.items.map((i) => ({
          productId: i.product.id,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not place order.');
    return data.order;
  },

  async fetchAdminOrders(): Promise<Order[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data.map(mapSupabaseOrder);
    }
    const res = await fetch('/api/orders', { headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load orders.');
    return data.orders;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select()
        .single();
      if (!error && data) return mapSupabaseOrder(data as Record<string, unknown>);
    }
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update order status.');
    return data.order;
  },

  async saveProduct(
    productInput: Omit<Product, 'id' | 'slug' | 'createdAt'>,
    existingId?: string
  ): Promise<Product> {
    if (isSupabaseConfigured && supabase) {
      const slugBase = productInput.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-');
      const dbPayload = {
        name: productInput.name,
        slug: existingId ? undefined : `${slugBase}-${Date.now().toString().slice(-4)}`,
        category: productInput.category,
        price: productInput.price,
        wholesale_price: productInput.wholesalePrice,
        wholesale_min_qty: productInput.wholesaleMinQty,
        sizes: productInput.sizes,
        colors: productInput.colors,
        description: productInput.description,
        image_url: productInput.imageUrl,
        stock: productInput.stock,
        featured: productInput.featured,
      };
      const query = existingId
        ? supabase.from('products').update(dbPayload).eq('id', existingId).select().single()
        : supabase.from('products').insert(dbPayload).select().single();
      const { data, error } = await query;
      if (!error && data) return mapSupabaseProduct(data as Record<string, unknown>);
    }

    const endpoint = existingId ? `/api/products/${existingId}` : '/api/products';
    const res = await fetch(endpoint, {
      method: existingId ? 'PATCH' : 'POST',
      headers: authHeaders(),
      body: JSON.stringify(productInput),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save product.');
    return data.product;
  },

  async deleteProduct(productId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (!error) return;
    }
    const res = await fetch(`/api/products/${productId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete product.');
    }
  },

  async saveCategory(name: string, description: string, existingId?: string): Promise<Category> {
    if (isSupabaseConfigured && supabase) {
      const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
      const query = existingId
        ? supabase.from('categories').update({ name, slug, description }).eq('id', existingId).select().single()
        : supabase.from('categories').insert({ name, slug, description }).select().single();
      const { data, error } = await query;
      if (!error && data) return mapSupabaseCategory(data as Record<string, unknown>);
    }

    const endpoint = existingId ? `/api/categories/${existingId}` : '/api/categories';
    const res = await fetch(endpoint, {
      method: existingId ? 'PATCH' : 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ name, description }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save category.');
    return data.category;
  },

  async deleteCategory(categoryId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('categories').delete().eq('id', categoryId);
      if (!error) return;
    }
    const res = await fetch(`/api/categories/${categoryId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete category.');
    }
  },

  async uploadProductImage(file: File): Promise<string> {
    if (file.size > 4 * 1024 * 1024) {
      throw new Error('Image must be 4MB or smaller.');
    }

    if (isSupabaseConfigured && supabase) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('product-images').upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });
      if (!error) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
        return data.publicUrl;
      }
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Unable to read selected image file.'));
      reader.readAsDataURL(file);
    });

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ dataUrl }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Image upload failed.');
    return data.url;
  },

  async updateSettings(next: Partial<StoreSettings>): Promise<StoreSettings> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('store_settings')
        .upsert({
          id: 1,
          whatsapp_number: next.whatsappNumber,
          business_email: next.businessEmail,
          location_label: next.locationLabel,
          instagram_url: next.instagramUrl,
          facebook_url: next.facebookUrl,
          tiktok_url: next.tiktokUrl,
        })
        .select()
        .single();
      if (!error && data) {
        return {
          whatsappNumber: String(data.whatsapp_number || ''),
          businessEmail: String(data.business_email || ''),
          locationLabel: String(data.location_label || ''),
          website: 'stimartluxury.com',
          instagramUrl: String(data.instagram_url || ''),
          facebookUrl: String(data.facebook_url || ''),
          tiktokUrl: String(data.tiktok_url || ''),
        };
      }
    }

    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(next),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update store settings.');
    return data.settings;
  },

  async submitContactMessage(payload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    inquiryType: 'contact' | 'wholesale';
  }): Promise<ContactMessage> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('contact_messages')
        .insert({
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          subject: payload.subject,
          message: payload.message,
          inquiry_type: payload.inquiryType,
        })
        .select()
        .single();
      if (!error && data) {
        return {
          id: String(data.id),
          name: String(data.name),
          email: String(data.email),
          phone: String(data.phone || ''),
          subject: String(data.subject),
          message: String(data.message),
          inquiryType: data.inquiry_type === 'wholesale' ? 'wholesale' : 'contact',
          createdAt: String(data.created_at),
        };
      }
    }

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to submit message.');
    return data.message;
  },

  async fetchContactMessages(): Promise<ContactMessage[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((row) => ({
          id: String(row.id),
          name: String(row.name),
          email: String(row.email),
          phone: String(row.phone || ''),
          subject: String(row.subject),
          message: String(row.message),
          inquiryType: row.inquiry_type === 'wholesale' ? 'wholesale' : 'contact',
          createdAt: String(row.created_at),
        }));
      }
    }

    const res = await fetch('/api/contact', { headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load inquiries.');
    return data.messages;
  },
};
