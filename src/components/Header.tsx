import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Globe,
  Heart,
  History,
  LayoutGrid,
  MapPin,
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { PARTNER_OFFERS_AD_URL } from './AdSlot';
import { ProductVisual } from './ProductVisual';
import { PWAInstallButton } from './PWAInstallButton';

interface MegaCategoryItem {
  labelAr: string;
  labelEn: string;
  to: string;
  subLinks: { labelAr: string; labelEn: string; to: string }[];
}

const NAV_MENU: MegaCategoryItem[] = [
  { labelAr: 'الرئيسية', labelEn: 'Home', to: '/', subLinks: [] },
  {
    labelAr: 'الموبايلات',
    labelEn: 'Smartphones',
    to: '/category/smartphones',
    subLinks: [
      { labelAr: 'متجر Apple آيفون', labelEn: 'Apple iPhone', to: '/brand/apple' },
      { labelAr: 'هواتف سامسونج', labelEn: 'Samsung Galaxy', to: '/brand/samsung' },
      { labelAr: 'هواتف الألعاب', labelEn: 'Gaming Phones', to: '/category/smartphones?segment=gaming' },
      { labelAr: 'هواتف التصوير', labelEn: 'Camera Flagships', to: '/category/smartphones?segment=camera' },
    ],
  },
  {
    labelAr: 'التابلت',
    labelEn: 'Tablets',
    to: '/category/tablets',
    subLinks: [
      { labelAr: 'آيباد برو وآير', labelEn: 'iPad Pro & Air', to: '/category/tablets?brand=apple' },
      { labelAr: 'جالكسي تاب', labelEn: 'Galaxy Tab', to: '/category/tablets?brand=samsung' },
    ],
  },
  {
    labelAr: 'اللابتوبات والطابعات',
    labelEn: 'Laptops & Printers',
    to: '/category/laptops',
    subLinks: [
      { labelAr: 'ماك بوك برو وآير', labelEn: 'MacBook Pro & Air', to: '/category/laptops?brand=apple' },
      { labelAr: 'لابتوبات الألعاب', labelEn: 'Gaming Laptops', to: '/category/laptops?sub=gaming' },
      { labelAr: 'لابتوبات الأعمال والدراسة', labelEn: 'Daily & Business', to: '/category/laptops?sub=daily' },
      { labelAr: 'أجهزة الكمبيوتر المكتبية', labelEn: 'Desktop PCs', to: '/category/desktops' },
    ],
  },
  {
    labelAr: 'الشاشات وأجهزة العرض',
    labelEn: 'TVs & Displays',
    to: '/category/tvs',
    subLinks: [
      { labelAr: 'تلفزيونات 4K OLED', labelEn: '4K OLED Smart TVs', to: '/category/tvs' },
      { labelAr: 'شاشات LG', labelEn: 'LG Displays', to: '/brand/lg' },
    ],
  },
  {
    labelAr: 'ألعاب الفيديو',
    labelEn: 'Gaming',
    to: '/category/gaming',
    subLinks: [
      { labelAr: 'منصات الألعاب', labelEn: 'Consoles', to: '/category/gaming' },
      { labelAr: 'سماعات الألعاب', labelEn: 'Gaming Headsets', to: '/category/headphones' },
    ],
  },
  {
    labelAr: 'الإكسسوارات',
    labelEn: 'Accessories',
    to: '/category/earbuds',
    subLinks: [
      { labelAr: 'الساعات الذكية', labelEn: 'Smartwatches', to: '/category/smartwatches' },
      { labelAr: 'سماعات AirPods', labelEn: 'Wireless Earbuds', to: '/category/earbuds' },
      { labelAr: 'سماعات الرأس', labelEn: 'Headphones', to: '/category/headphones' },
      { labelAr: 'الشواحن والباور بانك', labelEn: 'Chargers & Power Banks', to: '/category/office-accessories' },
    ],
  },
  {
    labelAr: 'الأجهزة المنزلية',
    labelEn: 'Home Appliances',
    to: '/category/coffee',
    subLinks: [
      { labelAr: 'ماكينات القهوة', labelEn: 'Coffee Makers', to: '/category/coffee' },
      { labelAr: 'القلايات الهوائية والمطبخ', labelEn: 'Air Fryers & Kitchen', to: '/category/kitchen' },
      { labelAr: 'الأجهزة الصغيرة', labelEn: 'Small Appliances', to: '/category/small-appliances' },
    ],
  },
  { labelAr: 'الماركات', labelEn: 'Brands', to: '/brands', subLinks: [] },
  { labelAr: 'العروض', labelEn: 'Deals', to: '/category/deals', subLinks: [] },
];

