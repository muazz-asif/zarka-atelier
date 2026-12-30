import React, { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const MEN_LINKS = [
  { label: 'All Menswear', subFilter: undefined },
  { label: 'Traditional Wear', subFilter: 'traditional' },
  { label: 'Formal & Blazers', subFilter: 'formal' },
  { label: 'Casual Kurtas & Tees', subFilter: 'casual' },
  { label: 'Trousers & Western', subFilter: 'western' },
];

const WOMEN_LINKS = [
  { label: 'All Womenswear', subFilter: undefined },
  { label: 'Luxury Eastern', subFilter: 'luxury' },
  { label: 'Formal Wear', subFilter: 'formal' },
  { label: 'Seasonal Collections', subFilter: 'seasonal' },
  { label: 'Casual Pret', subFilter: 'casual' },
  { label: 'Western Fusion', subFilter: 'western' },
];

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    cartCount,
    wishlist,
    setSearchOpen,
    setCartDrawerOpen,
  } = useStore();
  const [openMenu, setOpenMenu] = useState<'men' | 'women' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (page: string) => route.page === page;

  return (
    <header
      className="sticky top-0 z-40 h-16 border-b border-[#DCD8CE] bg-[#F6F5F1]/95 backdrop-blur-md"
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-8 px-5 md:px-10">
        {/* Zone 1: Brand Wordmark (single clean text element) */}
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="font-display text-2xl font-medium tracking-[0.22em] text-[#1A1918] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A67332]"
          aria-label="Zarka Home"
        >
          ZARKA
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Primary navigation"
        >
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              isActive('home')
                ? 'border-b border-[#1A1918] text-[#1A1918]'
                : 'text-[#5F5C55] hover:text-[#1A1918]'
            }`}
          >
            Home
          </button>

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('men')}
          >
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                navigate({ page: 'men' });
              }}
              className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                isActive('men')
                  ? 'border-b border-[#1A1918] text-[#1A1918]'
                  : 'text-[#5F5C55] hover:text-[#1A1918]'
              }`}
            >
              Men
            </button>
            {openMenu === 'men' && (
              <div className="absolute top-full left-0 pt-3">
                <div className="w-56 border border-[#DCD8CE] bg-[#F6F5F1] p-3 shadow-lg">
                  <div className="flex flex-col gap-1">
                    {MEN_LINKS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          navigate({ page: 'men', subFilter: item.subFilter });
                        }}
                        className="px-3 py-2 text-left text-sm text-[#3F3D38] transition-colors hover:bg-[#ECEAE3] hover:text-[#1A1918] whitespace-nowrap cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('women')}
          >
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                navigate({ page: 'women' });
              }}
              className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                isActive('women')
                  ? 'border-b border-[#1A1918] text-[#1A1918]'
                  : 'text-[#5F5C55] hover:text-[#1A1918]'
              }`}
            >
              Women
            </button>
            {openMenu === 'women' && (
              <div className="absolute top-full left-0 pt-3">
                <div className="w-56 border border-[#DCD8CE] bg-[#F6F5F1] p-3 shadow-lg">
                  <div className="flex flex-col gap-1">
                    {WOMEN_LINKS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          navigate({ page: 'women', subFilter: item.subFilter });
                        }}
                        className="px-3 py-2 text-left text-sm text-[#3F3D38] transition-colors hover:bg-[#ECEAE3] hover:text-[#1A1918] whitespace-nowrap cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate({ page: 'new-arrivals' })}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              isActive('new-arrivals')
                ? 'border-b border-[#1A1918] text-[#1A1918]'
                : 'text-[#5F5C55] hover:text-[#1A1918]'
            }`}
          >
            New Arrivals
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'collections' })}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              isActive('collections')
                ? 'border-b border-[#1A1918] text-[#1A1918]'
                : 'text-[#5F5C55] hover:text-[#1A1918]'
            }`}
          >
            Collections
          </button>
        </nav>

        {/* Zone 3: Functional action controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search catalog"
            className="flex h-10 w-10 items-center justify-center text-[#1A1918] transition-colors hover:bg-[#ECEAE3] cursor-pointer"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'account' })}
            aria-label="Account"
            className="hidden h-10 w-10 items-center justify-center text-[#1A1918] transition-colors hover:bg-[#ECEAE3] sm:flex cursor-pointer"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'wishlist' })}
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center text-[#1A1918] transition-colors hover:bg-[#ECEAE3] cursor-pointer"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1.5 text-[10px] font-semibold tabular-nums text-[#A67332]">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label="Shopping bag"
            className="flex h-10 items-center gap-1.5 px-2.5 text-sm font-medium text-[#1A1918] transition-colors hover:bg-[#ECEAE3] whitespace-nowrap cursor-pointer"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
            <span className="tabular-nums text-xs font-semibold">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center text-[#1A1918] transition-colors hover:bg-[#ECEAE3] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileOpen && (
        <div className="border-t border-[#DCD8CE] bg-[#F6F5F1] px-5 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-1">
            {[
              { label: 'Home', target: { page: 'home' } as const },
              { label: 'Men', target: { page: 'men' } as const },
              { label: 'Women', target: { page: 'women' } as const },
              { label: 'New Arrivals', target: { page: 'new-arrivals' } as const },
              { label: 'Collections', target: { page: 'collections' } as const },
              { label: 'Wishlist', target: { page: 'wishlist' } as const },
              { label: 'Account', target: { page: 'account' } as const },
              { label: 'About Us', target: { page: 'about' } as const },
              { label: 'Contact', target: { page: 'contact' } as const },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate(item.target);
                }}
                className="border-b border-[#DCD8CE]/60 py-3 text-left text-base font-medium text-[#1A1918] last:border-b-0"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
