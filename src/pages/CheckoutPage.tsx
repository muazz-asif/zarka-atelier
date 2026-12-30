import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Info } from 'lucide-react';
import { formatPkr, PAKISTAN_CITIES, PRODUCTS } from '../data/products';
import { useStore, type OrderRecord } from '../context/StoreContext';
import { getSupabaseStatus } from '../lib/supabase';

const pkPhoneRegex = /^(\+92|0)?3\d{2}[-\s]?\d{7}$/;

const checkoutSchema = z.object({
  fullName: z.string().min(3, 'Enter your full name'),
  email: z.string().email('Enter a valid email address'),
  phone: z
    .string()
    .regex(pkPhoneRegex, 'Enter a valid Pakistani mobile number (e.g. 0300-1234567)'),
  address: z.string().min(10, 'Provide complete street address including area/sector'),
  city: z.string().min(2, 'Select a delivery city'),
  postalCode: z.string().optional(),
  paymentMethod: z.literal('cod'),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotalPkr, shippingPkr, placeOrder, navigate, account } = useStore();
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const supabaseStatus = getSupabaseStatus();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: account?.name ?? '',
      email: account?.email ?? '',
      phone: account?.phone ?? '',
      city: account?.city ?? 'Lahore',
      paymentMethod: 'cod',
    },
  });

  const onSubmit = (values: CheckoutFormValues) => {
    const lineItems = cart
      .map((item) => {
        const prod = PRODUCTS.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          size: item.size,
          colorName: item.colorName,
          quantity: item.quantity,
          unitPricePkr: prod.pricePkr,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const record = placeOrder({
      customerName: values.fullName,
      email: values.email,
      phone: values.phone,
      address: values.address,
      city: values.city,
      postalCode: values.postalCode,
      paymentMethod: 'cod',
      items: lineItems,
      subtotalPkr: cartSubtotalPkr,
      shippingPkr,
      totalPkr: cartSubtotalPkr + shippingPkr,
    });
    setConfirmedOrder(record);
  };

  if (confirmedOrder) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16 md:px-10">
        <div className="border border-[#DCD8CE] bg-[#FFFFFF] p-8 md:p-10">
          <div className="flex items-center gap-3 text-[#2E5E3E]">
            <CheckCircle2 className="h-6 w-6" />
            <span className="text-xs font-semibold tracking-wider uppercase">
              {confirmedOrder.status}
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-medium text-[#1A1918] md:text-4xl">
            Order #{confirmedOrder.id} Confirmed
          </h1>
          <p className="mt-2 text-sm text-[#5F5C55]">
            Thank you, {confirmedOrder.customerName}. Your Cash on Delivery order has been saved to your browser order log.
            {!supabaseStatus.configured && ' Connect Supabase credentials to persist orders remotely.'}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-3 border-y border-[#DCD8CE] py-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#5F5C55]">Delivery Address</dt>
              <dd className="mt-0.5 text-[#1A1918]">
                {confirmedOrder.address}, {confirmedOrder.city}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5F5C55]">Contact Mobile</dt>
              <dd className="mt-0.5 tabular-nums text-[#1A1918]">{confirmedOrder.phone}</dd>
            </div>
          </dl>

          <ul className="mt-5 divide-y divide-[#ECEAE3] text-sm">
            {confirmedOrder.items.map((item, idx) => (
              <li key={idx} className="flex justify-between py-2.5">
                <span className="text-[#1A1918]">
                  {item.quantity}× {item.name} ({item.size}, {item.colorName})
                </span>
                <span className="tabular-nums font-medium">
                  {formatPkr(item.unitPricePkr * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between border-t border-[#DCD8CE] pt-4 text-base font-semibold text-[#1A1918]">
            <span>Cash on Delivery Total</span>
            <span className="tabular-nums">{formatPkr(confirmedOrder.totalPkr)}</span>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'account' })}
              className="bg-[#1A1918] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] hover:bg-[#A67332] cursor-pointer"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="border border-[#DCD8CE] px-6 py-3 text-xs font-medium text-[#1A1918] hover:bg-[#ECEAE3] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="font-display text-3xl text-[#1A1918]">No items to check out</h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'new-arrivals' })}
          className="mt-6 bg-[#1A1918] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] cursor-pointer"
        >
          Shop Collection
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] px-5 py-14 md:px-10 md:py-20">
      <h1 className="font-display text-4xl font-medium text-[#1A1918]">Checkout</h1>
      <p className="mt-2 text-sm text-[#5F5C55]">
        Nationwide dispatch across Pakistan via Cash on Delivery.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 lg:col-span-7" noValidate>
          <div className="border border-[#DCD8CE] bg-[#FFFFFF] p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-[#1A1918]">
              Recipient &amp; Delivery Details
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1A1918]" htmlFor="fullName">
                  Full Name
                </label>
                <input
                  id="fullName"
                  {...register('fullName')}
                  placeholder="Tariq Mahmood"
                  className="mt-1.5 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#9E2D0A]">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1918]" htmlFor="phone">
                  Pakistani Mobile Number
                </label>
                <input
                  id="phone"
                  {...register('phone')}
                  placeholder="0300-1234567"
                  className="mt-1.5 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#9E2D0A]">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1918]" htmlFor="email">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="name@example.com"
                  className="mt-1.5 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#9E2D0A]">{errors.email.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1A1918]" htmlFor="address">
                  Complete Street Address
                </label>
                <input
                  id="address"
                  {...register('address')}
                  placeholder="House 14, Street 6, Gulberg III"
                  className="mt-1.5 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#9E2D0A]">{errors.address.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1918]" htmlFor="city">
                  City
                </label>
                <select
                  id="city"
                  {...register('city')}
                  className="mt-1.5 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                >
                  {PAKISTAN_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                {errors.city && (
                  <p className="mt-1 text-xs text-[#9E2D0A]">{errors.city.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1918]" htmlFor="postalCode">
                  Postal Code (Optional)
                </label>
                <input
                  id="postalCode"
                  {...register('postalCode')}
                  placeholder="54660"
                  className="mt-1.5 w-full border border-[#DCD8CE] bg-[#F6F5F1]/60 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#1A1918] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="border border-[#DCD8CE] bg-[#FFFFFF] p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-[#1A1918]">Payment Method</h2>
            <div className="mt-4 space-y-3">
              <label className="flex cursor-pointer items-start gap-3 border border-[#1A1918] bg-[#F6F5F1]/60 p-4">
                <input
                  type="radio"
                  value="cod"
                  {...register('paymentMethod')}
                  className="mt-1 accent-[#1A1918]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#1A1918]">Cash on Delivery (COD)</p>
                  <p className="mt-0.5 text-xs text-[#5F5C55]">
                    Pay in PKR upon delivery at your doorstep. Available in all listed cities.
                  </p>
                </div>
              </label>

              <div className="flex items-start gap-3 border border-[#DCD8CE] bg-[#ECEAE3]/50 p-4 text-xs text-[#5F5C55]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A67332]" />
                <p>
                  Card, JazzCash, and Easypaisa online payments are intentionally disabled until live merchant gateway credentials are configured on a backend server.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#1A1918] py-4 text-xs font-semibold tracking-wider uppercase text-[#F6F5F1] transition-colors hover:bg-[#A67332] cursor-pointer"
          >
            Place Cash on Delivery Order · {formatPkr(cartSubtotalPkr + shippingPkr)}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 border border-[#DCD8CE] bg-[#FFFFFF] p-6">
            <h2 className="font-display text-2xl font-medium text-[#1A1918]">Order Summary</h2>
            <ul className="mt-5 divide-y divide-[#ECEAE3]">
              {cart.map((item) => {
                const product = PRODUCTS.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <li key={item.key} className="flex justify-between gap-4 py-3 text-sm">
                    <div>
                      <p className="font-medium text-[#1A1918]">
                        {item.quantity}× {product.name}
                      </p>
                      <p className="text-xs text-[#5F5C55]">
                        {item.colorName} · Size {item.size}
                      </p>
                    </div>
                    <span className="shrink-0 tabular-nums font-medium text-[#1A1918]">
                      {formatPkr(product.pricePkr * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[#DCD8CE] pt-4 text-sm">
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
              <div className="flex justify-between border-t border-[#DCD8CE] pt-3 text-base font-semibold text-[#1A1918]">
                <span>Total (PKR)</span>
                <span className="tabular-nums">{formatPkr(cartSubtotalPkr + shippingPkr)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};
