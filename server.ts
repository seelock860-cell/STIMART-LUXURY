import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  DELIVERY_METHODS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from './src/data/seedCatalog.ts';
import type {
  Category,
  ContactMessage,
  DeliveryMethodId,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  Product,
  StoreSettings,
} from './src/types/store.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// In-memory runtime store (used when Supabase is not yet configured, or as fast fallback)
const state: {
  categories: Category[];
  products: Product[];
  orders: Order[];
  messages: ContactMessage[];
  settings: StoreSettings;
  claimedAdminHash: string | null;
} = {
  categories: INITIAL_CATEGORIES.map((c) => ({ ...c })),
  products: INITIAL_PRODUCTS.map((p) => ({ ...p, sizes: [...p.sizes], colors: [...p.colors] })),
  orders: [
    {
      id: 'ord-seed-1',
      orderCode: 'STL-8041',
      customerName: 'Chinedu Okafor',
      customerPhone: '+234 803 000 0192',
      customerEmail: 'chinedu.o@example.ng',
      deliveryAddress: '14 Tombia Extension, GRA Phase 2',
      city: 'Port Harcourt',
      state: 'Rivers State',
      deliveryMethod: 'ph_same_day',
      deliveryLabel: 'Port Harcourt Express Dispatch',
      deliveryFee: 3500,
      subtotal: 153000,
      total: 156500,
      status: 'Confirmed',
      items: [
        {
          productId: 'prod-06',
          name: 'Imperial Calfskin Gold-Bar Loafers',
          category: 'Shoes',
          size: '43',
          color: 'Obsidian Calf',
          quantity: 1,
          unitPrice: 115000,
          lineTotal: 115000,
          isWholesaleRate: false,
          imageUrl: '/src/assets/images/product_luxury_shoes_1796118568531.jpg',
        },
        {
          productId: 'prod-01',
          name: 'Sovereign Mercerized Knit Polo',
          category: 'Polo Shirts',
          size: 'L',
          color: 'Obsidian Black',
          quantity: 1,
          unitPrice: 38000,
          lineTotal: 38000,
          isWholesaleRate: false,
          imageUrl: '/src/assets/images/product_polos_tees_1796118567883.jpg',
        },
      ],
      notes: 'Call on arrival at GRA gate.',
      createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
    },
  ],
  messages: [],
  settings: {
    ...INITIAL_SETTINGS,
    whatsappNumber: (process.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, ''),
  },
  claimedAdminHash: null,
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function signSessionToken(role: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      role,
      exp: Date.now() + 12 * 60 * 60 * 1000,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject invalid or unsafe URLs
  }
  return '';
}

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));
  app.use('/uploads', express.static(uploadsDir));

  // Public bootstrap endpoint
  app.get('/api/bootstrap', (_req, res) => {
    res.json({
      categories: [...state.categories].sort((a, b) => a.displayOrder - b.displayOrder),
      products: state.products,
      settings: state.settings,
    });
  });

  // Admin authentication status & first-run bootstrap
  app.get('/api/admin/status', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    const hasConfigured = Boolean(envPasscode) || Boolean(state.claimedAdminHash);
    const token = extractBearerToken(req);
    res.json({
      mode: 'local',
      hasConfiguredPasscode: hasConfigured,
      requiresFirstRunSetup: !hasConfigured,
      authenticated: verifySessionToken(token),
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    if (envPasscode || state.claimedAdminHash) {
      res.status(409).json({ error: 'Admin access has already been configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters.' });
      return;
    }
    state.claimedAdminHash = hashPassword(password);
    const token = signSessionToken('admin');
    res.status(201).json({ token, authenticated: true });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    let valid = false;
    if (envPasscode) {
      valid = verifyEnvPasscode(password, envPasscode);
    } else if (state.claimedAdminHash) {
      valid = verifyPasswordHash(password, state.claimedAdminHash);
    } else {
      res.status(400).json({ error: 'Admin passcode is not yet set. Complete initial setup first.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = signSessionToken('admin');
    res.json({ token, authenticated: true });
  });

  // Products CRUD
  app.get('/api/products', (_req, res) => {
    res.json({ products: state.products });
  });

  app.post('/api/products', requireAdmin, (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    const price = Number(body.price);
    const wholesalePrice = Number(body.wholesalePrice ?? Math.round(price * 0.75));
    const wholesaleMinQty = Math.max(1, Math.floor(Number(body.wholesaleMinQty ?? 10)));
    const stock = Math.max(0, Math.floor(Number(body.stock ?? 0)));
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const imageUrl = sanitizeImageUrl(typeof body.imageUrl === 'string' ? body.imageUrl : '');
    const sizes = Array.isArray(body.sizes)
      ? body.sizes.map((s: unknown) => String(s).trim()).filter(Boolean)
      : ['M', 'L', 'XL'];
    const colors = Array.isArray(body.colors)
      ? body.colors.map((c: unknown) => String(c).trim()).filter(Boolean)
      : ['Obsidian Black'];

    if (!name || !category || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Valid product name, category, and positive price are required.' });
      return;
    }

    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name,
      slug: `${slugify(name)}-${crypto.randomBytes(2).toString('hex')}`,
      category,
      price,
      wholesalePrice: Number.isFinite(wholesalePrice) && wholesalePrice > 0 ? wholesalePrice : price,
      wholesaleMinQty,
      sizes: sizes.length > 0 ? sizes : ['Standard'],
      colors: colors.length > 0 ? colors : ['Black'],
      description: description || 'Crafted for modern luxury menswear comfort and durability.',
      imageUrl: imageUrl || '/src/assets/images/product_polos_tees_1796118567883.jpg',
      stock,
      featured: Boolean(body.featured),
      createdAt: new Date().toISOString(),
    };

    state.products.unshift(product);
    res.status(201).json({ product });
  });

  app.patch('/api/products/:id', requireAdmin, (req, res) => {
    const idx = state.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = state.products[idx];
    const body = req.body || {};

    const nextPrice = body.price !== undefined ? Number(body.price) : existing.price;
    const nextWholesale =
      body.wholesalePrice !== undefined ? Number(body.wholesalePrice) : existing.wholesalePrice;
    const nextStock =
      body.stock !== undefined ? Math.max(0, Math.floor(Number(body.stock))) : existing.stock;

    if (!Number.isFinite(nextPrice) || nextPrice <= 0 || !Number.isFinite(nextWholesale) || nextWholesale <= 0) {
      res.status(400).json({ error: 'Prices must be positive numbers.' });
      return;
    }

    const updated: Product = {
      ...existing,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : existing.name,
      category:
        typeof body.category === 'string' && body.category.trim()
          ? body.category.trim()
          : existing.category,
      price: nextPrice,
      wholesalePrice: nextWholesale,
      wholesaleMinQty:
        body.wholesaleMinQty !== undefined
          ? Math.max(1, Math.floor(Number(body.wholesaleMinQty)))
          : existing.wholesaleMinQty,
      stock: nextStock,
      description:
        typeof body.description === 'string' ? body.description.trim() : existing.description,
      imageUrl:
        typeof body.imageUrl === 'string' && sanitizeImageUrl(body.imageUrl)
          ? sanitizeImageUrl(body.imageUrl)
          : existing.imageUrl,
      sizes: Array.isArray(body.sizes)
        ? body.sizes.map((s: unknown) => String(s).trim()).filter(Boolean)
        : existing.sizes,
      colors: Array.isArray(body.colors)
        ? body.colors.map((c: unknown) => String(c).trim()).filter(Boolean)
        : existing.colors,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
    };

    state.products[idx] = updated;
    res.json({ product: updated });
  });

  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    const idx = state.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    state.products.splice(idx, 1);
    res.json({ deleted: true });
  });

  // Categories CRUD
  app.post('/api/categories', requireAdmin, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    if (state.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      res.status(409).json({ error: 'Category already exists.' });
      return;
    }
    const category: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 6)}`,
      name,
      slug: slugify(name),
      description,
      displayOrder: state.categories.length + 1,
      isActive: true,
    };
    state.categories.push(category);
    res.status(201).json({ category });
  });

  app.patch('/api/categories/:id', requireAdmin, (req, res) => {
    const idx = state.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const existing = state.categories[idx];
    const nextName =
      typeof req.body?.name === 'string' && req.body.name.trim()
        ? req.body.name.trim()
        : existing.name;

    if (nextName !== existing.name) {
      state.products = state.products.map((p) =>
        p.category === existing.name ? { ...p, category: nextName } : p
      );
    }

    const updated: Category = {
      ...existing,
      name: nextName,
      slug: slugify(nextName),
      description:
        typeof req.body?.description === 'string'
          ? req.body.description.trim()
          : existing.description,
      isActive:
        req.body?.isActive !== undefined ? Boolean(req.body.isActive) : existing.isActive,
    };
    state.categories[idx] = updated;
    res.json({ category: updated });
  });

  app.delete('/api/categories/:id', requireAdmin, (req, res) => {
    const idx = state.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    state.categories.splice(idx, 1);
    res.json({ deleted: true });
  });

  // Orders: Admin read/update + Public checkout with server-side pricing
  app.get('/api/orders', requireAdmin, (_req, res) => {
    res.json({ orders: state.orders });
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body || {};
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
    const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.trim() : '';
    const deliveryAddress =
      typeof body.deliveryAddress === 'string' ? body.deliveryAddress.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const stateName = typeof body.state === 'string' ? body.state.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    const deliveryMethod = body.deliveryMethod as DeliveryMethodId;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !deliveryAddress || !city || !stateName) {
      res.status(400).json({ error: 'Please complete all required delivery details.' });
      return;
    }
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    const deliveryOption =
      DELIVERY_METHODS.find((m) => m.id === deliveryMethod) || DELIVERY_METHODS[0];

    const snapshots: OrderItemSnapshot[] = [];
    let subtotal = 0;

    for (const item of rawItems) {
      const productId = typeof item?.productId === 'string' ? item.productId : '';
      const qty = Math.floor(Number(item?.quantity));
      const size = typeof item?.size === 'string' ? item.size.trim() : 'Standard';
      const color = typeof item?.color === 'string' ? item.color.trim() : 'Standard';

      const product = state.products.find((p) => p.id === productId);
      if (!product || !Number.isFinite(qty) || qty <= 0) {
        res.status(400).json({ error: 'Invalid item in order.' });
        return;
      }
      if (product.stock < qty) {
        res.status(400).json({ error: `Insufficient stock for ${product.name}.` });
        return;
      }

      const isWholesaleRate = qty >= product.wholesaleMinQty;
      const unitPrice = isWholesaleRate ? product.wholesalePrice : product.price;
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      snapshots.push({
        productId: product.id,
        name: product.name,
        category: product.category,
        size,
        color,
        quantity: qty,
        unitPrice,
        lineTotal,
        isWholesaleRate,
        imageUrl: product.imageUrl,
      });
    }

    // Decrement stock after validation passes
    for (const snap of snapshots) {
      const product = state.products.find((p) => p.id === snap.productId);
      if (product) {
        product.stock = Math.max(0, product.stock - snap.quantity);
      }
    }

    const order: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderCode: `STL-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName,
      customerPhone,
      customerEmail,
      deliveryAddress,
      city,
      state: stateName,
      deliveryMethod: deliveryOption.id,
      deliveryLabel: deliveryOption.label,
      deliveryFee: deliveryOption.fee,
      subtotal,
      total: subtotal + deliveryOption.fee,
      status: 'Pending',
      items: snapshots,
      notes,
      createdAt: new Date().toISOString(),
    };

    state.orders.unshift(order);
    res.status(201).json({ order });
  });

  app.patch('/api/orders/:id', requireAdmin, (req, res) => {
    const order = state.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const status = req.body?.status as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    order.status = status;
    res.json({ order });
  });

  // Contact & Wholesale inquiries
  app.post('/api/contact', (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : 'General Inquiry';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const inquiryType = body.inquiryType === 'wholesale' ? 'wholesale' : 'contact';

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }

    const entry: ContactMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      subject,
      message,
      inquiryType,
      createdAt: new Date().toISOString(),
    };
    state.messages.unshift(entry);
    res.status(201).json({ message: entry });
  });

  app.get('/api/contact', requireAdmin, (_req, res) => {
    res.json({ messages: state.messages });
  });

  // Store settings (including configurable WhatsApp number)
  app.patch('/api/settings', requireAdmin, (req, res) => {
    const body = req.body || {};
    if (typeof body.whatsappNumber === 'string') {
      state.settings.whatsappNumber = body.whatsappNumber.replace(/[^\d]/g, '');
    }
    if (typeof body.businessEmail === 'string' && body.businessEmail.trim()) {
      state.settings.businessEmail = body.businessEmail.trim();
    }
    if (typeof body.locationLabel === 'string' && body.locationLabel.trim()) {
      state.settings.locationLabel = body.locationLabel.trim();
    }
    if (typeof body.instagramUrl === 'string') {
      state.settings.instagramUrl = sanitizeImageUrl(body.instagramUrl) || state.settings.instagramUrl;
    }
    if (typeof body.facebookUrl === 'string') {
      state.settings.facebookUrl = sanitizeImageUrl(body.facebookUrl) || state.settings.facebookUrl;
    }
    if (typeof body.tiktokUrl === 'string') {
      state.settings.tiktokUrl = sanitizeImageUrl(body.tiktokUrl) || state.settings.tiktokUrl;
    }
    res.json({ settings: state.settings });
  });

  // Secure image upload endpoint (with strict MIME & path confinement)
  app.post('/api/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Invalid image format. Upload JPEG, PNG, or WebP.' });
      return;
    }
    const mime = match[1];
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be 4MB or smaller.' });
      return;
    }

    const fileName = `product-${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(uploadsDir, fileName);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // Vite / Static serving
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STIMART LUXURY server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
