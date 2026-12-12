import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  buildTrackingCode,
  createOrderAtomic,
  fetchUserAddresses,
} from '../services/storeService';
import type { Order, UserAddress } from '../types/store';

export const CheckoutPage: React.FC = () => {
  const location = useLocation();
  const state = (location.state as { couponCode?: string; discount?: number } | null) || {};
  const {
    locale,
    t,
    user,
    signInWithGoogle,
    cart,
    cartSubtotal,
    settings,
    branches,
    clearCart,
    formatPrice,
    notify,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');

  const [country, setCountry] = useState('المملكة العربية السعودية');
  const [governorate, setGovernorate] = useState('');
  const [city, setCity] = useState('الرياض');
  const [area, setArea] = useState('');
  const [street, setStreet] = useState('');
  const [notes, setNotes] = useState('');

  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [deliveryMethod, setDeliveryMethod] = useState<'home' | 'branch'>('home');
  const [branchId, setBranchId] = useState(branches[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer' | 'online_gateway'>('cod');

  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
      fetchUserAddresses(user.uid)
        .then(setSavedAddresses)
        .catch(() => {});
    }
  }, [user]);

  const discount = state.discount || 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shippingCost =
    deliveryMethod === 'branch' || afterDiscount >= settings.freeShippingThreshold
      ? 0
      : settings.shippingFee;
  const total = afterDiscount + shippingCost;

  const handleConfirmOrder = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      notify(t('يرجى إدخال الاسم ورقم الهاتف', 'Please enter name and phone'), 'error');
      setStep(1);
      return;
    }
    setSubmitting(true);
    try {
      const orderNumber = `AY-${Date.now().toString().slice(-6)}`;
      const trackingCode = buildTrackingCode(orderNumber, customerPhone);
      const order = await createOrderAtomic(user.uid, {
        orderNumber,
        userId: user.uid,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        shippingAddress: {
          country,
          governorate,
          city,
          area,
          street,
          notes,
        },
        deliveryMethod,
        branchId: deliveryMethod === 'branch' ? branchId : '',
        paymentMethod,
        items: cart.map((c) => ({
          productId: c.productId,
          titleAr: c.titleAr,
          titleEn: c.titleEn,
          price: c.price,
          quantity: c.quantity,
          selectedColor: c.selectedColor || '',
          selectedStorage: c.selectedStorage || '',
          selectedRam: c.selectedRam || '',
          imageKey: c.imageKey,
        })),
        subtotal: cartSubtotal,
        discount,
        couponCode: state.couponCode || '',
        shippingCost,
        total,
        status: 'received',
        trackingCode,
        timeline: [
          {
            status: 'received',
            timestamp: new Date().toISOString(),
            noteAr: 'تم استلام طلبك بنجاح وجاري المراجعة',
            noteEn: 'Order received and queued for confirmation',
          },
        ],
      });
      await clearCart();
      setConfirmedOrder(order);
      setStep(6);
      notify(t('تم تأكيد طلبك بنجاح!', 'Order confirmed successfully!'));
    } catch (error) {
      console.error(error);
      notify(t('تعذر إتمام الطلب، حاول مرة أخرى', 'Failed to place order'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 6 && confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-bold text-slate-950">
            {t('تم استلام طلبك بنجاح!', 'Thank You — Your Order Is Received')}
          </h1>
          <p className="text-sm text-slate-600">
            {t('رقم الطلب الفريد:', 'Unique Order Number:')}{' '}
            <span className="font-mono-num font-bold text-blue-700">{confirmedOrder.orderNumber}</span>
          </p>
          <p className="text-sm text-slate-600">
            {t('الإجمالي:', 'Total:')} <span className="font-mono-num font-bold">{formatPrice(confirmedOrder.total)}</span>
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <Link
              to={`/track-order?order=${encodeURIComponent(confirmedOrder.orderNumber)}&phone=${encodeURIComponent(confirmedOrder.customerPhone)}`}
              className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
            >
              {t('تتبع حالة الطلب', 'Track This Order')}
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              {t('العودة للمتجر', 'Back to Store')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">{t('السلة فارغة', 'Cart is Empty')}</h1>
        <Link to="/" className="mt-4 inline-flex rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-bold text-white">
          {t('تصفح المنتجات', 'Browse Store')}
        </Link>
      </div>
    );
  }

  const stepsMeta = [
    { n: 1, ar: 'بيانات العميل', en: 'Customer' },
    { n: 2, ar: 'العنوان', en: 'Address' },
    { n: 3, ar: 'الاستلام', en: 'Delivery' },
    { n: 4, ar: 'الدفع', en: 'Payment' },
    { n: 5, ar: 'المراجعة', en: 'Review' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 mb-6">
        {t('إتمام الشراء', 'Checkout')}
      </h1>

      {/* Progress Stepper */}
      <div className="grid grid-cols-5 gap-2 mb-8">
        {stepsMeta.map((s) => (
          <button
            key={s.n}
            type="button"
            onClick={() => s.n <= step && setStep(s.n as 1 | 2 | 3 | 4 | 5)}
            className={`rounded-xl p-3 text-center border text-xs font-bold transition-colors ${
              step === s.n
                ? 'border-blue-700 bg-blue-700 text-white'
                : step > s.n
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            <span className="font-mono-num">{s.n}.</span> {locale === 'ar' ? s.ar : s.en}
          </button>
        ))}
      </div>

      {!user && (
        <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-800">
            {t(
              'سجل دخولك بحساب Google لحفظ الطلب في حسابك ومتابعته بشكل آمن',
              'Sign in with Google to link your order securely to your account'
            )}
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            {t('تسجيل الدخول بـ Google', 'Sign In with Google')}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t('المرحلة 1: بيانات العميل', 'Step 1: Customer Details')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">{t('الاسم الكامل *', 'Full Name *')}</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">{t('رقم الهاتف *', 'Phone Number *')}</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+966 5X XXX XXXX"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono-num"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">{t('البريد الإلكتروني', 'Email')}</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!customerName.trim() || !customerPhone.trim()) {
                    notify(t('الاسم ورقم الهاتف مطلوبان', 'Name and phone are required'), 'error');
                    return;
                  }
                  setStep(2);
                }}
                className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
              >
                {t('التالي: عنوان التوصيل', 'Next: Shipping Address')}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t('المرحلة 2: عنوان التوصيل', 'Step 2: Delivery Address')}</h2>
              {savedAddresses.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setCountry(addr.country);
                        setGovernorate(addr.governorate || '');
                        setCity(addr.city);
                        setArea(addr.area || '');
                        setStreet(addr.street);
                        setNotes(addr.notes || '');
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold hover:border-blue-700"
                    >
                      {addr.label}: {addr.city}
                    </button>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('الدولة', 'Country')}</label>
                  <input value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('المحافظة / المنطقة', 'Governorate / State')}</label>
                  <input value={governorate} onChange={(e) => setGovernorate(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('المدينة *', 'City *')}</label>
                  <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('الحي', 'District / Area')}</label>
                  <input value={area} onChange={(e) => setArea(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('الشارع ورقم المبنى *', 'Street & Building *')}</label>
                <input value={street} onChange={(e) => setStreet(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('تفاصيل إضافية', 'Additional Notes')}</label>
                <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold">
                  {t('السابق', 'Back')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!city.trim() || !street.trim()) {
                      notify(t('المدينة والشارع مطلوبان', 'City and street are required'), 'error');
                      return;
                    }
                    setStep(3);
                  }}
                  className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white"
                >
                  {t('التالي: طريقة الاستلام', 'Next: Delivery Method')}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t('المرحلة 3: طريقة الاستلام', 'Step 3: Delivery Method')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('home')}
                  className={`rounded-xl border p-4 text-start ${deliveryMethod === 'home' ? 'border-blue-700 bg-blue-50' : 'border-slate-200'}`}
                >
                  <Truck className="w-5 h-5 text-blue-700 mb-2" />
                  <p className="text-sm font-bold text-slate-900">{t('التوصيل للمنزل', 'Home Delivery')}</p>
                  <p className="text-xs text-slate-600 mt-1">{t('خلال 24-48 ساعة لباب منزلك', '24-48 hours to your doorstep')}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('branch')}
                  className={`rounded-xl border p-4 text-start ${deliveryMethod === 'branch' ? 'border-blue-700 bg-blue-50' : 'border-slate-200'}`}
                >
                  <MapPin className="w-5 h-5 text-blue-700 mb-2" />
                  <p className="text-sm font-bold text-slate-900">{t('الاستلام من الفرع', 'Branch Pickup')}</p>
                  <p className="text-xs text-slate-600 mt-1">{t('استلم مجاناً من أقرب معرض', 'Free pickup at nearest showroom')}</p>
                </button>
              </div>

              {deliveryMethod === 'branch' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">{t('اختر الفرع', 'Select Branch')}</label>
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm bg-white"
                  >
                    {branches.map((br) => (
                      <option key={br.id} value={br.id}>
                        {locale === 'ar' ? `${br.nameAr} — ${br.cityAr}` : `${br.nameEn} — ${br.cityEn}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold">
                  {t('السابق', 'Back')}
                </button>
                <button type="button" onClick={() => setStep(4)} className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white">
                  {t('التالي: طرق الدفع', 'Next: Payment')}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t('المرحلة 4: طرق الدفع', 'Step 4: Payment Method')}</h2>
              <div className="space-y-3">
                {[
                  { id: 'cod', ar: 'الدفع عند الاستلام (نقداً أو شبكة)', en: 'Cash / Card on Delivery' },
                  { id: 'bank_transfer', ar: 'التحويل البنكي المباشر', en: 'Direct Bank Transfer' },
                  { id: 'online_gateway', ar: 'الدفع الإلكتروني (عند ربط البوابة)', en: 'Online Payment Gateway (When Configured)' },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                    className={`w-full rounded-xl border p-4 flex items-center gap-3 text-start ${
                      paymentMethod === pm.id ? 'border-blue-700 bg-blue-50' : 'border-slate-200'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-blue-700 shrink-0" />
                    <span className="text-sm font-bold text-slate-900">{locale === 'ar' ? pm.ar : pm.en}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(3)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold">
                  {t('السابق', 'Back')}
                </button>
                <button type="button" onClick={() => setStep(5)} className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white">
                  {t('التالي: مراجعة الطلب', 'Next: Review Order')}
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t('المرحلة 5: مراجعة وتأكيد الطلب', 'Step 5: Review & Confirm')}</h2>
              <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-sm text-slate-700">
                <p><span className="font-bold">{t('العميل:', 'Customer:')}</span> {customerName} · {customerPhone}</p>
                <p><span className="font-bold">{t('العنوان:', 'Address:')}</span> {country}, {city}, {street}</p>
                <p><span className="font-bold">{t('الاستلام:', 'Delivery:')}</span> {deliveryMethod === 'home' ? t('توصيل للمنزل', 'Home Delivery') : t('استلام من الفرع', 'Branch Pickup')}</p>
                <p><span className="font-bold">{t('الدفع:', 'Payment:')}</span> {paymentMethod}</p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(4)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold">
                  {t('السابق', 'Back')}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmOrder}
                  className="flex-1 rounded-xl bg-blue-700 py-3.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>
                    {submitting
                      ? t('جاري تأكيد الطلب...', 'Confirming Order...')
                      : user
                      ? t('تأكيد وإرسال الطلب', 'Confirm & Place Order')
                      : t('سجل دخول بـ Google لتأكيد الطلب', 'Sign In with Google to Confirm')}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-950">{t('ملخص السلة', 'Order Items')}</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between text-xs gap-2">
                <span className="text-slate-700 line-clamp-1">
                  {item.quantity}x {locale === 'ar' ? item.titleAr : item.titleEn}
                </span>
                <span className="font-bold font-mono-num shrink-0">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{t('المجموع الفرعي', 'Subtotal')}</span>
              <span className="font-mono-num font-bold">{formatPrice(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t('الخصم', 'Discount')}</span>
                <span className="font-mono-num font-bold">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>{t('الشحن', 'Shipping')}</span>
              <span className="font-mono-num font-bold">
                {shippingCost === 0 ? t('مجاني', 'Free') : formatPrice(shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-950 border-t border-slate-200 pt-2">
              <span>{t('الإجمالي', 'Total')}</span>
              <span className="text-blue-700 font-mono-num">{formatPrice(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
