import React, { useState } from 'react';
import { Heart, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { validateCouponCode } from '../services/storeService';
import type { Coupon } from '../types/store';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    locale,
    t,
    cart,
    cartSubtotal,
    settings,
    formatPrice,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    isInWishlist,
    notify,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const discountAmount = appliedCoupon
    ? appliedCoupon.discountType === 'percent'
      ? Math.round((cartSubtotal * appliedCoupon.discountValue) / 100)
      : appliedCoupon.discountValue
    : 0;

  const afterDiscount = Math.max(0, cartSubtotal - discountAmount);
  const shippingCost =
    cart.length === 0 || afterDiscount >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const total = afterDiscount + shippingCost;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCheckingCoupon(true);
    try {
      const found = await validateCouponCode(couponInput.trim());
      if (!found) {
        notify(t('كود الخصم غير صالح أو منتهي', 'Invalid or expired coupon code'), 'error');
        return;
      }
      if (cartSubtotal < found.minOrder) {
        notify(
          `${t('الحد الأدنى للكوبون:', 'Minimum order for coupon:')} ${formatPrice(found.minOrder)}`,
          'error'
        );
        return;
      }
      setAppliedCoupon(found);
      notify(t('تم تطبيق كود الخصم بنجاح', 'Coupon applied successfully'));
    } finally {
      setCheckingCoupon(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 mb-8">
        {t('عربة التسوق', 'Shopping Cart')}
      </h1>

      {cart.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center">
          <ShoppingBag className="w-14 h-14 mx-auto text-slate-300" />
          <p className="mt-4 text-lg font-bold text-slate-900">
            {t('عربة التسوق فارغة حالياً', 'Your shopping cart is empty')}
          </p>
          <Link
            to="/category/smartphones"
            className="mt-6 inline-flex rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
          >
            {t('متابعة التسوق', 'Continue Shopping')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <ProductVisual
                  src={item.imageKey}
                  alt={item.titleEn}
                  className="w-24 h-20 rounded-xl object-cover bg-slate-50 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.productId}`}
                    className="text-base font-bold text-slate-900 hover:text-blue-700"
                  >
                    {locale === 'ar' ? item.titleAr : item.titleEn}
                  </Link>
                  {(item.selectedColor || item.selectedStorage || item.selectedRam) && (
                    <p className="mt-1 text-xs text-slate-500">
                      {[item.selectedColor, item.selectedStorage, item.selectedRam]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                  <p className="mt-2 text-sm font-bold text-blue-700 font-mono-num">
                    {formatPrice(item.price)}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="flex items-center rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() =>
                        item.quantity > 1
                          ? updateCartQuantity(item.id, item.quantity - 1)
                          : removeFromCart(item.id)
                      }
                      className="p-2 hover:bg-slate-50"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold font-mono-num">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="p-2 hover:bg-slate-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!isInWishlist(item.productId) && (
                    <button
                      type="button"
                      onClick={() => toggleWishlist(item.productId)}
                      title={t('حفظ للمفضلة', 'Save for later')}
                      className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600"
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    title={t('حذف', 'Remove')}
                    className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 sticky top-32">
            <h2 className="text-lg font-bold text-slate-950">{t('ملخص الطلب', 'Order Summary')}</h2>

            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder={t('كوبون الخصم (مثال: TECH10)', 'Coupon code (e.g. TECH10)')}
                  className="w-full rounded-lg border border-slate-200 ps-9 pe-3 py-2 text-xs uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={checkingCoupon}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                {t('تطبيق', 'Apply')}
              </button>
            </form>

            <div className="space-y-2.5 text-sm border-t border-slate-100 pt-4">
              <div className="flex justify-between text-slate-600">
                <span>{t('المجموع الفرعي', 'Subtotal')}</span>
                <span className="font-bold text-slate-900 font-mono-num">{formatPrice(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>{t('الخصم', 'Discount')}</span>
                  <span className="font-bold font-mono-num">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>{t('الشحن', 'Shipping')}</span>
                <span className="font-bold text-slate-900 font-mono-num">
                  {shippingCost === 0 ? t('مجاني', 'Free') : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-950 border-t border-slate-200 pt-3">
                <span>{t('الإجمالي النهائي', 'Final Total')}</span>
                <span className="text-blue-700 font-mono-num">{formatPrice(total)}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  navigate('/checkout', {
                    state: { couponCode: appliedCoupon?.code || '', discount: discountAmount },
                  })
                }
                className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white hover:bg-blue-800 transition-colors"
              >
                {t('إتمام الطلب', 'Proceed to Checkout')}
              </button>
              <Link
                to="/"
                className="block w-full rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {t('متابعة التسوق', 'Continue Shopping')}
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
