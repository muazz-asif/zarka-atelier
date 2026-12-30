import React from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { formatPkr, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    removeFromCart,
    updateCartQty,
    cartSubtotalPkr,
    shippingPkr,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const freeThreshold = 15000;
  const remaining = Math.max(0, freeThreshold - cartSubtotalPkr);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <button
        type="button"
        onClick={() => setCartDrawerOpen(false)}
        aria-label="Close shopping bag"
        className="absolute inset-0 bg-[#111110]/55"
      />

      <aside className="relative flex h-full w-full max-w-md flex-col border-l border-[#DCD8CE] bg-[#F6F5F1] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DCD8CE] px-6 py-5">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#1A1918]">Shopping Bag</h2>
            <p className="text-xs text-[#5F5C55]">Cash on Delivery available nationwide</p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center text-[#1A1918] hover:bg-[#ECEAE3] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && (
          <div className="border-b border-[#DCD8CE] bg-[#ECEAE3]/70 px-6 py-2.5 text-xs text-[#3F3D38]">
            {remaining === 0 ? (
              <span>Complimentary standard shipping across Pakistan unlocked.</span>
            ) : (
              <span>
                Add <strong className="tabular-nums">{formatPkr(remaining)}</strong> more for complimentary delivery.
              </span>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-2xl text-[#1A1918]">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm text-[#5F5C55]">
                Explore tailored menswear and couture eastern ensembles crafted in Lahore.
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'new-arrivals' })}
                className="mt-6 bg-[#1A1918] px-6 py-2.5 text-xs font-medium tracking-wide text-[#F6F5F1] transition-colors hover:bg-[#A67332] cursor-pointer"
              >
                Explore New Arrivals
              </button>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-[#DCD8CE]">
              {cart.map((item) => {
                const product = PRODUCTS.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                    <div className="h-24 w-[72px] shrink-0 overflow-hidden bg-[#ECEAE3]">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center text-[10px] font-medium text-[#F6F5F1]"
                          style={{ backgroundColor: item.colorHex }}
                        >
                          ZARKA
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate({ page: 'product', productId: product.id })}
                            className="text-left text-sm font-medium text-[#1A1918] hover:text-[#A67332] cursor-pointer"
                          >
                            {product.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label="Remove item"
                            className="text-[#5F5C55] hover:text-[#9E2D0A] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-[#5F5C55]">
                          {item.colorName} <span aria-hidden="true">·</span> Size {item.size}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-[#DCD8CE]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#1A1918] hover:bg-[#ECEAE3] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.key, Math.min(product.stock, item.quantity + 1))
                            }
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#1A1918] hover:bg-[#ECEAE3] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold tabular-nums text-[#1A1918]">
                          {formatPkr(product.pricePkr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#DCD8CE] bg-[#FFFFFF] px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5F5C55]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPkr(cartSubtotalPkr)}</span>
              </div>
              <div className="flex justify-between text-[#5F5C55]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shippingPkr === 0 ? 'Complimentary' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#DCD8CE] pt-2.5 text-base font-semibold text-[#1A1918]">
                <span>Total</span>
                <span className="tabular-nums">{formatPkr(cartSubtotalPkr + shippingPkr)}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'checkout' })}
                className="w-full bg-[#1A1918] py-3 text-xs font-medium tracking-wide text-[#F6F5F1] transition-colors hover:bg-[#A67332] cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'cart' })}
                className="w-full border border-[#1A1918]/25 py-2.5 text-xs font-medium text-[#1A1918] transition-colors hover:bg-[#ECEAE3] cursor-pointer"
              >
                View Full Bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