export const Header: React.FC = () => {
  const {
    locale,
    toggleLocale,
    t,
    settings,
    products,
    brands,
    categories,
    formatPrice,
    user,
    isAdmin,
    signInWithGoogle,
    cartCount,
    setCartOpen,
    wishlistIds,
    searchHistory,
    addSearchTerm,
    clearSearchHistory,
  } = useStore();

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeMegaIndex, setActiveMegaIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const brandName = brands.find((b) => b.id === p.brandId)?.name || '';
        const cat = categories.find((c) => c.id === p.categoryId);
        return (
          p.titleAr.toLowerCase().includes(q) ||
          p.titleEn.toLowerCase().includes(q) ||
          brandName.toLowerCase().includes(q) ||
          (cat?.nameAr.toLowerCase().includes(q) ?? false) ||
          (cat?.nameEn.toLowerCase().includes(q) ?? false) ||
          p.sku.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [brands, categories, products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    addSearchTerm(q);
    setSearchFocused(false);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const storeName = locale === 'ar' ? settings.storeNameAr : settings.storeNameEn;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        {/* Tier 1: Top Announcement Bar */}
        <div className="bg-slate-950 text-white text-xs">
          <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-4">
            <p className="truncate font-medium">
              {locale === 'ar' ? settings.announcementAr : settings.announcementEn}
            </p>
            <div className="flex items-center gap-3 md:gap-4 shrink-0">
              <a
                href={PARTNER_OFFERS_AD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap"
              >
                <span>{t('عروض الشركاء', 'Partner Offers')}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <Link to="/track-order" className="hidden md:inline-flex items-center gap-1 hover:text-blue-300 transition-colors whitespace-nowrap">
                <PackageSearch className="w-3.5 h-3.5" />
                <span>{t('تتبع الطلب', 'Track Order')}</span>
              </Link>
              <Link to="/branches" className="hidden md:inline-flex items-center gap-1 hover:text-blue-300 transition-colors whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5" />
                <span>{t('الفروع', 'Branches')}</span>
              </Link>
              <button
                type="button"
                onClick={toggleLocale}
                className="hidden md:inline-flex items-center gap-1 font-semibold hover:text-blue-300 transition-colors whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{locale === 'ar' ? 'English' : 'العربية'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tier 2: Main Header */}
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 md:gap-6">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t('القائمة', 'Menu')}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="text-[13px] sm:text-base lg:text-lg font-bold tracking-tight text-slate-950 leading-tight sm:whitespace-nowrap min-w-0 flex items-center gap-2"
            >
              <span className="inline-flex w-8 h-8 rounded-lg bg-blue-700 text-white items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <span className="line-clamp-2 sm:line-clamp-1">{storeName}</span>
            </Link>
          </div>

          {/* Live Smart Search */}
          <div className="relative flex-1 max-w-2xl hidden sm:block">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(
                  'ابحث عن آيفون، لابتوب، سماعات، أو الماركة...',
                  'Search iPhone, laptops, headphones, or brand...'
                )}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 ps-4 pe-12 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-700 focus:outline-none transition-colors"
              />
              <button
                type="submit"
                aria-label={t('بحث', 'Search')}
                className="absolute end-1.5 rounded-lg bg-blue-700 p-2 text-white hover:bg-blue-800 transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {searchFocused && (
              <div className="absolute top-full mt-2 start-0 end-0 rounded-xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
                {searchQuery.trim() ? (
                  searchSuggestions.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                      {searchSuggestions.map((p) => {
                        const brand = brands.find((b) => b.id === p.brandId)?.name;
                        return (
                          <Link
                            key={p.id}
                            to={`/product/${p.id}`}
                            onClick={() => {
                              addSearchTerm(searchQuery);
                              setSearchFocused(false);
                            }}
                            className="flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors"
                          >
                            <ProductVisual
                              src={p.imageKey}
                              alt={p.titleEn}
                              className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {locale === 'ar' ? p.titleAr : p.titleEn}
                              </p>
                              <p className="text-xs text-slate-500">
                                {brand} · {p.sku}
                              </p>
                            </div>
                            <span className="text-sm font-bold text-blue-700 font-mono-num shrink-0">
                              {formatPrice(p.price)}
                            </span>
                          </Link>
                        );
                      })}
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          addSearchTerm(searchQuery);
                          setSearchFocused(false);
                          navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                        }}
                        className="w-full py-2.5 text-center text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                      >
                        {t('عرض جميع النتائج', 'View All Search Results')}
                      </button>
                    </div>
                  ) : (
                    <div className="p-5 text-center text-sm text-slate-500">
                      {t('لا توجد نتائج مطابقة لبحثك', 'No matching products found')}
                    </div>
                  )
                ) : (
                  <div className="p-4 space-y-3">
                    {searchHistory.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
                          <span className="inline-flex items-center gap-1">
                            <History className="w-3.5 h-3.5" />
                            {t('عمليات البحث السابقة', 'Recent Searches')}
                          </span>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              clearSearchHistory();
                            }}
                            className="text-blue-700 hover:underline"
                          >
                            {t('مسح', 'Clear')}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {searchHistory.map((term) => (
                            <button
                              key={term}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setSearchQuery(term);
                                navigate(`/search?q=${encodeURIComponent(term)}`);
                                setSearchFocused(false);
                              }}
                              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-2">
                        {t('الأكثر بحثاً', 'Trending Searches')}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {['iPhone 16', 'MacBook', 'OLED', 'AirPods', 'Espresso'].map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setSearchQuery(tag);
                              navigate(`/search?q=${encodeURIComponent(tag)}`);
                              setSearchFocused(false);
                            }}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-700 hover:text-blue-700"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:block">
              <PWAInstallButton locale={locale} variant="header" />
            </div>

            {isAdmin && (
              <Link
                to="/admin"
                className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>{t('لوحة الإدارة', 'Admin')}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={toggleLocale}
              className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-bold"
            >
              {locale === 'ar' ? 'EN' : 'AR'}
            </button>

            <Link
              to="/wishlist"
              aria-label={t('المفضلة', 'Wishlist')}
              className="relative p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:border-blue-700 hover:text-blue-700 transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center px-1 font-mono-num">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t('عربة التسوق', 'Cart')}
              className="relative inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3 py-2.5 text-white hover:bg-blue-800 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="text-xs font-bold font-mono-num">{cartCount}</span>
            </button>

            {user ? (
              <Link
                to="/account"
                className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <UserIcon className="w-4 h-4 text-blue-700" />
                <span className="max-w-[96px] truncate">
                  {user.displayName?.split(' ')[0] || t('حسابي', 'Account')}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 hover:border-blue-700 hover:text-blue-700 whitespace-nowrap transition-colors"
              >
                <UserIcon className="w-4 h-4" />
                <span>{t('تسجيل الدخول', 'Sign In')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="sm:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('ابحث عن منتج أو ماركة...', 'Search products or brands...')}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 ps-3 pe-10 py-2 text-sm text-slate-900 focus:bg-white focus:border-blue-700 focus:outline-none"
            />
            <button type="submit" aria-label={t('بحث', 'Search')} className="absolute end-2 text-blue-700">
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Tier 3: Main Navigation + Mega Menu */}
        <nav
          aria-label={t('التصنيفات الرئيسية', 'Main categories')}
          className="hidden lg:block border-t border-slate-100 bg-white relative"
          onMouseLeave={() => setActiveMegaIndex(null)}
        >
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {NAV_MENU.map((item, idx) => (
                <div
                  key={item.to}
                  onMouseEnter={() => setActiveMegaIndex(item.subLinks.length ? idx : null)}
                  className="relative"
                >
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1 px-3 py-2.5 text-[13px] font-semibold text-slate-700 hover:text-blue-700 border-b-2 border-transparent hover:border-blue-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{locale === 'ar' ? item.labelAr : item.labelEn}</span>
                    {item.subLinks.length > 0 && <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Mega Menu Dropdown */}
          {activeMegaIndex !== null && NAV_MENU[activeMegaIndex]?.subLinks.length > 0 && (
            <div className="absolute start-0 end-0 top-full bg-white border-b border-slate-200 shadow-lg z-40">
              <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-4 gap-6">
                <div className="col-span-3">
                  <h3 className="text-sm font-bold text-slate-900 mb-3">
                    {locale === 'ar'
                      ? NAV_MENU[activeMegaIndex].labelAr
                      : NAV_MENU[activeMegaIndex].labelEn}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {NAV_MENU[activeMegaIndex].subLinks.map((sub) => (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        onClick={() => setActiveMegaIndex(null)}
                        className="rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 hover:border-blue-700 hover:bg-blue-50/50 hover:text-blue-700 transition-colors"
                      >
                        {locale === 'ar' ? sub.labelAr : sub.labelEn}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900 text-white p-5 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-blue-300">
                      {t('ضمان الوكيل المعتمد', 'Authorized Warranty')}
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {t('تصفح كافة منتجات القسم مع خيارات التقسيط', 'Explore all devices with monthly plans')}
                    </p>
                  </div>
                  <Link
                    to={NAV_MENU[activeMegaIndex].to}
                    onClick={() => setActiveMegaIndex(null)}
                    className="mt-4 inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
                  >
                    {t('عرض الكل', 'View All')}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <span className="text-lg font-bold text-slate-950">{storeName}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={t('إغلاق', 'Close')}
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 space-y-1">
                {NAV_MENU.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {locale === 'ar' ? item.labelAr : item.labelEn}
                  </Link>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 space-y-2">
                <Link
                  to="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  {t('تتبع الطلبات', 'Track Order')}
                </Link>
                <Link
                  to="/branches"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  {t('الفروع', 'Store Locator')}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    {t('لوحة التحكم الإدارية', 'Admin Dashboard')}
                  </Link>
                )}
              </div>
            </div>
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <PWAInstallButton locale={locale} variant="footer" />
              <button
                type="button"
                onClick={toggleLocale}
                className="w-full rounded-lg border border-slate-200 py-2.5 text-sm font-semibold text-slate-800"
              >
                {locale === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation (compact <= 56px) */}
      <nav
        aria-label={t('التنقل السريع للهاتف', 'Mobile quick navigation')}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white border-t border-slate-200 grid grid-cols-5 items-center text-[11px] font-semibold text-slate-600"
      >
        <Link to="/" className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-700">
          <Smartphone className="w-4 h-4 text-blue-700" />
          <span>{t('الرئيسية', 'Home')}</span>
        </Link>
        <Link
          to="/category/smartphones"
          className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-700"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>{t('الأقسام', 'Shop')}</span>
        </Link>
        <Link
          to="/wishlist"
          className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-700 relative"
        >
          <Heart className="w-4 h-4" />
          <span>{t('المفضلة', 'Saved')}</span>
        </Link>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-700 relative"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>
            {t('السلة', 'Cart')} ({cartCount})
          </span>
        </button>
        <Link
          to="/account"
          className="flex flex-col items-center justify-center gap-0.5 hover:text-blue-700"
        >
          <UserIcon className="w-4 h-4" />
          <span>{t('حسابي', 'Account')}</span>
        </Link>
      </nav>
    </>
  );
};
