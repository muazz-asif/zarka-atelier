import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS, type Product } from '../data/products';

export interface CartItem {
  key: string;
  productId: string;
  colorName: string;
  colorHex: string;
  size: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode?: string;
  paymentMethod: 'cod';
  items: Array<{
    productId: string;
    name: string;
    size: string;
    colorName: string;
    quantity: number;
    unitPricePkr: number;
  }>;
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  status: 'Confirmed — Preparing Shipment';
}

export interface AccountProfile {
  name: string;
  email: string;
  phone?: string;
  city?: string;
}

export type PageRoute =
  | { page: 'home' }
  | { page: 'men'; subFilter?: string }
  | { page: 'women'; subFilter?: string }
  | { page: 'new-arrivals' }
  | { page: 'collections'; collection?: string }
  | { page: 'product'; productId: string }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'account' }
  | { page: 'wishlist' }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'faqs' }
  | { page: 'policy'; kind: 'privacy' | 'shipping' | 'returns' };

interface StoreContextValue {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  cart: CartItem[];
  wishlist: string[];
  orders: OrderRecord[];
  account: AccountProfile | null;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  addToCart: (product: Product, colorName: string, colorHex: string, size: string, qty?: number) => void;
  removeFromCart: (key: string) => void;
  updateCartQty: (key: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  placeOrder: (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => OrderRecord;
  signIn: (profile: AccountProfile) => void;
  signOut: () => void;
  cartCount: number;
  cartSubtotalPkr: number;
  shippingPkr: number;
  burnTriggerCount: number;
  replayBurnReveal: () => void;
}

const STORAGE_KEYS = {
  cart: 'zarka_cart_v1',
  wishlist: 'zarka_wishlist_v1',
  orders: 'zarka_orders_v1',
  account: 'zarka_account_v1',
};

const FREE_SHIPPING_THRESHOLD = 15000;
const STANDARD_SHIPPING_PKR = 350;

const StoreContext = createContext<StoreContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>({ page: 'home' });
  const [cart, setCart] = useState<CartItem[]>(() => loadJson(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadJson(STORAGE_KEYS.wishlist, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadJson(STORAGE_KEYS.orders, []));
  const [account, setAccount] = useState<AccountProfile | null>(() =>
    loadJson(STORAGE_KEYS.account, null)
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [burnTriggerCount, setBurnTriggerCount] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      if (account) localStorage.setItem(STORAGE_KEYS.account, JSON.stringify(account));
      else localStorage.removeItem(STORAGE_KEYS.account);
    } catch {
      // ignore
    }
  }, [account]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const navigate = (next: PageRoute) => {
    setRoute(next);
    setSearchOpen(false);
    setCartDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (
    product: Product,
    colorName: string,
    colorHex: string,
    size: string,
    qty = 1
  ) => {
    const key = `${product.id}__${size}__${colorName}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(product.stock, item.quantity + qty) }
            : item
        );
      }
      return [
        ...prev,
        { key, productId: product.id, colorName, colorHex, size, quantity: qty },
      ];
    });
    showToast(`Added ${product.name} (${size}) to bag`);
    setCartDrawerOpen(true);
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const updateCartQty = (key: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(key);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: qty } : item))
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from wishlist');
        return prev.filter((id) => id !== productId);
      }
      showToast('Saved to wishlist');
      return [...prev, productId];
    });
  };

  const placeOrder = (
    orderInput: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>
  ): OrderRecord => {
    const seq = 1041 + orders.length;
    const record: OrderRecord = {
      ...orderInput,
      id: `ZRK-${seq}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed — Preparing Shipment',
    };
    setOrders((prev) => [record, ...prev]);
    setCart([]);
    return record;
  };

  const signIn = (profile: AccountProfile) => {
    setAccount(profile);
    showToast(`Welcome back, ${profile.name}`);
  };

  const signOut = () => {
    setAccount(null);
    showToast('Signed out of local session');
  };

  const { cartCount, cartSubtotalPkr } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const item of cart) {
      const prod = PRODUCTS.find((p) => p.id === item.productId);
      if (prod) {
        count += item.quantity;
        subtotal += prod.pricePkr * item.quantity;
      }
    }
    return { cartCount: count, cartSubtotalPkr: subtotal };
  }, [cart]);

  const shippingPkr =
    cartSubtotalPkr === 0 || cartSubtotalPkr >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_PKR;

  const replayBurnReveal = () => setBurnTriggerCount((c) => c + 1);

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        cart,
        wishlist,
        orders,
        account,
        searchOpen,
        setSearchOpen,
        cartDrawerOpen,
        setCartDrawerOpen,
        toast,
        showToast,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        toggleWishlist,
        placeOrder,
        signIn,
        signOut,
        cartCount,
        cartSubtotalPkr,
        shippingPkr,
        burnTriggerCount,
        replayBurnReveal,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
