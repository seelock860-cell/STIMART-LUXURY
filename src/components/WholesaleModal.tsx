import { CheckCircle2, Loader2, MessageCircle, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { storeApi } from '../services/storeApi';
import type { Category, StoreSettings } from '../types/store';
import { buildWhatsAppLink } from '../utils/format';

interface WholesaleModalProps {
  open: boolean;
  categories: Category[];
  settings: StoreSettings;
  onClose: () => void;
  onWhatsAppUnconfigured: (prefill: string) => void;
}

export function WholesaleModal({
  open,
  categories,
  settings,
  onClose,
  onWhatsAppUnconfigured,
}: WholesaleModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Polo Shirts', 'T-Shirts']);
  const [quantityEstimate, setQuantityEstimate] = useState('20 – 50 Pieces');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const toggleCategory = (catName: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  };

  const wholesaleMessage = [
    'Hello STIMART LUXURY Wholesale Desk, I would like to request wholesale prices:',
    `• Name / Business: ${name || 'Prospective Stockist'}${businessName ? ` (${businessName})` : ''}`,
    `• Categories: ${selectedCategories.join(', ') || 'All Categories'}`,
    `• Estimated Volume: ${quantityEstimate}`,
    notes ? `• Details: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const waHref = buildWhatsAppLink(settings.whatsappNumber, wholesaleMessage);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await storeApi.submitContactMessage({
        name: businessName ? `${name} (${businessName})` : name,
        email,
        phone,
        subject: `Wholesale Price Request · ${quantityEstimate}`,
        message: `Categories: ${selectedCategories.join(', ')}\n\n${notes || 'Requesting full wholesale catalogue and tier sheet.'}`,
        inquiryType: 'wholesale',
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit wholesale request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Request Wholesale Prices"
    >
      <div className="w-full max-w-xl bg-[#111115] border border-[#D4AF37]/40 rounded-xl shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-[#0B0B0E] border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Request Wholesale Prices
            </h2>
            <p className="text-xs text-zinc-400">
              Bulk pricing for Nigerian & West African menswear boutiques
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-zinc-400 hover:text-white cursor-pointer"
            aria-label="Close wholesale modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="space-y-5 text-center py-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl text-white">Wholesale Request Received</h3>
                <p className="text-sm text-zinc-400">
                  Our Port Harcourt wholesale team will send our tiered Naira price sheet to{' '}
                  <span className="text-white">{email}</span>.
                </p>
              </div>
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  <MessageCircle className="w-4 h-4" />
                  Follow Up Instantly on WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onWhatsAppUnconfigured(wholesaleMessage);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Follow Up Instantly on WhatsApp
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded bg-red-500/15 border border-red-500/40 text-sm text-red-200">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Store / Boutique Name</label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="buyer@boutique.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Phone / WhatsApp *</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 ..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Categories of Interest
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const active = selectedCategories.includes(cat.name);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.name)}
                        className={`px-3 py-1.5 text-xs rounded border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D4AF37] text-[#08080A] border-[#D4AF37] font-semibold'
                            : 'bg-[#18181E] text-zinc-300 border-white/15 hover:border-[#D4AF37]/50'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Estimated Order Volume
                </label>
                <select
                  value={quantityEstimate}
                  onChange={(e) => setQuantityEstimate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="10 – 25 Pieces">10 – 25 Pieces (Starter Bundle)</option>
                  <option value="20 – 50 Pieces">20 – 50 Pieces (Boutique Restock)</option>
                  <option value="50 – 150 Pieces">50 – 150 Pieces (Regional Stockist)</option>
                  <option value="150+ Pieces">150+ Pieces (Distributor Volume)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Additional Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Specify preferred sizes, colours, or delivery state..."
                  className="w-full px-3.5 py-2 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit Wholesale Request
                </button>
                {waHref ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold border border-emerald-500/40 text-emerald-300 rounded-md hover:bg-emerald-500/10"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Quote
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onWhatsAppUnconfigured(wholesaleMessage);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold border border-emerald-500/40 text-emerald-300 rounded-md hover:bg-emerald-500/10 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Quote
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
