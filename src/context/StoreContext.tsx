import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  DEFAULT_SETTINGS,
  SEED_BANNERS,
  SEED_BRANCHES,
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_CMS_PAGES,
  SEED_FAQS,
  SEED_INSTALLMENTS,
  SEED_PRODUCTS,
} from '../data/catalogSeed';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider, testConnection } from '../lib/firebase';
import {
  checkIsAdminInFirestore,
  clearUserCart,
  ensureUserDocuments,
  fetchStorefrontCatalog,
  fetchUserCart,
  fetchUserWishlist,
  removeUserCartItem,
  sanitizeId,
  setUserWishlistItem,
  upsertUserCartItem,
} from '../services/storeService';
import type {
  Banner,
  Branch,
  Brand,
  CartItem,
  Category,
  CMSPage,
  FAQItem,
  InstallmentPlan,
  Locale,
  Product,
  StoreSettings,
} from '../types/store';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  locale: Locale;
  dir: 'rtl' | 'ltr';
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (ar: string, en: string) => string;
  formatPrice: (val: number) => string;

  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;

  loadingCatalog: boolean;
  seededFromCloud: boolean;
  refreshCatalog: () => Promise<void>;
  products: Product[];
  categories: Category[];
  brands: Brand[];
  banners: Banner[];
  branches: Branch[];
  faqs: FAQItem[];
  installments: InstallmentPlan[];
  pages: CMSPage[];
  settings: StoreSettings;

  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartCount: number;
  cartSubtotal: number;
  addToCart: (
    product: Product,
    options?: { color?: string; storage?: string; ram?: string; quantity?: number }
  ) => Promise<void>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  wishlistIds: string[];
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;

  recentlyViewedIds: string[];
  trackProductView: (productId: string) => void;

  searchHistory: string[];
  addSearchTerm: (term: string) => void;
  clearSearchHistory: () => void;

  notify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LS_LOCALE = 'techstore_locale';
const LS_CART = 'techstore_guest_cart';
const LS_WISHLIST = 'techstore_guest_wishlist';
const LS_RECENT = 'techstore_recently_viewed';
const LS_SEARCH = 'techstore_search_history';

function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage restriction errors in private browsing or sandboxed iframes
  }
}

function safeStorageRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage restriction errors
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = safeStorageGet(LS_LOCALE);
    return saved === 'en' ? 'en' : 'ar';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [seededFromCloud, setSeededFromCloud] = useState(false);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [brands, setBrands] = useState<Brand[]>(SEED_BRANDS);
  const [banners, setBanners] = useState<Banner[]>(SEED_BANNERS);
  const [branches, setBranches] = useState<Branch[]>(SEED_BRANCHES);
  const [faqs, setFaqs] = useState<FAQItem[]>(SEED_FAQS);
  const [installments, setInstallments] = useState<InstallmentPlan[]>(SEED_INSTALLMENTS);
  const [pages, setPages] = useState<CMSPage[]>(SEED_CMS_PAGES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = safeStorageGet(LS_CART);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = safeStorageGet(LS_WISHLIST);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const raw = safeStorageGet(LS_RECENT);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const raw = safeStorageGet(LS_SEARCH);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dir: 'rtl' | 'ltr' = locale === 'ar' ? 'rtl' : 'ltr';

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    safeStorageSet(LS_LOCALE, locale);
  }, [locale, dir]);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const t = useCallback((ar: string, en: string) => (locale === 'ar' ? ar : en), [locale]);

  const formatPrice = useCallback(
    (val: number) => {
      const formatted = Number(val || 0).toLocaleString('en-US');
      return locale === 'ar' ? `${formatted} ر.س` : `SAR ${formatted}`;
    },
    [locale]
  );

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const data = await fetchStorefrontCatalog();
      setProducts(data.products);
      setCategories(data.categories);
      setBrands(data.brands);
      setBanners(data.banners);
      setBranches(data.branches);
      setFaqs(data.faqs);
      setInstallments(data.installments);
      setPages(data.pages);
      setSettings(data.settings);
      setSeededFromCloud(data.seededFromCloud);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (currentUser) {
        try {
          await ensureUserDocuments(
            currentUser.uid,
            currentUser.displayName || currentUser.email?.split('@')[0] || 'Customer',
            currentUser.email || '',
            locale
          );
          const isBootstrapped =
            currentUser.emailVerified && currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
          const isDocAdmin = isBootstrapped || (await checkIsAdminInFirestore(currentUser.uid));
          setIsAdmin(isDocAdmin);

          const [cloudCart, cloudWish] = await Promise.all([
            fetchUserCart(currentUser.uid),
            fetchUserWishlist(currentUser.uid),
          ]);

          // Merge any guest cart items into cloud cart once
          const guestRaw = safeStorageGet(LS_CART);
          const guestCart: CartItem[] = guestRaw ? JSON.parse(guestRaw) : [];
          if (guestCart.length > 0) {
            const merged = [...cloudCart];
            for (const gItem of guestCart) {
              const existing = merged.find((c) => c.id === gItem.id);
              if (existing) {
                existing.quantity = Math.min(99, existing.quantity + gItem.quantity);
                await upsertUserCartItem(currentUser.uid, existing);
              } else {
                merged.push(gItem);
                await upsertUserCartItem(currentUser.uid, gItem);
              }
            }
            safeStorageRemove(LS_CART);
            setCart(merged);
          } else {
            setCart(cloudCart);
          }

          const guestWishRaw = safeStorageGet(LS_WISHLIST);
          const guestWish: string[] = guestWishRaw ? JSON.parse(guestWishRaw) : [];
          if (guestWish.length > 0) {
            const mergedWish = Array.from(new Set([...cloudWish, ...guestWish]));
            for (const pid of guestWish) {
              if (!cloudWish.includes(pid)) {
                await setUserWishlistItem(currentUser.uid, pid, true);
              }
            }
            safeStorageRemove(LS_WISHLIST);
            setWishlistIds(mergedWish);
          } else {
            setWishlistIds(cloudWish);
          }
        } catch (err) {
          console.error('Auth sync error:', err);
        }
      } else {
        setIsAdmin(false);
        try {
          const rawCart = safeStorageGet(LS_CART);
          setCart(rawCart ? JSON.parse(rawCart) : []);
          const rawWish = safeStorageGet(LS_WISHLIST);
          setWishlistIds(rawWish ? JSON.parse(rawWish) : []);
        } catch {
          setCart([]);
          setWishlistIds([]);
        }
      }
    });
    return unsub;
  }, [locale]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify(locale === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Signed in successfully');
    } catch (error) {
      console.error('Sign in failed:', error);
      notify(
        locale === 'ar' ? 'تعذر إتمام تسجيل الدخول' : 'Sign in was cancelled or failed',
        'error'
      );
    }
  }, [locale, notify]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      notify(locale === 'ar' ? 'تم تسجيل الخروج' : 'Signed out', 'info');
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  }, [locale, notify]);

  const addToCart = useCallback(
    async (
      product: Product,
      options?: { color?: string; storage?: string; ram?: string; quantity?: number }
    ) => {
      const qty = Math.max(1, options?.quantity || 1);
      const color = options?.color || product.colors?.[0] || '';
      const storage = options?.storage || product.storages?.[0] || '';
      const ram = options?.ram || product.rams?.[0] || '';
      const variantKey = sanitizeId(
        `${product.id}-${color || 'std'}-${storage || 'std'}-${ram || 'std'}`
      );

      let updatedItem: CartItem | null = null;
      setCart((prev) => {
        const existing = prev.find((item) => item.id === variantKey);
        let next: CartItem[];
        if (existing) {
          updatedItem = {
            ...existing,
            quantity: Math.min(99, existing.quantity + qty),
          };
          next = prev.map((item) => (item.id === variantKey ? updatedItem! : item));
        } else {
          updatedItem = {
            id: variantKey,
            productId: product.id,
            titleAr: product.titleAr,
            titleEn: product.titleEn,
            price: product.price,
            quantity: qty,
            selectedColor: color,
            selectedStorage: storage,
            selectedRam: ram,
            imageKey: product.imageKey,
          };
          next = [...prev, updatedItem];
        }
        if (!user) {
          safeStorageSet(LS_CART, JSON.stringify(next));
        }
        return next;
      });

      if (user && updatedItem) {
        try {
          await upsertUserCartItem(user.uid, updatedItem);
        } catch (err) {
          console.error('Cart sync error:', err);
        }
      }
      notify(
        locale === 'ar'
          ? `تمت إضافة "${product.titleAr}" إلى السلة`
          : `Added "${product.titleEn}" to cart`
      );
    },
    [locale, notify, user]
  );

  const updateCartQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      const clamped = Math.min(99, Math.max(1, quantity));
      let updatedItem: CartItem | null = null;
      setCart((prev) => {
        const next = prev.map((item) => {
          if (item.id === itemId) {
            updatedItem = { ...item, quantity: clamped };
            return updatedItem;
          }
          return item;
        });
        if (!user) {
          safeStorageSet(LS_CART, JSON.stringify(next));
        }
        return next;
      });
      if (user && updatedItem) {
        try {
          await upsertUserCartItem(user.uid, updatedItem);
        } catch (err) {
          console.error('Cart update error:', err);
        }
      }
    },
    [user]
  );

  const removeFromCart = useCallback(
    async (itemId: string) => {
      setCart((prev) => {
        const next = prev.filter((i) => i.id !== itemId);
        if (!user) {
          safeStorageSet(LS_CART, JSON.stringify(next));
        }
        return next;
      });
      if (user) {
        try {
          await removeUserCartItem(user.uid, itemId);
        } catch (err) {
          console.error('Cart delete error:', err);
        }
      }
      notify(locale === 'ar' ? 'تم حذف المنتج من السلة' : 'Removed from cart', 'info');
    },
    [locale, notify, user]
  );

  const clearCart = useCallback(async () => {
    setCart([]);
    safeStorageRemove(LS_CART);
    if (user) {
      try {
        await clearUserCart(user.uid);
      } catch (err) {
        console.error('Cart clear error:', err);
      }
    }
  }, [user]);

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      const next = exists
        ? wishlistIds.filter((id) => id !== productId)
        : [...wishlistIds, productId];
      setWishlistIds(next);
      if (!user) {
        safeStorageSet(LS_WISHLIST, JSON.stringify(next));
      } else {
        try {
          await setUserWishlistItem(user.uid, productId, !exists);
        } catch (err) {
          console.error('Wishlist sync error:', err);
        }
      }
      notify(
        exists
          ? locale === 'ar'
            ? 'تمت الإزالة من المفضلة'
            : 'Removed from wishlist'
          : locale === 'ar'
          ? 'تمت الإضافة إلى المفضلة'
          : 'Saved to wishlist',
        exists ? 'info' : 'success'
      );
    },
    [locale, notify, user, wishlistIds]
  );

  const trackProductView = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 10);
      safeStorageSet(LS_RECENT, JSON.stringify(next));
      return next;
    });
  }, []);

  const addSearchTerm = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setSearchHistory((prev) => {
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, 8);
      safeStorageSet(LS_SEARCH, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
    safeStorageRemove(LS_SEARCH);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    locale,
    dir,
    setLocale,
    toggleLocale,
    t,
    formatPrice,
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    loadingCatalog,
    seededFromCloud,
    refreshCatalog,
    products,
    categories,
    brands,
    banners,
    branches,
    faqs,
    installments,
    pages,
    settings,
    cart,
    cartOpen,
    setCartOpen,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    wishlistIds,
    isInWishlist,
    toggleWishlist,
    recentlyViewedIds,
    trackProductView,
    searchHistory,
    addSearchTerm,
    clearSearchHistory,
    notify,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-semibold shadow-lg border transition-all ${
              toast.tone === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : toast.tone === 'info'
                ? 'bg-slate-900 text-white border-slate-800'
                : 'bg-blue-700 text-white border-blue-800'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
