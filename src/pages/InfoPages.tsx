import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AboutPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-[1000px] px-5 py-16 md:px-10 md:py-24">
      <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">Our House</p>
      <h1 className="mt-2 font-display text-4xl font-medium leading-tight text-[#1A1918] md:text-5xl">
        Architecture, Thread, and Restraint
      </h1>
      <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-[#4F4C46]">
        <p>
          Founded between Lahore&apos;s historic craft ateliers and Karachi&apos;s coastal design studios, Zarka approaches Pakistani clothing with the clarity of modern industrial architecture.
        </p>
        <p>
          We work directly with weavers in Faisalabad and Multan for long-staple cotton-lawn and pure mulberry raw silk, then partner with master zardozi artisans who execute antique metallic borders on traditional wooden adda frames.
        </p>
        <p>
          Our digital flagship integrates real-time 3D garment inspection so clients from Islamabad to Quetta can examine drape, collar proportion, and color tone before placing a Cash on Delivery order.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#DCD8CE] pt-10 sm:grid-cols-3">
        <div>
          <h2 className="font-display text-2xl text-[#1A1918]">Lahore Studio</h2>
          <p className="mt-2 text-sm text-[#5F5C55]">MM Alam Road, Gulberg III · Bespoke fittings &amp; couture archive.</p>
        </div>
        <div>
          <h2 className="font-display text-2xl text-[#1A1918]">Karachi Atelier</h2>
          <p className="mt-2 text-sm text-[#5F5C55]">Bukhari Commercial, DHA Phase 6 · Ready-to-wear &amp; seasonal pret.</p>
        </div>
        <div>
          <h2 className="font-display text-2xl text-[#1A1918]">Islamabad Salon</h2>
          <p className="mt-2 text-sm text-[#5F5C55]">Sector F-6 Markaz · Menswear tailoring &amp; private appointments.</p>
        </div>
      </div>
    </main>
  );
};

export const ContactPage: React.FC = () => {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 8) {
      setError('Please complete your name, valid email, and a short message.');
      return;
    }
    setError(null);
    setName('');
    setEmail('');
    setMessage('');
    showToast('Inquiry received by our Lahore client desk.');
  };

  return (
    <main className="mx-auto max-w-[1000px] px-5 py-16 md:px-10 md:py-24">
      <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">Client Desk</p>
      <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1918]">Contact Us</h1>

      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="space-y-4 text-sm text-[#4F4C46] md:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#1A1918]">Care Hours</p>
            <p className="mt-1">Monday – Saturday, 11:00 AM to 8:00 PM PKT</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#1A1918]">Email</p>
            <p className="mt-1">concierge@zarka-atelier.pk</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#1A1918]">Phone &amp; WhatsApp</p>
            <p className="mt-1 tabular-nums">+92 300 000 0412</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 border border-[#DCD8CE] bg-[#FFFFFF] p-6 md:col-span-7" noValidate>
          <div>
            <label htmlFor="c-name" className="block text-xs font-medium text-[#1A1918]">Full Name</label>
            <input
              id="c-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="c-email" className="block text-xs font-medium text-[#1A1918]">Email</label>
            <input
              id="c-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="c-msg" className="block text-xs font-medium text-[#1A1918]">Message</label>
            <textarea
              id="c-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-[#9E2D0A]">{error}</p>}
          <button
            type="submit"
            className="w-full bg-[#1A1918] py-3 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] hover:bg-[#A67332] cursor-pointer"
          >
            Send Inquiry
          </button>
        </form>
      </div>
    </main>
  );
};

const FAQ_LIST = [
  {
    q: 'Do you offer Cash on Delivery across Pakistan?',
    a: 'Yes. We dispatch Cash on Delivery orders to Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, and major secondary cities. Standard delivery is free for orders above PKR 15,000.',
  },
  {
    q: 'How long does shipping take?',
    a: 'Ready-to-wear orders dispatch within 24–48 business hours. Major metropolitan areas typically receive parcels in 2–4 working days; other regions take 4–6 working days.',
  },
  {
    q: 'How accurate is the 3D garment viewer?',
    a: 'Our interactive 3D studio models represent each garment’s actual silhouette, collar structure, sleeve taper, fabric weave sheen, and metallic zari placement so you can inspect proportions from every angle.',
  },
  {
    q: 'What is your exchange policy for sizes?',
    a: 'Unworn garments with original tags attached can be exchanged for another size within 14 days of delivery.',
  },
];

export const FaqsPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <main className="mx-auto max-w-3xl px-5 py-16 md:px-10 md:py-24">
      <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">Help Center</p>
      <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1918]">
        Frequently Asked Questions
      </h1>

      <div className="mt-10 divide-y divide-[#DCD8CE] border-y border-[#DCD8CE]">
        {FAQ_LIST.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-[#1A1918] cursor-pointer"
                aria-expanded={open}
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                />
              </button>
              {open && (
                <p className="pb-5 text-sm leading-relaxed text-[#5F5C55]">{item.a}</p>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
};

export const PolicyPage: React.FC<{ kind: 'privacy' | 'shipping' | 'returns' }> = ({ kind }) => {
  const content = {
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'We respect the privacy of every client browsing Zarka Atelier. In local mode, your bag, wishlist, profile preferences, and order records remain stored exclusively inside your own browser storage.',
        'When remote backend synchronization is enabled via Supabase, recipient names, Pakistani delivery addresses, and phone numbers are used strictly to fulfill garment dispatches and order updates.',
        'We never sell client records or share personal phone numbers with third-party marketing lists.',
      ],
    },
    shipping: {
      title: 'Shipping Policy',
      paragraphs: [
        'All orders within Pakistan are priced in PKR. Standard Cash on Delivery shipping is PKR 350 and becomes complimentary on orders totaling PKR 15,000 or more.',
        'Dispatches ship in protective cotton garment covers and rigid kraft boxes to preserve structured shoulders, lapels, and embroidered velvet borders during transit.',
        'Delivery timelines average 2–4 working days for Lahore, Karachi, and Islamabad, and 4–6 working days nationwide.',
      ],
    },
    returns: {
      title: 'Return & Exchange Policy',
      paragraphs: [
        'We accept exchanges for unworn garments in original packaging with all tags attached within 14 calendar days of receipt.',
        'To initiate a size exchange or report a transit defect, contact concierge@zarka-atelier.pk with your order reference number (e.g. ZRK-1041).',
        'Custom-altered or bespoke bridal items crafted specifically to client measurements are eligible for studio fitting adjustments rather than refund.',
      ],
    },
  }[kind];

  return (
    <main className="mx-auto max-w-3xl px-5 py-16 md:px-10 md:py-24">
      <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">Policies</p>
      <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1918]">{content.title}</h1>
      <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-[#4F4C46]">
        {content.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </main>
  );
};
