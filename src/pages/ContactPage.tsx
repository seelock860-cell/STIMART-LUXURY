import {
  CheckCircle2,
  Globe,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { storeApi } from '../services/storeApi';
import type { StoreSettings } from '../types/store';
import { buildWhatsAppLink, formatWhatsAppDisplay, sanitizeHref } from '../utils/format';

interface ContactPageProps {
  settings: StoreSettings;
  onWhatsAppUnconfigured: (prefill: string) => void;
}

export function ContactPage({ settings, onWhatsAppUnconfigured }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Product & Sizing Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultWaMsg = 'Hello STIMART LUXURY, I have an inquiry from stimartluxury.com.';
  const waHref = buildWhatsAppLink(settings.whatsappNumber, defaultWaMsg);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await storeApi.submitContactMessage({
        name,
        email,
        phone,
        subject,
        message,
        inquiryType: 'contact',
      });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="border-b border-white/10 pb-8 space-y-2">
        <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
          Get In Touch
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white">
          Contact STIMART LUXURY
        </h1>
        <p className="text-base text-zinc-400 max-w-2xl">
          Reach our Port Harcourt retail showroom and wholesale desk for styling support, stock
          availability, or nationwide delivery coordination.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Business Info & WhatsApp */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl bg-[#111115] border border-white/10 space-y-5">
            <h2 className="font-display text-xl font-semibold text-white">
              Showroom & Digital Channels
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-white">Business Location</p>
                  <p className="text-zinc-400">{settings.locationLabel}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-white">Official Website</p>
                  <p className="text-zinc-400">{settings.website}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-white">Email Desk</p>
                  <p className="text-zinc-400">{settings.businessEmail}</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-md bg-[#25D366] text-[#08120B] hover:bg-[#2EE070] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp ({formatWhatsAppDisplay(settings.whatsappNumber)})
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onWhatsAppUnconfigured(defaultWaMsg)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-md bg-[#25D366] text-[#08120B] hover:bg-[#2EE070] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Contact via WhatsApp
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                Social Media
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={sanitizeHref(settings.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#18181E] border border-white/10 text-zinc-200 hover:border-[#D4AF37]"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Instagram
                </a>
                <a
                  href={sanitizeHref(settings.facebookUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#18181E] border border-white/10 text-zinc-200 hover:border-[#D4AF37]"
                >
                  Facebook
                </a>
                <a
                  href={sanitizeHref(settings.tiktokUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#18181E] border border-white/10 text-zinc-200 hover:border-[#D4AF37]"
                >
                  TikTok
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-xl bg-[#111115] border border-white/10">
            {sent ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl text-white">Message Sent Successfully</h2>
                <p className="text-sm text-zinc-400 max-w-md mx-auto">
                  Thank you for contacting STIMART LUXURY. A client advisor in Port Harcourt will
                  respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="px-5 py-2.5 text-xs font-semibold border border-[#D4AF37] text-[#F5E199] rounded-md hover:bg-[#D4AF37]/15 cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-white">
                  Send Us a Message
                </h2>

                {error && (
                  <div className="p-3 rounded-md bg-red-500/15 border border-red-500/40 text-sm text-red-200">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">Full Name *</label>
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
                    <label className="block text-xs text-zinc-400 mb-1.5">Email Address *</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 ..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">Topic</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="Product & Sizing Inquiry">Product & Sizing Inquiry</option>
                      <option value="Wholesale Partnership">Wholesale Partnership</option>
                      <option value="Order Delivery Support">Order Delivery Support</option>
                      <option value="Showroom Appointment">Showroom Appointment</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Message *</label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can assist you..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#16161C] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[#D4AF37] text-[#08080A] rounded-md hover:bg-[#E5C158] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
