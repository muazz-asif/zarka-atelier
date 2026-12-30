import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatPkr, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';

export const SearchOverlay: React.FC = () => {
  const { searchOpen, setSearchOpen, navigate } = useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subType.toLowerCase().includes(q) ||
        p.gender.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
    );
  }, [query]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#111110]/65" role="dialog" aria-modal="true" aria-label="Search catalog">
      <div className="w-full border-b border-[#DCD8CE] bg-[#F6F5F1] px-5 py-8 shadow-xl md:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center gap-3 border-b border-[#1A1918] pb-3">
            <Search className="h-5 w-5 text-[#5F5C55]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sherwani, emerald silk, kurta, velvet, prince coat..."
              className="flex-1 bg-transparent text-lg text-[#1A1918] placeholder-[#8E8980] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="flex h-9 w-9 items-center justify-center text-[#1A1918] hover:bg-[#ECEAE3] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6">
            <p className="mb-4 text-xs text-[#5F5C55]">
              {query.trim()
                ? `${results.length} piece${results.length === 1 ? '' : 's'} matching “${query.trim()}”`
                : 'Suggested Pieces'}
            </p>

            {results.length === 0 ? (
              <p className="py-6 text-sm text-[#5F5C55]">
                No matching garments found. Try searching by collection, fabric, or category.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {results.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate({ page: 'product', productId: p.id })}
                    className="flex items-center gap-3.5 p-2 text-left transition-colors hover:bg-[#ECEAE3] cursor-pointer"
                  >
                    <div className="h-16 w-12 shrink-0 overflow-hidden bg-[#ECEAE3]">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div
                          className="h-full w-full"
                          style={{ backgroundColor: p.swatchPosterTone?.bg ?? '#262421' }}
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#1A1918]">{p.name}</p>
                      <p className="text-xs text-[#5F5C55]">{p.subType}</p>
                      <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#A67332]">
                        {formatPkr(p.pricePkr)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setSearchOpen(false)}
        aria-label="Dismiss search"
        className="flex-1 cursor-default"
      />
    </div>
  );
};
