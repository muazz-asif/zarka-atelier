import React, { useState } from 'react';
import { formatPkr, PAKISTAN_CITIES, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getSupabaseStatus } from '../lib/supabase';

export const WishlistPage: React.FC = () => {
  const { wishlist, navigate } = useStore();
  const saved = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <main className="mx-auto max-w-[1380px] px-5 py-14 md:px-10 md:py-20">
      <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">Saved Pieces</p>
      <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1918]">Wishlist</h1>

      {saved.length === 0 ? (
        <div className="mt-10 border border-[#DCD8CE] bg-[#FFFFFF] px-6 py-20 text-center">
          <p className="font-display text-2xl text-[#1A1918]">No saved pieces yet</p>
          <p className="mt-2 text-sm text-[#5F5C55]">
            Tap the heart icon on any garment to keep it ready for later comparison.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'collections' })}
            className="mt-6 bg-[#1A1918] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] hover:bg-[#A67332] cursor-pointer"
          >
            Explore Collections
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
};

export const AccountPage: React.FC = () => {
  const { account, signIn, signOut, orders, navigate } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Lahore');
  const [error, setError] = useState<string | null>(null);
  const supabaseStatus = getSupabaseStatus();

  const handleLocalSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Enter your name to save your client profile.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    signIn({ name: name.trim(), email: email.trim(), city });
  };

  return (
    <main className="mx-auto max-w-[1100px] px-5 py-14 md:px-10 md:py-20">
      <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">Client Portal</p>
      <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1918]">Account &amp; Orders</h1>

      {!supabaseStatus.configured && (
        <p className="mt-4 max-w-2xl border border-[#DCD8CE] bg-[#ECEAE3]/70 px-4 py-3 text-xs text-[#4F4C46]">
          Running in local browser mode. Configure <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in <code className="font-mono">.env</code> to connect remote authentication and PostgreSQL order sync.
        </p>
      )}

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          {account ? (
            <div className="border border-[#DCD8CE] bg-[#FFFFFF] p-6">
              <h2 className="font-display text-2xl text-[#1A1918]">{account.name}</h2>
              <p className="mt-1 text-sm text-[#5F5C55]">{account.email}</p>
              {account.city && (
                <p className="mt-1 text-xs text-[#5F5C55]">Preferred city: {account.city}</p>
              )}
              <button
                type="button"
                onClick={signOut}
                className="mt-6 border border-[#DCD8CE] px-5 py-2 text-xs font-medium text-[#1A1918] hover:bg-[#ECEAE3] cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <form onSubmit={handleLocalSignIn} className="border border-[#DCD8CE] bg-[#FFFFFF] p-6" noValidate>
              <h2 className="font-display text-2xl text-[#1A1918]">Client Profile</h2>
              <p className="mt-1 text-xs text-[#5F5C55]">
                Save your details locally for faster Cash on Delivery checkout.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="acc-name" className="block text-xs font-medium text-[#1A1918]">
                    Full Name
                  </label>
                  <input
                    id="acc-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Zainab Raza"
                    className="mt-1 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="acc-email" className="block text-xs font-medium text-[#1A1918]">
                    Email
                  </label>
                  <input
                    id="acc-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="acc-city" className="block text-xs font-medium text-[#1A1918]">
                    City
                  </label>
                  <select
                    id="acc-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                {error && <p className="text-xs text-[#9E2D0A]">{error}</p>}
                <button
                  type="submit"
                  className="w-full bg-[#1A1918] py-3 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] hover:bg-[#A67332] cursor-pointer"
                >
                  Continue Locally
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl text-[#1A1918]">Order History</h2>
          {orders.length === 0 ? (
            <div className="mt-4 border border-[#DCD8CE] bg-[#FFFFFF] p-8 text-center">
              <p className="text-sm text-[#5F5C55]">No orders placed yet in this browser.</p>
              <button
                type="button"
                onClick={() => navigate({ page: 'new-arrivals' })}
                className="mt-4 border-b border-[#1A1918] pb-0.5 text-xs font-medium text-[#1A1918] cursor-pointer"
              >
                Start shopping
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border border-[#DCD8CE] bg-[#FFFFFF] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE3] pb-3">
                    <div>
                      <span className="font-mono text-xs font-medium text-[#1A1918]">{order.id}</span>
                      <span className="mx-2 text-[#DCD8CE]">·</span>
                      <span className="text-xs text-[#5F5C55]">
                        {new Date(order.createdAt).toLocaleDateString('en-PK')}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#2E5E3E]">{order.status}</span>
                  </div>
                  <p className="mt-3 text-sm text-[#3F3D38]">
                    {order.items.map((i) => `${i.quantity}× ${i.name} (${i.size})`).join(', ')}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#5F5C55]">
                    <span>Delivering to {order.city}</span>
                    <span className="text-sm font-semibold tabular-nums text-[#1A1918]">
                      {formatPkr(order.totalPkr)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
