import React, { useEffect, useState } from 'react';
import { ArrowLeft, Box, Check, Heart, Image as ImageIcon, Ruler, Truck, X } from 'lucide-react';
import { formatPkr, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { GarmentViewer3D } from '../components/GarmentViewer3D';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  productId: string;
}

const SIZE_CHART_MEN = [
  { size: 'S', chest: '38"', shoulder: '17.2"', length: '40"' },
  { size: 'M', chest: '40"', shoulder: '18.0"', length: '42"' },
  { size: 'L', chest: '42"', shoulder: '18.8"', length: '43.5"' },
  { size: 'XL', chest: '45"', shoulder: '19.5"', length: '45"' },
];

const SIZE_CHART_WOMEN = [
  { size: 'XS', chest: '34"', shoulder: '14.0"', length: '41"' },
  { size: 'S', chest: '36"', shoulder: '14.5"', length: '43"' },
  { size: 'M', chest: '39"', shoulder: '15.2"', length: '44.5"' },
  { size: 'L', chest: '42"', shoulder: '16.0"', length: '46"' },
];

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId }) => {
  const { navigate, addToCart, wishlist, toggleWishlist } = useStore();
  const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];

  const [viewMode, setViewMode] = useState<'photo' | '3d'>(product.image ? 'photo' : '3d');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] ?? product.sizes[0]);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    setViewMode(product.image ? 'photo' : '3d');
    setSelectedColor(product.colors[0]);
    setSelectedSize(product.sizes[1] ?? product.sizes[0]);
  }, [product]);

  const wished = wishlist.includes(product.id);
  const related = PRODUCTS.filter(
    (p) => p.id !== product.id && (p.gender === product.gender || p.collection === product.collection)
  ).slice(0, 3);

  const sizeRows = product.gender === 'men' ? SIZE_CHART_MEN : SIZE_CHART_WOMEN;

  return (
    <main className="mx-auto max-w-[1380px] px-5 py-10 md:px-10 md:py-14">
      <button
        type="button"
        onClick={() => navigate({ page: product.gender })}
        className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-[#5F5C55] transition-colors hover:text-[#1A1918] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to {product.gender === 'men' ? "Men's" : "Women's"} Collection</span>
      </button>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Sticky Media Stage (Photo / Live 3D Toggle) */}
        <div className="lg:sticky lg:top-24 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1 border border-[#DCD8CE] bg-[#ECEAE3] p-0.5">
              {product.image && (
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'photo'
                      ? 'bg-[#FFFFFF] text-[#1A1918]'
                      : 'text-[#5F5C55] hover:text-[#1A1918]'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Studio Photo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-[#111110] text-[#F6F5F1]'
                    : 'text-[#5F5C55] hover:text-[#1A1918]'
                }`}
              >
                <Box className="h-3.5 w-3.5 text-[#C89B5B]" />
                <span>Interactive 3D View</span>
              </button>
            </div>
            <span className="font-mono text-xs text-[#5F5C55]">{product.sku}</span>
          </div>

          {viewMode === '3d' ? (
            <GarmentViewer3D
              silhouette={product.silhouette}
              colorHex={selectedColor.hex}
              weave={product.weave}
              swatches={product.colors}
              onColorChange={(hex) => {
                const match = product.colors.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
                if (match) setSelectedColor(match);
              }}
              title={product.name}
              subtitle={`${selectedColor.name} · Drag 360°`}
              heightClass="h-[520px] md:h-[620px]"
            />
          ) : (
            <div className="aspect-[3/4] max-h-[680px] w-full overflow-hidden bg-[#ECEAE3]">
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              )}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:pt-8">
          <p className="text-xs text-[#5F5C55]">
            {product.collection}
            <span aria-hidden="true"> · </span>
            {product.subType}
          </p>

          <h1 className="mt-2 font-display text-3xl font-medium leading-tight text-[#1A1918] md:text-4xl">
            {product.name}
          </h1>

          <p className="mt-1.5 text-sm text-[#5F5C55]">{product.subtitle}</p>

          <div className="mt-5 flex items-baseline justify-between border-b border-[#DCD8CE] pb-5">
            <span className="text-2xl font-semibold tabular-nums text-[#1A1918]">
              {formatPkr(product.pricePkr)}
            </span>
            <span className="text-xs font-medium text-[#2E5E3E]">
              {product.stock > 5 ? 'In Stock' : `Only ${product.stock} left`}
            </span>
          </div>

          {/* Color Selection */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#1A1918]">Color</span>
              <span className="text-[#5F5C55]">{selectedColor.name}</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
              {product.colors.map((c) => {
                const active = c.hex === selectedColor.hex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    title={c.name}
                    aria-label={c.name}
                    className={`h-8 w-8 rounded-full border transition-transform cursor-pointer ${
                      active
                        ? 'scale-105 border-[#1A1918] ring-2 ring-[#A67332] ring-offset-2 ring-offset-[#F6F5F1]'
                        : 'border-[#1A1918]/25 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* Size Selection */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#1A1918]">Size</span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-[#5F5C55] underline underline-offset-4 hover:text-[#1A1918] cursor-pointer"
              >
                <Ruler className="h-3.5 w-3.5" />
                <span>Size Guide</span>
              </button>
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {product.sizes.map((size) => {
                const active = size === selectedSize;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`border py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1A1918] bg-[#1A1918] text-[#F6F5F1]'
                        : 'border-[#DCD8CE] bg-[#FFFFFF] text-[#1A1918] hover:border-[#1A1918]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-7 flex gap-2.5">
            <button
              type="button"
              onClick={() =>
                addToCart(product, selectedColor.name, selectedColor.hex, selectedSize, 1)
              }
              className="flex-1 bg-[#1A1918] py-3.5 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] transition-colors hover:bg-[#A67332] cursor-pointer"
            >
              Add to Bag
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
              className="flex h-12 w-12 items-center justify-center border border-[#DCD8CE] bg-[#FFFFFF] text-[#1A1918] transition-colors hover:border-[#1A1918] cursor-pointer"
            >
              <Heart
                className="h-4.5 w-4.5"
                strokeWidth={1.6}
                fill={wished ? '#A67332' : 'none'}
                color={wished ? '#A67332' : 'currentColor'}
              />
            </button>
          </div>

          {/* Delivery trust notes */}
          <div className="mt-6 space-y-2 border-y border-[#DCD8CE] py-4 text-xs text-[#4F4C46]">
            <p className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#A67332]" />
              <span>Cash on Delivery across Pakistan · Complimentary shipping above PKR 15,000</span>
            </p>
            <p className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#A67332]" />
              <span>14-day size exchange window for unworn garments with original tags</span>
            </p>
          </div>

          {/* Craft & Fabric details */}
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#4F4C46]">
            <div>
              <h2 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#1A1918]">
                Design Notes
              </h2>
              <p className="mt-2">{product.description}</p>
            </div>
            <div>
              <h2 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#1A1918]">
                Fabric &amp; Craftsmanship
              </h2>
              <p className="mt-2">{product.fabric}</p>
              <p className="mt-1.5 text-xs text-[#5F5C55]">{product.craftNotes}</p>
            </div>
            <div>
              <h2 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#1A1918]">
                Garment Care
              </h2>
              <p className="mt-2 text-xs text-[#5F5C55]">{product.care}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-24 border-t border-[#DCD8CE] pt-14">
        <h2 className="mb-8 font-display text-3xl font-medium text-[#1A1918]">
          Pair With
        </h2>
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111110]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
        >
          <div className="w-full max-w-lg border border-[#DCD8CE] bg-[#F6F5F1] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DCD8CE] pb-4">
              <h3 className="font-display text-2xl font-medium text-[#1A1918]">
                {product.gender === 'men' ? "Men's" : "Women's"} Garment Measurements
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="flex h-8 w-8 items-center justify-center hover:bg-[#ECEAE3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-[#5F5C55]">
              All measurements are approximate finished garment dimensions in inches.
            </p>
            <table className="mt-4 w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#1A1918]/20 text-xs text-[#5F5C55]">
                  <th className="py-2 font-medium">Size</th>
                  <th className="py-2 font-medium">Chest</th>
                  <th className="py-2 font-medium">Shoulder</th>
                  <th className="py-2 font-medium">Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD8CE] tabular-nums">
                {sizeRows.map((row) => (
                  <tr key={row.size}>
                    <td className="py-2.5 font-semibold text-[#1A1918]">{row.size}</td>
                    <td className="py-2.5">{row.chest}</td>
                    <td className="py-2.5">{row.shoulder}</td>
                    <td className="py-2.5">{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};
