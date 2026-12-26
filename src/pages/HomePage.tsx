import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BadgePercent,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coffee,
  CreditCard,
  Ear,
  ExternalLink,
  Gamepad2,
  Headphones,
  HeadphonesIcon,
  Keyboard,
  Laptop,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Truck,
  Tv,
  Usb,
  Utensils,
  Watch,
  Wind,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdSlot, PARTNER_OFFERS_AD_URL } from '../components/AdSlot';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { subscribeNewsletter } from '../services/storeService';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Apple: Smartphone,
  Smartphone,
  CreditCard,
  RefreshCw,
  Tv,
  Laptop,
  HeadphonesIcon,
  Keyboard,
  Wind,
  Utensils,
  Award,
  Tablet,
  Watch,
  Ear,
  Headphones,
  Zap,
  Gamepad2,
  Coffee,
  Monitor,
  Usb,
};

const APPLE_TABS = ['iPhone', 'MacBook', 'iPad', 'Accessories', 'Apple Watch', 'AirPods'];

const BEST_SELLER_TABS = [
  { id: 'أفضل العروض', ar: 'أفضل العروض', en: 'Best Deals' },
  { id: 'الموبايلات', ar: 'الموبايلات', en: 'Smartphones' },
  { id: 'اللابتوبات', ar: 'اللابتوبات', en: 'Laptops' },
  { id: 'التابلت', ar: 'التابلت', en: 'Tablets' },
  { id: 'الشاشات', ar: 'الشاشات', en: 'TVs & Monitors' },
  { id: 'الساعات الذكية', ar: 'الساعات الذكية', en: 'Smartwatches' },
  { id: 'السماعات', ar: 'السماعات', en: 'Audio' },
  { id: 'الأجهزة المنزلية', ar: 'الأجهزة المنزلية', en: 'Home Appliances' },
];

const SMARTPHONE_SEGMENTS = [
  { id: 'all', ar: 'الكل', en: 'All' },
  { id: 'أقل من سعر محدد', ar: 'أقل من 1,500 ر.س', en: 'Under 1,500 SAR' },
  { id: 'هواتف الألعاب', ar: 'هواتف الألعاب', en: 'Gaming' },
  { id: 'هواتف التصوير', ar: 'هواتف التصوير', en: 'Camera Pro' },
  { id: 'هواتف الترفيه', ar: 'هواتف الترفيه', en: 'Entertainment' },
  { id: 'اختيارات الخبراء', ar: 'اختيارات الخبراء', en: 'Editor Picks' },
];

