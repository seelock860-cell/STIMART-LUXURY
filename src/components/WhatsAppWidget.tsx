import { MessageCircle, Settings, X } from 'lucide-react';
import { useState } from 'react';
import type { CartItem, StoreSettings } from '../types/store';
import { buildWhatsAppLink, formatNaira, formatWhatsAppDisplay } from '../utils/format';

interface WhatsAppWidgetProps {
  settings: StoreSettings;
  cartItems: CartItem[];
  onGoToAdminSettings: () => void;
  externalPrompt?: string | null;
  onClearExternalPrompt?: () => void;
}

export function WhatsAppWidget({
  settings,
  cartItems,
  onGoToAdminSettings,
  externalPrompt,
  onClearExternalPrompt,
}: WhatsAppWidgetProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState(
    'Hello STIMART LUXURY, I would like assistance with your menswear collection.'
  );

  const isOpen = panelOpen || Boolean(externalPrompt);
  const activeMessage = externalPrompt || customMessage;
  const waHref = buildWhatsAppLink(settings.whatsappNumber, activeMessage);

  const handleClose = () => {
    setPanelOpen(false);
    onClearExternalPrompt?.();
  };

  const applyCartSummary = () => {
    if (cartItems.length === 0) return;
    const summary = [
      'Hello STIMART LUXURY, I would like to order:',
      ...cartItems.map(
        (i) =>
          `• ${i.product.name} (${i.size}, ${i.color}) × ${i.quantity} — ${formatNaira(
            (i.quantity >= i.product.wholesaleMinQty
              ? i.product.wholesalePrice
              : i.product.price) * i.quantity
          )}`
      ),
    ].join('\n');
    setCustomMessage(summary);
  };

  return (
    <>
      {/* Professional Pumping WhatsApp Button in front of homepage */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3 isolate">
        <span className="hidden sm:inline-block px-3 py-1.5 rounded-md bg-[#111115]/95 border border-[#D4AF37]/40 text-xs font-medium text-[#F5E199] shadow-lg pointer-events-none">
          Chat on WhatsApp
        </span>

        <div className="relative w-14 h-14 shrink-0">
          <span
            className="absolute inset-0 rounded-full border-2 border-[#25D366]/70 animate-whatsapp-ring pointer-events-none"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            aria-label="Open STIMART LUXURY WhatsApp Concierge"
            className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] border-2 border-[#D4AF37] text-white shadow-[0_10px_28px_-6px_rgba(212,175,55,0.45)] inline-flex items-center justify-center animate-whatsapp-pump cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5E199]"
          >
            <MessageCircle className="w-7 h-7 fill-white/15" />
          </button>
        </div>
      </div>

      {/* WhatsApp Concierge Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="WhatsApp Concierge"
        >
          <div className="w-full max-w-md bg-[#111115] border border-[#D4AF37]/40 rounded-xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#0B0B0E] border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#25D366]/15 border border-[#25D366]/40 text-[#25D366] inline-flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    STIMART LUXURY WhatsApp
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Port Harcourt Retail & Wholesale Desk
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-2 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close WhatsApp concierge"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {waHref ? (
                <>
                  <div className="text-xs text-zinc-400">
                    Connected Line:{' '}
                    <span className="font-mono text-zinc-200">
                      {formatWhatsAppDisplay(settings.whatsappNumber)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearExternalPrompt?.();
                        setCustomMessage(
                          'Hello STIMART LUXURY, I would like to request your current wholesale price list and MOQ details.'
                        );
                      }}
                      className="px-3 py-1.5 text-xs rounded border border-white/15 bg-[#18181E] text-zinc-200 hover:border-[#D4AF37] cursor-pointer"
                    >
                      Wholesale Inquiry
                    </button>
                    {cartItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onClearExternalPrompt?.();
                          applyCartSummary();
                        }}
                        className="px-3 py-1.5 text-xs rounded border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#F5E199] hover:bg-[#D4AF37]/20 cursor-pointer"
                      >
                        Attach My Bag ({cartItems.length})
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Your Message
                    </label>
                    <textarea
                      rows={4}
                      value={activeMessage}
                      onChange={(e) => {
                        onClearExternalPrompt?.();
                        setCustomMessage(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleClose}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-md bg-[#25D366] text-[#08120B] hover:bg-[#2EE070] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Continue to WhatsApp
                  </a>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-[#18181E] border border-white/10 space-y-2">
                    <p className="text-sm font-medium text-white">
                      WhatsApp Business Number Not Configured Yet
                    </p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      STIMART LUXURY uses a configurable WhatsApp number so your official store
                      number is never hardcoded. Configure your business WhatsApp line in{' '}
                      <span className="text-[#D4AF37]">Admin → Store Settings</span> or via{' '}
                      <code className="font-mono text-zinc-300">VITE_WHATSAPP_NUMBER</code>.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onGoToAdminSettings();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] transition-colors cursor-pointer"
                  >
                    <Settings className="w-4 h-4" />
                    Configure WhatsApp in Admin Settings
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
