import React, { useState } from 'react';
import { Box, Heart } from 'lucide-react';
import { formatPkr, type Product } from '../data/products';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

/**
 * Custom editorial textile swatch artwork for catalog slots without dedicated
 * studio photography, ensuring zero broken images and gallery-grade cohesion.
 */
const TextilePosterFallback: React.FC<{ product: Product }> = ({ product }) => {
  const tone = product.swatchPosterTone ?? {
    bg: '#262421',
    accent: '#C89B5B',
    pattern: 'weave' as const,
  };

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-6 transition-transform duration-500 group-hover:scale-[1.03]"
      style={{ backgroundColor: tone.bg }}
    >
      <svg
        className="absolute inset-0 h-full w-full opacity-22"
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {tone.pattern === 'arch' && (
          <g fill="none" stroke={tone.accent} strokeWidth="1.2">
            <path d="M50,380 L50,150 Q150,40 250,150 L250,380" />
            <path d="M78,380 L78,165 Q150,82 222,165 L222,380" />
            <line x1="150" y1="70" x2="150" y2="380" strokeDasharray="3 6" />
          </g>
        )}
        {tone.pattern === 'diamond' && (
          <g fill="none" stroke={tone.accent} strokeWidth="1">
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2].map((col) => (
                <polygon
                  key={`${row}-${col}`}
                  points={`${col * 100 + 50},${row * 100 + 18} ${col * 100 + 82},${row * 100 + 50} ${col * 100 + 50},${row * 100 + 82} ${col * 100 + 18},${row * 100 + 50}`}
                />
              ))
            )}
          </g>
        )}
        {tone.pattern === 'stripe' && (
          <g stroke={tone.accent} strokeWidth="1">
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={i} x1={i * 20} y1="0" x2={i * 20} y2="400" />
            ))}
          </g>
        )}
        {tone.pattern === 'weave' && (
          <g stroke={tone.accent} strokeWidth="0.9">
            {Array.from({ length: 14 }).map((_, i) => (
              <React.Fragment key={i}>
                <line x1="0" y1={i * 30} x2="300" y2={i * 30} />
                <line x1={i * 24} y1="0" x2={i * 24} y2="400" opacity="0.6" />
              </React.Fragment>
            ))}
          </g>
        )}
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] tracking-widest uppercase" style={{ color: tone.accent }}>
        <span>{product.sku}</span>
        <span>3D Ready</span>
      </div>

      <div className="relative z-10 my-auto text-center">
        <p className="font-display text-2xl leading-snug text-[#F6F5F1] drop-shadow-sm">
          {product.collection}
        </p>
        <div
          className="mx-auto mt-3 h-px w-10"
          style={{ backgroundColor: tone.accent }}
        />
        <p className="mt-3 text-xs tracking-wide text-[#F6F5F1]/80">
          {product.fabric.split(' with ')[0]}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-center gap-2">
        {product.colors.map((c) => (
          <span
            key={c.hex}
            className="h-3 w-3 rounded-full border border-white/40"
            style={{ backgroundColor: c.hex }}
            title={c.name}
          />
        ))}
      </div>
    </div>
  );
};

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, wishlist, toggleWishlist } = useStore();
  const [imgFailed, setImgFailed] = useState(false);
  const wished = wishlist.includes(product.id);

  return (
    <article className="group flex flex-col bg-transparent transition-transform duration-200 hover:-translate-y-0.5">
      {/* Uniform 3:4 studio frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECEAE3]">
        <button
          type="button"
          onClick={() => navigate({ page: 'product', productId: product.id })}
          className="block h-full w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A67332]"
          aria-label={`View ${product.name}`}
        >
          {product.image && !imgFailed ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
          ) : (
            <TextilePosterFallback product={product} />
          )}
        </button>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center bg-[#F6F5F1]/90 text-[#1A1918] transition-colors hover:bg-[#1A1918] hover:text-[#F6F5F1] cursor-pointer"
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.6}
            fill={wished ? '#A67332' : 'none'}
            color={wished ? '#A67332' : 'currentColor'}
          />
        </button>

        {/* Subtle bottom-left hover prompt for 3D viewer */}
        <button
          type="button"
          onClick={() => navigate({ page: 'product', productId: product.id })}
          className="absolute right-3 bottom-3 left-3 flex items-center justify-center gap-1.5 bg-[#111110]/88 py-2.5 text-xs font-medium tracking-wide text-[#F6F5F1] opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
        >
          <Box className="h-3.5 w-3.5 text-[#C89B5B]" />
          <span>Inspect in 3D</span>
        </button>
      </div>

      {/* Clean unboxed editorial metadata (zero pill sandwiches) */}
      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#5F5C55]">
          <span className="truncate">
            {product.collection}
            <span aria-hidden="true"> · </span>
            {product.subType}
          </span>
          {(product.isNew || product.stock <= 5) && (
            <span className="shrink-0 font-medium text-[#A67332]">
              {product.stock <= 5 ? 'Limited' : 'New'}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'product', productId: product.id })}
          className="text-left text-[15px] font-medium leading-snug text-[#1A1918] transition-colors hover:text-[#A67332] cursor-pointer"
        >
          {product.name}
        </button>

        <div className="mt-0.5 flex items-center justify-between">
          <p className="text-[14px] font-semibold tabular-nums text-[#1A1918]">
            {formatPkr(product.pricePkr)}
          </p>
          <div className="flex items-center gap-1">
            {product.colors.map((c) => (
              <span
                key={c.hex}
                className="h-2.5 w-2.5 rounded-full border border-[#1A1918]/20"
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};
