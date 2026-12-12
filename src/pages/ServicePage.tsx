import React, { useState } from 'react';
import { Briefcase, Building2, CreditCard, Gift, HeadphonesIcon, RefreshCw } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { submitServiceTicket } from '../services/storeService';
import type { ServiceTicket } from '../types/store';

export const ServicePage: React.FC = () => {
  const { slug = 'about' } = useParams();
  const { locale, t, pages, faqs, installments, settings, user, signInWithGoogle, formatPrice, notify } =
    useStore();

  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [calcAmount, setCalcAmount] = useState(3500);

  const cmsPage = pages.find((p) => p.slug === slug);

  const interactiveTypeMap: Record<string, { type: ServiceTicket['type']; ar: string; en: string; descAr: string; descEn: string; icon: React.FC<{ className?: string }> }> = {
    contact: {
      type: 'support',
      ar: 'اتصل بنا وخدمة العملاء',
      en: 'Contact Us & Customer Support',
      descAr: 'أرسل استفسارك وسيتواصل معك فريق الدعم الفني وخدمة العملاء.',
      descEn: 'Send your inquiry and our support team will follow up promptly.',
      icon: HeadphonesIcon,
    },
    'trade-in': {
      type: 'exchange',
      ar: 'برنامج شراء واستبدال الأجهزة',
      en: 'Device Trade-In & Exchange',
      descAr: 'قدّم تفاصيل جهازك الحالي للحصول على تقييم استبدال نحو جهاز جديد.',
      descEn: 'Submit your current device specs for a trade-in valuation credit.',
      icon: RefreshCw,
    },
    corporate: {
      type: 'corporate',
      ar: 'حلول الشركات والمؤسسات B2B',
      en: 'Corporate & Enterprise Solutions',
      descAr: 'تجهيز الشركات باللابتوبات والهواتف والشاشات بأسعار الجملة وفواتير ضريبية.',
      descEn: 'Volume procurement for laptops, smartphones, and displays with B2B billing.',
      icon: Building2,
    },
    careers: {
      type: 'job',
      ar: 'الوظائف والانضمام للفريق',
      en: 'Careers at Al-Yusr Smartphones',
      descAr: 'تصفح فرص العمل في المبيعات التقنية والصيانة والخدمات اللوجستية وقدّم طلبك.',
      descEn: 'Apply for roles in retail tech, engineering support, and logistics.',
      icon: Briefcase,
    },
    'gift-cards': {
      type: 'gift_card',
      ar: 'قسائم الهدايا الرقمية',
      en: 'Digital Gift Cards',
      descAr: 'اطلب قسيمة هدايا إلكترونية قابلة للاستبدال في جميع الأقسام والفروع.',
      descEn: 'Request digital gift vouchers redeemable online and across showrooms.',
      icon: Gift,
    },
  };

  const formConfig = interactiveTypeMap[slug];

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!formConfig) return;
    setSubmitting(true);
    try {
      const ticketId = await submitServiceTicket(user.uid, {
        type: formConfig.type,
        name: name.trim() || user.displayName || 'Customer',
        email: email.trim() || user.email || '',
        phone: phone.trim(),
        subject: subject.trim() || formConfig.en,
        details: details.trim(),
      });
      notify(`${t('تم استلام طلبك بنجاح رقم:', 'Request submitted ID:')} ${ticketId}`);
      setSubject('');
      setDetails('');
    } finally {
      setSubmitting(false);
    }
  };

  if (slug === 'installments') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        <div className="rounded-2xl bg-slate-950 text-white p-8">
          <div className="flex items-center gap-2 text-blue-300 text-xs font-bold mb-2">
            <CreditCard className="w-4 h-4" />
            <span>{t('خطط التقسيط المعتمدة', 'Official Installment Plans')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {t('حاسبة وخطط التقسيط الشهري', 'Monthly Installments & Calculator')}
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            {t(
              'خطط تقسيط شفافة قابلة للتعديل من لوحة إدارة المتجر بدون عروض وهمية.',
              'Transparent store-configured installment plans managed directly by administration.'
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-2">
              {t('أدخل قيمة المشتريات لحساب القسط:', 'Enter Purchase Amount:')}{' '}
              <span className="font-mono-num text-blue-700">{formatPrice(calcAmount)}</span>
            </label>
            <input
              type="range"
              min={300}
              max={15000}
              step={100}
              value={calcAmount}
              onChange={(e) => setCalcAmount(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {installments.map((plan) => {
              const eligible = calcAmount >= plan.minOrderAmount;
              const monthly = (calcAmount * (1 + plan.interestPercent / 100)) / plan.months;
              return (
                <div
                  key={plan.id}
                  className={`rounded-xl border p-5 space-y-2 ${
                    eligible ? 'border-blue-200 bg-blue-50/30' : 'border-slate-200 bg-slate-50 opacity-70'
                  }`}
                >
                  <p className="text-xs font-bold text-blue-700 font-mono-num">
                    {plan.months} {t('أشهر', 'Months')}
                  </p>
                  <h3 className="text-base font-bold text-slate-950">
                    {locale === 'ar' ? plan.providerNameAr : plan.providerNameEn}
                  </h3>
                  <p className="text-2xl font-bold text-slate-950 font-mono-num">
                    {formatPrice(Math.round(monthly))}
                    <span className="text-xs font-normal text-slate-500"> / {t('شهر', 'mo')}</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    {t('الحد الأدنى:', 'Min Order:')} {formatPrice(plan.minOrderAmount)} ·{' '}
                    {t('الرسوم:', 'Rate:')} {plan.interestPercent}%
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {formConfig ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <formConfig.icon className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
              {locale === 'ar' ? formConfig.ar : formConfig.en}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {locale === 'ar' ? formConfig.descAr : formConfig.descEn}
            </p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
              <p className="font-bold text-slate-900">{t('بيانات التواصل المباشر', 'Direct Channels')}</p>
              <p className="font-mono-num" dir="ltr">{settings.supportPhone}</p>
              <p>{settings.supportEmail}</p>
            </div>
          </div>

          <form
            onSubmit={handleSubmitTicket}
            className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('الاسم الكامل *', 'Full Name *')}</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('رقم الهاتف *', 'Phone *')}</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono-num"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('البريد الإلكتروني', 'Email')}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {slug === 'trade-in'
                  ? t('موديل الجهاز الحالي والحالة *', 'Current Device Model & Condition *')
                  : slug === 'careers'
                  ? t('المسمى الوظيفي المطلوب *', 'Target Position *')
                  : t('الموضوع *', 'Subject *')}
              </label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('التفاصيل *', 'Details *')}</label>
              <textarea
                required
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-4 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white hover:bg-blue-800"
            >
              {user
                ? submitting
                  ? t('جاري الإرسال...', 'Submitting...')
                  : t('إرسال الطلب', 'Submit Request')
                : t('سجل الدخول بـ Google لإرسال الطلب', 'Sign In with Google to Submit')}
            </button>
          </form>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
            {cmsPage ? (locale === 'ar' ? cmsPage.titleAr : cmsPage.titleEn) : slug}
          </h1>
          <p className="text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {cmsPage
              ? locale === 'ar'
                ? cmsPage.contentAr
                : cmsPage.contentEn
              : t('صفحة خدمة ومعلومات المتجر.', 'Store information and service page.')}
          </p>

          {slug === 'help' && (
            <div className="pt-6 border-t border-slate-200 space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t('الأسئلة الشائعة', 'FAQs')}</h2>
              {faqs.map((f) => (
                <div key={f.id} className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-900">
                    {locale === 'ar' ? f.questionAr : f.questionEn}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600">
                    {locale === 'ar' ? f.answerAr : f.answerEn}
                  </p>
                </div>
              ))}
              <Link
                to="/service/contact"
                className="inline-flex rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white"
              >
                {t('تواصل مع الدعم الفني', 'Contact Support')}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
