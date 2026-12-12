import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Package, Search, Truck } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { trackOrderLookup } from '../services/storeService';
import type { OrderStatus, OrderTimelineEntry } from '../types/store';

const STAGES: { status: OrderStatus; ar: string; en: string }[] = [
  { status: 'received', ar: 'تم استلام الطلب', en: 'Order Received' },
  { status: 'confirmed', ar: 'تم تأكيد الطلب', en: 'Order Confirmed' },
  { status: 'preparing', ar: 'قيد التجهيز', en: 'Preparing Shipment' },
  { status: 'shipped', ar: 'تم الشحن', en: 'Shipped' },
  { status: 'out_for_delivery', ar: 'خرج للتوصيل', en: 'Out for Delivery' },
  { status: 'delivered', ar: 'تم التسليم', en: 'Delivered' },
];

export const OrderTrackingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { locale, t, notify } = useStore();

  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    orderNumber: string;
    status: OrderStatus;
    deliveryMethod: 'home' | 'branch';
    timeline?: OrderTimelineEntry[];
  } | null>(null);
  const [searched, setSearched] = useState(false);

  const runLookup = async (ord: string, ph: string) => {
    if (!ord.trim() || !ph.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await trackOrderLookup(ord.trim(), ph.trim());
      setResult(data);
      if (!data) {
        notify(t('لم يتم العثور على طلب بهذه البيانات', 'No order found matching these details'), 'info');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qOrd = searchParams.get('order');
    const qPh = searchParams.get('phone');
    if (qOrd && qPh) {
      runLookup(qOrd, qPh);
    }
  }, []);

  const currentStageIndex = result ? STAGES.findIndex((s) => s.status === result.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center max-w-xl mx-auto mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
          {t('تتبع حالة الطلب', 'Track Your Order')}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t(
            'أدخل رقم الطلب ورقم الهاتف المستخدم عند الشراء لمتابعة مراحل الشحن والتوصيل',
            'Enter your order number and phone number to view live delivery milestones'
          )}
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runLookup(orderNumber, phone);
        }}
        className="rounded-2xl border border-slate-200 bg-white p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8"
      >
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder={t('رقم الطلب (مثال: AY-123456)', 'Order # (e.g. AY-123456)')}
          className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-mono-num"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={t('رقم الهاتف', 'Phone Number')}
          className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-mono-num"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-blue-700 py-3 text-sm font-bold text-white hover:bg-blue-800 inline-flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? t('جاري البحث...', 'Searching...') : t('تتبع الطلب', 'Track Order')}</span>
        </button>
      </form>

      {result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs text-slate-500">{t('رقم الطلب', 'Order Number')}</p>
              <p className="text-xl font-bold text-slate-950 font-mono-num">{result.orderNumber}</p>
            </div>
            <div className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
              {result.status === 'cancelled'
                ? t('ملغي', 'Cancelled')
                : locale === 'ar'
                ? STAGES[currentStageIndex]?.ar
                : STAGES[currentStageIndex]?.en}
            </div>
          </div>

          {result.status !== 'cancelled' && (
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
              {STAGES.map((stage, idx) => {
                const done = idx <= currentStageIndex;
                return (
                  <div key={stage.status} className="flex flex-col items-center text-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                        done
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-4 h-4" />}
                    </div>
                    <p
                      className={`mt-2 text-xs font-bold ${
                        done ? 'text-slate-950' : 'text-slate-400'
                      }`}
                    >
                      {locale === 'ar' ? stage.ar : stage.en}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {result.timeline && result.timeline.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-bold text-slate-900">{t('سجل التحديثات', 'Milestone History')}</h3>
              {result.timeline.map((entry, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm">
                  <Truck className="w-4 h-4 text-blue-700 mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      {locale === 'ar' ? entry.noteAr : entry.noteEn}
                    </p>
                    <p className="text-xs text-slate-500 font-mono-num">
                      {new Date(entry.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {searched && !loading && !result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Package className="w-10 h-10 mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {t('تأكد من صحة رقم الطلب ورقم الهاتف المدخلين.', 'Please verify your order number and phone number.')}
          </p>
        </div>
      )}
    </div>
  );
};
