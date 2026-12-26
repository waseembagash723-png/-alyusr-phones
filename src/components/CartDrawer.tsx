import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { AdSlot } from './AdSlot';
import { ProductVisual } from './ProductVisual';

export const CartDrawer: React.FC = () => {
  const {
    locale,
    t,
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    formatPrice,
  } = useStore();

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-950/50" onClick={() => setCartOpen(false)} />
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-700" />
            <h2 className="text-base font-bold text-slate-900">
              {t('عربة التسوق', 'Shopping Cart')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label={t('إغلاق', 'Close')}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-12 h-12 mx-auto text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {t('سلة التسوق فارغة حالياً', 'Your cart is currently empty')}
              </p>
              <Link
                to="/category/smartphones"
                onClick={() => setCartOpen(false)}
                className="mt-4 inline-flex rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                {t('تصفح المنتجات', 'Browse Products')}
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-xl border border-slate-200 p-3 bg-white"
              >
                <ProductVisual
                  src={item.imageKey}
                  alt={item.titleEn}
                  className="w-20 h-20 rounded-lg object-cover bg-slate-50 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.productId}`}
                    onClick={() => setCartOpen(false)}
                    className="text-sm font-bold text-slate-900 line-clamp-2 hover:text-blue-700"
                  >
                    {locale === 'ar' ? item.titleAr : item.titleEn}
                  </Link>
                  {(item.selectedColor || item.selectedStorage) && (
                    <p className="mt-1 text-xs text-slate-500">
                      {[item.selectedColor, item.selectedStorage, item.selectedRam]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-blue-700 font-mono-num">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity > 1
                            ? updateCartQuantity(item.id, item.quantity - 1)
                            : removeFromCart(item.id)
                        }
                        aria-label={t('تقليل', 'Decrease')}
                        className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold font-mono-num">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        aria-label={t('زيادة', 'Increase')}
                        className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={t('حذف', 'Remove')}
                        className="ms-1 p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          <AdSlot variant="strip" className="mt-4" />
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{t('المجموع الفرعي', 'Subtotal')}</span>
              <span className="text-lg font-bold text-slate-950 font-mono-num">
                {formatPrice(cartSubtotal)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setCartOpen(false)}
                className="rounded-lg border border-slate-300 bg-white py-2.5 text-center text-xs font-bold text-slate-800 hover:bg-slate-100"
              >
                {t('عرض السلة', 'View Cart')}
              </Link>
              <Link
                to="/checkout"
                onClick={() => setCartOpen(false)}
                className="rounded-lg bg-blue-700 py-2.5 text-center text-xs font-bold text-white hover:bg-blue-800"
              >
                {t('إتمام الطلب', 'Checkout')}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
