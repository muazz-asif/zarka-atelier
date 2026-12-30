import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatPkr, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';

export const CartPage: React.FC = () => {
  const {
    cart,
    removeFromCart,
    updateCartQty,
    cartSubtotalPkr,
    shippingPkr,
    navigate,
  } = useStore();

  return (
    <main className="mx-auto max-w-[1200px] px-5 py-14 md:px-10 md:py-20">
      <h1 className="font-display text-4xl font-medium text-[#1A1918]">Shopping Bag</h1>
      <p className="mt-2 text-sm text-[#5F5C55]">
        Review your selected pieces before proceeding to nationwide Cash on Delivery checkout.
      </p>

      {cart.length === 0 ? (
        <div className="mt-12 border border-[#DCD8CE] bg-[#FFFFFF] px-6 py-20 text-center">
          <p className="font-display text-2xl text-[#1A1918]">Your shopping bag is currently empty</p>
          <p className="mt-2 text-sm text-[#5F5C55]">
            Discover our newest embroidered kurtas, sherwanis, and silk ensembles.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'new-arrivals' })}
            className="mt-6 bg-[#1A1918] px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] transition-colors hover:bg-[#A67332] cursor-pointer"
          >
            Browse Collection
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ul className="divide-y divide-[#DCD8CE] border-y border-[#DCD8CE]">
              {cart.map((item) => {
                const product = PRODUCTS.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <li key={item.key} className="flex gap-5 py-6">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'product', productId: product.id })}
                      className="h-32 w-24 shrink-0 overflow-hidden bg-[#ECEAE3] cursor-pointer"
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center text-xs text-[#F6F5F1]"
                          style={{ backgroundColor: item.colorHex }}
                        >
                          ZARKA
                        </div>
                      )}
                    </button>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#5F5C55]">{product.collection}</p>
                          <button
                            type="button"
                            onClick={() => navigate({ page: 'product', productId: product.id })}
                            className="mt-0.5 text-left text-base font-medium text-[#1A1918] hover:text-[#A67332] cursor-pointer"
                          >
                            {product.name}
                          </button>
                          <p className="mt-1 text-xs text-[#5F5C55]">
                            {item.colorName} <span aria-hidden="true">·</span> Size {item.size}
                          </p>
                        </div>

                        <p className="text-sm font-semibold tabular-nums text-[#1A1918]">
                          {formatPkr(product.pricePkr * item.quantity)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center border border-[#DCD8CE] bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-8 w-8 items-center justify-center hover:bg-[#ECEAE3] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-9 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.key, Math.min(product.stock, item.quantity + 1))
                            }
                            aria-label="Increase quantity"
                            className="flex h-8 w-8 items-center justify-center hover:bg-[#ECEAE3] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="inline-flex items-center gap-1.5 text-xs text-[#5F5C55] hover:text-[#9E2D0A] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside className="lg:col-span-4">
            <div className="border border-[#DCD8CE] bg-[#FFFFFF] p-6">
              <h2 className="font-display text-2xl font-medium text-[#1A1918]">Order Summary</h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-[#5F5C55]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPkr(cartSubtotalPkr)}</span>
                </div>
                <div className="flex justify-between text-[#5F5C55]">
                  <span>Shipping (Pakistan)</span>
                  <span className="tabular-nums">
                    {shippingPkr === 0 ? 'Complimentary' : formatPkr(shippingPkr)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#DCD8CE] pt-3 text-base font-semibold text-[#1A1918]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPkr(cartSubtotalPkr + shippingPkr)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate({ page: 'checkout' })}
                className="mt-6 w-full bg-[#1A1918] py-3.5 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] transition-colors hover:bg-[#A67332] cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <p className="mt-3 text-center text-xs text-[#5F5C55]">
                Orders over PKR 15,000 qualify for free delivery
              </p>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};
