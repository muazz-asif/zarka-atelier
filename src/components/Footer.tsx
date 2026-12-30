import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { navigate, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setEmail('');
    showToast('Subscribed to Zarka seasonal previews.');
  };

  return (
    <footer className="border-t border-[#DCD8CE] bg-[#111110] text-[#E6E2DA]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 md:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="md:col-span-5">
            <p className="font-display text-3xl tracking-[0.22em] text-[#F6F5F1]">ZARKA</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A8A399]">
              Contemporary Pakistani tailoring and hand-worked couture conceived in Lahore and Karachi. Delivered nationwide in PKR with Cash on Delivery.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6 max-w-sm" noValidate>
              <label htmlFor="footer-email" className="block text-xs font-medium tracking-wide text-[#C8C3B8]">
                Receive private lookbook dispatches
              </label>
              <div className="mt-2 flex border-b border-white/25 pb-1.5 focus-within:border-[#C89B5B]">
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="name@example.com"
                  className="flex-1 bg-transparent text-sm text-[#F6F5F1] placeholder-[#7C776E] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#E6E2DA] transition-colors hover:text-[#C89B5B] cursor-pointer"
                >
                  <span>Join</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {error && <p className="mt-1.5 text-xs text-[#F08A5D]">{error}</p>}
            </form>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#F6F5F1]">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A8A399]">
                <li>
                  <button type="button" onClick={() => navigate({ page: 'men' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    Men&apos;s Collection
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'women' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    Women&apos;s Collection
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'new-arrivals' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    New Arrivals
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'collections' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    Curated Edits
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#F6F5F1]">
                House
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A8A399]">
                <li>
                  <button type="button" onClick={() => navigate({ page: 'about' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'contact' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    Contact &amp; Studios
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'faqs' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    FAQs
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#F6F5F1]">
                Client Care
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A8A399]">
                <li>
                  <button type="button" onClick={() => navigate({ page: 'policy', kind: 'shipping' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    Shipping Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'policy', kind: 'returns' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    Returns &amp; Exchange
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'policy', kind: 'privacy' })} className="hover:text-[#F6F5F1] cursor-pointer">
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/12 pt-6 text-xs text-[#8C877E] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Zarka Atelier. Lahore · Karachi · Islamabad.</p>
          <p>Prices shown in Pakistani Rupees (PKR)</p>
        </div>
      </div>
    </footer>
  );
};