export const HomePage: React.FC = () => {
  const {
    locale,
    dir,
    t,
    banners,
    categories,
    brands,
    products,
    faqs,
    notify,
    loadingCatalog,
  } = useStore();

  const heroBanners = useMemo(
    () => banners.filter((b) => b.placement === 'hero' && b.active),
    [banners]
  );
  const specialBanners = useMemo(
    () => banners.filter((b) => b.placement === 'special_offer' && b.active),
    [banners]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const [activeAppleTab, setActiveAppleTab] = useState('iPhone');
  const [activeBestTab, setActiveBestTab] = useState('أفضل العروض');
  const [activePhoneSeg, setActivePhoneSeg] = useState('all');
  const [activeDeptTab, setActiveDeptTab] = useState<'laptops' | 'accessories' | 'appliances'>('laptops');
  const [faqTab, setFaqTab] = useState<'all' | 'shipping' | 'warranty' | 'installments'>('all');
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);

  const [newsEmail, setNewsEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroBanners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  const appleProducts = useMemo(() => {
    const filtered = products.filter(
      (p) => p.isApple && (p.appleTab === activeAppleTab || p.brandId === 'apple')
    );
    const exact = filtered.filter((p) => p.appleTab === activeAppleTab);
    return exact.length > 0 ? exact : filtered;
  }, [activeAppleTab, products]);

  const bestSellerProducts = useMemo(() => {
    if (activeBestTab === 'أفضل العروض') {
      return products.filter((p) => (p.discountPercent || 0) >= 10 || p.isBestSeller).slice(0, 8);
    }
    const exact = products.filter((p) => p.bestSellerTab === activeBestTab);
    return exact.length > 0 ? exact : products.slice(0, 6);
  }, [activeBestTab, products]);

  const smartphoneProducts = useMemo(() => {
    const phones = products.filter((p) => p.categoryId === 'smartphones');
    if (activePhoneSeg === 'all') return phones;
    if (activePhoneSeg === 'أقل من سعر محدد') return phones.filter((p) => p.price < 1500);
    return phones.filter((p) => p.smartphoneSegment === activePhoneSeg);
  }, [activePhoneSeg, products]);

  const deptProducts = useMemo(() => {
    if (activeDeptTab === 'laptops') {
      return products.filter((p) => ['laptops', 'tablets', 'desktops'].includes(p.categoryId));
    }
    if (activeDeptTab === 'accessories') {
      return products.filter((p) =>
        ['smartwatches', 'earbuds', 'headphones', 'office-accessories'].includes(p.categoryId)
      );
    }
    return products.filter((p) => ['tvs', 'coffee', 'kitchen', 'small-appliances'].includes(p.categoryId));
  }, [activeDeptTab, products]);

  const specialOfferProducts = useMemo(
    () => products.filter((p) => (p.discountPercent || 0) >= 10).slice(0, 8),
    [products]
  );

  const visibleFaqs = useMemo(() => {
    if (faqTab === 'all') return faqs;
    return faqs.filter((f) => f.category === faqTab);
  }, [faqTab, faqs]);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsEmail.includes('@')) {
      notify(t('يرجى إدخال بريد إلكتروني صحيح', 'Please enter a valid email'), 'error');
      return;
    }
    setSubmittingNews(true);
    try {
      await subscribeNewsletter(newsEmail, locale);
      notify(t('تم الاشتراك في النشرة البريدية بنجاح', 'Subscribed to newsletter'));
      setNewsEmail('');
    } finally {
      setSubmittingNews(false);
    }
  };

  const categoryRoute = (catId: string) => {
    if (catId === 'help-center') return '/service/help';
    if (catId === 'trade-in') return '/service/trade-in';
    if (catId === 'installments') return '/service/installments';
    return `/category/${catId}`;
  };

  const currentHero = heroBanners[slideIdx] || heroBanners[0];

  return (
    <div className="bg-white">
      {/* 1. MAIN HERO SLIDER */}
      <section className="max-w-7xl mx-auto px-4 pt-4 pb-8">
        {currentHero && (
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || heroBanners.length <= 1) return;
              const delta = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(delta) > 40) {
                setSlideIdx((prev) =>
                  delta > 0
                    ? (prev - 1 + heroBanners.length) % heroBanners.length
                    : (prev + 1) % heroBanners.length
                );
              }
              touchStartX.current = null;
            }}
            className="relative rounded-2xl overflow-hidden bg-slate-950 text-white border border-slate-200 shadow-sm"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[380px] lg:min-h-[460px]">
              <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center z-10 bg-gradient-to-b lg:bg-gradient-to-l from-slate-950 via-slate-950/95 to-slate-900">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-300">
                  <span>{locale === 'ar' ? currentHero.badgeAr : currentHero.badgeEn}</span>
                  {currentHero.discountText && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num text-amber-300">{currentHero.discountText}</span>
                    </>
                  )}
                </div>

                <h1 className="mt-3 text-2xl sm:text-4xl font-bold leading-tight text-balance">
                  {locale === 'ar' ? currentHero.titleAr : currentHero.titleEn}
                </h1>

                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {locale === 'ar' ? currentHero.subtitleAr : currentHero.subtitleEn}
                </p>

                {currentHero.priceText && (
                  <p className="mt-4 text-lg font-bold text-blue-300 font-mono-num">
                    {currentHero.priceText}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to={currentHero.linkUrl}
                    className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-600 transition-colors whitespace-nowrap"
                  >
                    {locale === 'ar' ? currentHero.ctaTextAr : currentHero.ctaTextEn}
                  </Link>
                  <Link
                    to="/category/deals"
                    className="rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {t('اكتشف العروض', 'Discover Deals')}
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full">
                <ProductVisual
                  src={currentHero.imageKey}
                  alt={locale === 'ar' ? currentHero.titleAr : currentHero.titleEn}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent lg:hidden" />
              </div>
            </div>

            {heroBanners.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label={t('الشريحة السابقة', 'Previous slide')}
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + heroBanners.length) % heroBanners.length)
                  }
                  className="absolute top-1/2 -translate-y-1/2 start-3 w-10 h-10 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow hover:bg-white transition"
                >
                  {dir === 'rtl' ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  aria-label={t('الشريحة التالية', 'Next slide')}
                  onClick={() => setSlideIdx((prev) => (prev + 1) % heroBanners.length)}
                  className="absolute top-1/2 -translate-y-1/2 end-3 w-10 h-10 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow hover:bg-white transition"
                >
                  {dir === 'rtl' ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
                <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2">
                  {heroBanners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setSlideIdx(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === slideIdx ? 'w-7 bg-blue-500' : 'w-2 bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* AD SLOT 1 */}
      <div className="max-w-7xl mx-auto px-4 pb-6">
        <AdSlot variant="triple" />
      </div>

      {/* 2. SHOP BY CATEGORY (20 Categories) */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
            {t('تسوق حسب القسم', 'Shop by Category')}
          </h2>
          <Link to="/category/smartphones" className="text-sm font-semibold text-blue-700 hover:underline">
            {t('عرض الكل', 'View All')}
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-3">
          {categories.map((cat) => {
            const IconComp = ICON_MAP[cat.iconName] || Smartphone;
            return (
              <Link
                key={cat.id}
                to={categoryRoute(cat.id)}
                className="group flex flex-col items-center justify-center text-center rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 hover:bg-white hover:border-blue-700 hover:shadow-sm transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-700 group-hover:bg-blue-700 group-hover:text-white transition-colors">
                  <IconComp className="w-5 h-5" />
                </div>
                <span className="mt-2.5 text-xs font-bold text-slate-800 line-clamp-2 leading-tight">
                  {locale === 'ar' ? cat.nameAr : cat.nameEn}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. SPECIAL OFFERS */}
      <section className="bg-slate-50 py-10 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
                {t('عروض حصرية وخصومات الأسبوع', 'Special Offers & Deals')}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {t('أقوى التخفيضات المختارة على الأجهزة والملحقات', 'Curated savings across top electronics')}
              </p>
            </div>
            <Link to="/category/deals" className="text-sm font-semibold text-blue-700 hover:underline">
              {t('جميع العروض', 'All Deals')}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {specialBanners.map((b) => (
              <Link
                key={b.id}
                to={b.linkUrl}
                className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-12 items-stretch hover:shadow-md transition-shadow"
              >
                <div className="sm:col-span-6 p-6 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-blue-700">
                      {locale === 'ar' ? b.badgeAr : b.badgeEn}
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-950">
                      {locale === 'ar' ? b.titleAr : b.titleEn}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      {locale === 'ar' ? b.subtitleAr : b.subtitleEn}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 font-mono-num">{b.priceText}</span>
                    <span className="text-xs font-bold text-blue-700 group-hover:underline">
                      {locale === 'ar' ? b.ctaTextAr : b.ctaTextEn}
                    </span>
                  </div>
                </div>
                <div className="sm:col-span-6 aspect-[4/3] sm:aspect-auto bg-slate-100 overflow-hidden">
                  <ProductVisual
                    src={b.imageKey}
                    alt={locale === 'ar' ? b.titleAr : b.titleEn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {loadingCatalog
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-72 rounded-xl bg-slate-200 animate-pulse" />
                ))
              : specialOfferProducts.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* AD SLOT 2 */}
      <div className="max-w-7xl mx-auto px-4 pt-8">
        <AdSlot variant="triple" />
      </div>

      {/* 4. APPLE STORE ECOSYSTEM */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
              {t('متجر Apple المعتمد', 'Apple Ecosystem Store')}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t('تصفح أحدث إصدارات أبل بضمان رسمي', 'Explore authentic Apple devices & accessories')}
            </p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-100 p-1 rounded-xl">
            {APPLE_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveAppleTab(tab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  activeAppleTab === tab
                    ? 'bg-slate-950 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {appleProducts.map((p) => (
            <div key={p.id} className="w-64 sm:w-72 shrink-0">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        <AdSlot variant="strip" />
      </div>

      {/* 5. BEST SELLERS WITH DYNAMIC TABS */}
      <section className="bg-slate-50 py-12 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
              {t('الأكثر مبيعاً', 'Best Sellers')}
            </h2>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white border border-slate-200 p-1 rounded-xl">
              {BEST_SELLER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveBestTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                    activeBestTab === tab.id
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {locale === 'ar' ? tab.ar : tab.en}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {bestSellerProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. SHOP BY BRANDS (19 Brands) */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
            {t('تسوق حسب العلامة التجارية', 'Shop by Brands')}
          </h2>
          <Link to="/brands" className="text-sm font-semibold text-blue-700 hover:underline">
            {t('كل الماركات', 'All Brands')}
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-3">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              to={`/brand/${brand.id}`}
              className="rounded-xl border border-slate-200 bg-white px-3 py-4 text-center hover:border-blue-700 hover:shadow-sm transition-all flex flex-col items-center justify-center"
            >
              <span className="text-sm font-bold text-slate-900 tracking-tight">{brand.name}</span>
              <span className="mt-1 text-[10px] text-slate-500 line-clamp-1">
                {locale === 'ar' ? brand.taglineAr : brand.taglineEn}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* AD SLOT 3 */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <AdSlot variant="triple" />
      </div>

      {/* 7. SMARTPHONES HUB */}
      <section className="max-w-7xl mx-auto px-4 py-10 border-t border-slate-100">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
              {t('الهواتف الذكية', 'Smartphones Hub')}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t('اختر هاتفك حسب الأداء والتصوير والميزانية', 'Filter phones by gaming, camera, or budget')}
            </p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-100 p-1 rounded-xl">
            {SMARTPHONE_SEGMENTS.map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={() => setActivePhoneSeg(seg.id)}
                className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  activePhoneSeg === seg.id
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {locale === 'ar' ? seg.ar : seg.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {smartphoneProducts.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        <AdSlot variant="strip" />
      </div>

      {/* 8. LAPTOPS, ACCESSORIES & HOME APPLIANCES SHOWCASE */}
      <section className="bg-slate-50 py-12 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 bg-white border border-slate-200 p-1 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setActiveDeptTab('laptops')}
                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  activeDeptTab === 'laptops' ? 'bg-slate-950 text-white' : 'text-slate-600'
                }`}
              >
                {t('اللابتوبات والتابلت', 'Laptops & Tablets')}
              </button>
              <button
                type="button"
                onClick={() => setActiveDeptTab('accessories')}
                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  activeDeptTab === 'accessories' ? 'bg-slate-950 text-white' : 'text-slate-600'
                }`}
              >
                {t('الإكسسوارات والساعات', 'Accessories & Audio')}
              </button>
              <button
                type="button"
                onClick={() => setActiveDeptTab('appliances')}
                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  activeDeptTab === 'appliances' ? 'bg-slate-950 text-white' : 'text-slate-600'
                }`}
              >
                {t('الأجهزة المنزلية والشاشات', 'Home & TVs')}
              </button>
            </div>
            <Link
              to={
                activeDeptTab === 'laptops'
                  ? '/category/laptops'
                  : activeDeptTab === 'accessories'
                  ? '/category/earbuds'
                  : '/category/coffee'
              }
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              {t('تصفح القسم بالكامل', 'Explore Category')}
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {deptProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* AD SLOT 4 */}
      <div className="max-w-7xl mx-auto px-4 pt-8">
        <AdSlot variant="triple" />
      </div>

      {/* 9. WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-950 text-center mb-8">
          {t('لماذا تختار شركة اليسر للهواتف الذكية؟', 'Why Choose Al-Yusr Smartphones?')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: BadgePercent,
              titleAr: 'أفضل سعر وعروض مستمرة',
              titleEn: 'Competitive Pricing',
              descAr: 'أسعار شفافة وخصومات أسبوعية على أحدث الأجهزة الإلكترونية.',
              descEn: 'Transparent pricing and weekly deals across top brands.',
            },
            {
              icon: CreditCard,
              titleAr: 'خيارات دفع وتقسيط متعددة',
              titleEn: 'Flexible Payments',
              descAr: 'دفع عند الاستلام، تحويل بنكي، وخطط تقسيط معتمدة من الإدارة.',
              descEn: 'Cash on delivery, bank transfer, and transparent installment plans.',
            },
            {
              icon: ShieldCheck,
              titleAr: 'ضمان رسمي وخدمة ما بعد البيع',
              titleEn: 'Official Warranty',
              descAr: 'جميع المنتجات أصلية ومشمولة بضمان الوكيل المعتمد واستبدال مرن.',
              descEn: '100% genuine factory-sealed hardware with official warranty.',
            },
            {
              icon: Truck,
              titleAr: 'دعم فني وشحن سريع',
              titleEn: 'Fast Delivery & Support',
              descAr: 'شحن سريع لباب المنزل أو استلام فوري من الفروع مع خدمة عملاء مخصصة.',
              descEn: 'Rapid doorstep delivery, branch pickup, and dedicated support.',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col items-start gap-3"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-950">
                {locale === 'ar' ? item.titleAr : item.titleEn}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {locale === 'ar' ? item.descAr : item.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        <AdSlot variant="strip" />
      </div>

      {/* 10. FAQ SECTION */}
      <section className="bg-slate-50 py-12 border-t border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
              {t('الأسئلة الشائعة', 'Frequently Asked Questions')}
            </h2>
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-xl w-fit">
              {[
                { id: 'all', ar: 'الكل', en: 'All' },
                { id: 'shipping', ar: 'الشحن', en: 'Shipping' },
                { id: 'warranty', ar: 'الضمان', en: 'Warranty' },
                { id: 'installments', ar: 'التقسيط', en: 'Installments' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFaqTab(tab.id as typeof faqTab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    faqTab === tab.id ? 'bg-blue-700 text-white' : 'text-slate-600'
                  }`}
                >
                  {locale === 'ar' ? tab.ar : tab.en}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {visibleFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-start font-bold text-sm sm:text-base text-slate-900 hover:bg-slate-50 transition-colors"
                  >
                    <span>{locale === 'ar' ? item.questionAr : item.questionEn}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-700' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {locale === 'ar' ? item.answerAr : item.answerEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/service/help"
              className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:underline"
            >
              {t('الانتقال إلى مركز المساعدة الكامل', 'Visit Full Help Center')}
            </Link>
          </div>
        </div>
      </section>

      {/* PARTNER SPONSORED OFFERS BANNER */}
      <section className="max-w-7xl mx-auto px-4 pt-10">
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-700 to-slate-900 text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-sm">
          <div className="space-y-1.5">
            <span className="inline-block rounded-md bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-100">
              {t('إعلان ممول · عروض الشركاء', 'Sponsored · Partner Offers')}
            </span>
            <h2 className="text-lg sm:text-2xl font-bold">
              {t('اكتشف أقوى العروض والخصومات الحصرية اليوم', 'Discover Exclusive Partner Deals & Offers Today')}
            </h2>
            <p className="text-sm text-blue-100 max-w-2xl">
              {t(
                'تصفح باقة العروض المباشرة المختارة لزوار شركة اليسر للهواتف الذكية عبر شركائنا المعتمدين.',
                'Explore curated partner promotions and limited-time offers for Al-Yusr Smartphones visitors.'
              )}
            </p>
          </div>
          <a
            href={PARTNER_OFFERS_AD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-950 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t('تصفح العروض الآن', 'Browse Offers Now')}</span>
            <ExternalLink className="w-4 h-4 text-blue-700" />
          </a>
        </div>
      </section>

      {/* AD SLOT 5 */}
      <div className="max-w-7xl mx-auto px-4 pt-8">
        <AdSlot variant="triple" />
      </div>

      {/* 11. NEWSLETTER */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="rounded-2xl bg-slate-950 text-white p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-xl sm:text-2xl font-bold">
              {t('اشترك في النشرة البريدية للعروض الحصرية', 'Subscribe for Exclusive Tech Drops & Offers')}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {t(
                'كن أول من يعلم بوصول الأجهزة الجديدة وتخفيضات نهاية الأسبوع.',
                'Get notified first on flagship launches and weekly member deals.'
              )}
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={newsEmail}
              onChange={(e) => setNewsEmail(e.target.value)}
              placeholder={t('أدخل بريدك الإلكتروني', 'Enter your email address')}
              className="w-full sm:w-72 rounded-xl bg-slate-900 border border-slate-700 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {submittingNews ? t('جاري الاشتراك...', 'Subscribing...') : t('اشترك الآن', 'Subscribe')}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
