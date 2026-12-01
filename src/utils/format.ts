export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function sanitizeHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Fallback below
  }
  return '#';
}

export function cleanWhatsAppDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppLink(phoneDigits: string, message: string): string | null {
  const digits = cleanWhatsAppDigits(phoneDigits);
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatWhatsAppDisplay(phoneDigits: string): string {
  const digits = cleanWhatsAppDigits(phoneDigits);
  if (!digits) return 'Not configured';
  return `+${digits}`;
}
