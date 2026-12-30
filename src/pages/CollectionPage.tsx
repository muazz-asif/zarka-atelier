import React, { useMemo, useState } from 'react';
import { PRODUCTS, type Product } from '../data/products';
import { ProductCard } from '../components/ProductCard';

interface CollectionPageProps {
  mode: 'men' | 'women' | 'new-arrivals' | 'collections';
  initialSubFilter?: string;
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const CATEGORY_TABS: Record<
  CollectionPageProps['mode'],
  Array<{ id: string; label: string }>
> = {
  men: [
    { id: 'all', label: 'All Men' },
    { id: 'traditional', label: 'Traditional' },
    { id: 'formal', label: 'Formal & Blazers' },
    { id: 'casual', label: 'Casual' },
    { id: 'western', label: 'Trousers & Western' },
  ],
  women: [
    { id: 'all', label: 'All Women' },
    { id: 'luxury', label: 'Luxury Eastern' },
    { id: 'formal', label: 'Formal Wear' },
    { id: 'seasonal', label: 'Seasonal' },
    { id: 'casual', label: 'Casual Pret' },
    { id: 'western', label: 'Western' },
  ],
  'new-arrivals': [
    { id: 'all', label: 'All New' },
    { id: 'men', label: 'Menswear' },
    { id: 'women', label: 'Womenswear' },
  ],
  collections: [
    { id: 'all', label: 'All Collections' },
    { id: 'Lahore Nocturne', label: 'Lahore Nocturne' },
    { id: 'Garden Reverie', label: 'Garden Reverie' },
    { id: 'Modern Atelier', label: 'Modern Atelier' },
    { id: 'Winter Edit', label: 'Winter Edit' },
    { id: 'Everyday Form', label: 'Everyday Form' },
  ],
};

const PAGE_COPY: Record<
  CollectionPageProps['mode'],
  { eyebrow: string; title: string; subtitle: string }
> = {
  men: {
    eyebrow: 'Menswear',
    title: 'Tailored Sherwanis, Kurtas & Prince Coats',
    subtitle:
      'Disciplined eastern silhouettes and modern western staples cut from pure raw silk, Italian wool-silk blends, and organic handloom cotton.',
  },
  women: {
    eyebrow: 'Womenswear',
    title: 'Eastern Couture, Velvet Shawls & Everyday Pret',
    subtitle:
      'Fluid silhouettes accented with antique zardozi borders, translucent organza dupattas, and breathable summer cotton-lawn.',
  },
  'new-arrivals': {
    eyebrow: 'Seasonal Release',
    title: 'New Arrivals',
    subtitle:
      'Latest limited-run pieces from our Lahore and Karachi studios, each ready for interactive 3D inspection.',
  },
  collections: {
    eyebrow: 'Archive & Edits',
    title: 'Curated Collections',
    subtitle:
      'Browse across all five signature chapters uniting heritage craft with contemporary proportion.',
  },
};

export const CollectionPage: React.FC<CollectionPageProps> = ({
  mode,
  initialSubFilter,
}) => {
  const [activeTab, setActiveTab] = useState(initialSubFilter || 'all');
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  // Keep filter tab aligned when navigating between Men/Women dropdown subcategories
  React.useEffect(() => {
    setActiveTab(initialSubFilter || 'all');
  }, [mode, initialSubFilter]);

  const filtered = useMemo(() => {
    let list: Product[] = [...PRODUCTS];

    if (mode === 'men') {
      list = list.filter((p) => p.gender === 'men');
      if (activeTab !== 'all') {
        list = list.filter((p) => p.category === activeTab);
      }
    } else if (mode === 'women') {
      list = list.filter((p) => p.gender === 'women');
      if (activeTab !== 'all') {
        list = list.filter((p) => p.category === activeTab);
      }
    } else if (mode === 'new-arrivals') {
      list = list.filter((p) => p.isNew);
      if (activeTab === 'men' || activeTab === 'women') {
        list = list.filter((p) => p.gender === activeTab);
      }
    } else if (mode === 'collections') {
      if (activeTab !== 'all') {
        list = list.filter((p) => p.collection === activeTab);
      }
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.pricePkr - b.pricePkr);
        break;
      case 'price-desc':
        list.sort((a, b) => b.pricePkr - a.pricePkr);
        break;
      case 'newest':
        list.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
        break;
      default:
        list.sort(
          (a, b) =>
            Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
            Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller))
        );
    }

    return list;
  }, [mode, activeTab, sortBy]);

  const copy = PAGE_COPY[mode];
  const tabs = CATEGORY_TABS[mode];

  return (
    <main className="mx-auto max-w-[1380px] px-5 py-14 md:px-10 md:py-20">
      <header className="max-w-2xl">
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium leading-tight text-[#1A1918] md:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#5F5C55]">
          {copy.subtitle}
        </p>
      </header>

      {/* Filter & Sort toolbar */}
      <div className="mt-10 flex flex-col justify-between gap-4 border-y border-[#DCD8CE] py-4 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter products">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1A1918] text-[#F6F5F1]'
                    : 'bg-transparent text-[#5F5C55] hover:bg-[#ECEAE3] hover:text-[#1A1918]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-5 md:justify-end">
          <span className="text-xs tabular-nums text-[#5F5C55]">
            {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
          </span>

          <label className="flex items-center gap-2 text-xs text-[#5F5C55]">
            <span>Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="border border-[#DCD8CE] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#1A1918] focus:border-[#1A1918] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="newest">New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-display text-2xl text-[#1A1918]">No pieces match this filter</p>
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className="mt-4 border-b border-[#1A1918] pb-0.5 text-sm font-medium text-[#1A1918] cursor-pointer"
          >
            View all items in this section
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
};
