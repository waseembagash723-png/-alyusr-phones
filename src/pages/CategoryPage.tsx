import React, { useEffect, useMemo, useState } from 'react';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export const CategoryPage: React.FC<{ mode?: 'category' | 'brand' | 'brands' | 'search' }> = ({
  mode = 'category',
}) => {
  const { categoryId, brandId } = useParams();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
  const initialBrandParam = searchParams.get('brand') || '';

  const { locale, t, products, categories, brands } = useStore();

  const [selectedBrand, setSelectedBrand] = useState(initialBrandParam || brandId || 'all');
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [selectedColor, setSelectedColor] = useState('all');
  const [selectedStorage, setSelectedStorage] = useState('all');
  const [selectedRam, setSelectedRam] = useState('all');
  const [selectedScreen, setSelectedScreen] = useState('all');
  const [selectedProcessor, setSelectedProcessor] = useState('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'bestseller' | 'price_asc' | 'price_desc' | 'rating'>('bestseller');
  const [pageSize, setPageSize] = useState(8);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedBrand(initialBrandParam || brandId || 'all');
    setSelectedColor('all');
    setSelectedStorage('all');
    setSelectedRam('all');
    setSelectedScreen('all');
    setSelectedProcessor('all');
  }, [categoryId, brandId, initialBrandParam]);

  const currentCategory = categories.find((c) => c.id === categoryId);
  const currentBrand = brands.find((b) => b.id === brandId);

  const baseProducts = useMemo(() => {
    let list = [...products];
    if (mode === 'category' && categoryId) {
      if (categoryId === 'deals') {
        list = list.filter((p) => (p.discountPercent || 0) > 0);
      } else if (categoryId === 'apple-store') {
        list = list.filter((p) => p.brandId === 'apple' || p.isApple);
      } else if (categoryId !== 'all') {
        list = list.filter((p) => p.categoryId === categoryId);
      }
    } else if (mode === 'brand' && brandId) {
      list = list.filter((p) => p.brandId === brandId);
    } else if (mode === 'search' && searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((p) => {
        const bName = brands.find((b) => b.id === p.brandId)?.name.toLowerCase() || '';
        return (
          p.titleAr.toLowerCase().includes(q) ||
          p.titleEn.toLowerCase().includes(q) ||
          p.descriptionAr.toLowerCase().includes(q) ||
          p.descriptionEn.toLowerCase().includes(q) ||
          bName.includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      });
    }
    return list;
  }, [brandId, brands, categoryId, mode, products, searchQuery]);

  const filterOptions = useMemo(() => {
    const colors = new Set<string>();
    const storages = new Set<string>();
    const rams = new Set<string>();
    const screens = new Set<string>();
    const processors = new Set<string>();

    baseProducts.forEach((p) => {
      p.colors?.forEach((c) => colors.add(c));
      p.storages?.forEach((s) => storages.add(s));
      p.rams?.forEach((r) => rams.add(r));
      if (p.screenSize) screens.add(p.screenSize);
      if (p.processor) processors.add(p.processor);
    });

    return {
      colors: Array.from(colors),
      storages: Array.from(storages),
      rams: Array.from(rams),
      screens: Array.from(screens),
      processors: Array.from(processors),
    };
  }, [baseProducts]);

  const filteredProducts = useMemo(() => {
    let list = baseProducts.filter((p) => {
      if (selectedBrand !== 'all' && mode !== 'brand' && p.brandId !== selectedBrand) return false;
      if (Number(p.price ?? 0) > maxPrice) return false;
      if (selectedColor !== 'all' && !p.colors?.includes(selectedColor)) return false;
      if (selectedStorage !== 'all' && !p.storages?.includes(selectedStorage)) return false;
      if (selectedRam !== 'all' && !p.rams?.includes(selectedRam)) return false;
      if (selectedScreen !== 'all' && p.screenSize !== selectedScreen) return false;
      if (selectedProcessor !== 'all' && p.processor !== selectedProcessor) return false;
      if (Number(p.rating ?? 5) < minRating) return false;
      if (inStockOnly && (p.stock ?? 0) <= 0) return false;
      return true;
    });

    if (sortBy === 'price_asc') list.sort((a, b) => Number(a.price ?? 0) - Number(b.price ?? 0));
    else if (sortBy === 'price_desc') list.sort((a, b) => Number(b.price ?? 0) - Number(a.price ?? 0));
    else if (sortBy === 'rating') list.sort((a, b) => Number(b.rating ?? 5) - Number(a.rating ?? 5));
    else if (sortBy === 'bestseller') list.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));

    return list;
  }, [
    baseProducts,
    inStockOnly,
    maxPrice,
    minRating,
    mode,
    selectedBrand,
    selectedColor,
    selectedProcessor,
    selectedRam,
    selectedScreen,
    selectedStorage,
    sortBy,
  ]);

  if (mode === 'brands') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
          {t('جميع العلامات التجارية', 'All Electronics Brands')}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t('اختر العلامة التجارية لتصفح كافة الأجهزة المتوفرة', 'Select a brand to view all available products')}
        </p>
        <AdSlot variant="double" className="mt-6" />
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {brands.map((brand) => {
            const count = products.filter((p) => p.brandId === brand.id).length;
            return (
              <Link
                key={brand.id}
                to={`/brand/${brand.id}`}
                className="rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-700 hover:shadow-sm transition-all"
              >
                <p className="text-lg font-bold text-slate-950">{brand.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {locale === 'ar' ? brand.taglineAr : brand.taglineEn}
                </p>
                <p className="mt-3 text-xs font-bold text-blue-700 font-mono-num">
                  {count} {t('منتجات', 'products')}
                </p>
              </Link>
            );
          })}
        </div>
        <AdSlot variant="double" className="mt-8" />
      </div>
    );
  }

  const pageTitle =
    mode === 'search'
      ? `${t('نتائج البحث عن:', 'Search Results for:')} "${searchQuery}"`
      : mode === 'brand' && currentBrand
      ? currentBrand.name
      : categoryId === 'deals'
      ? t('العروض والتخفيضات الخاصة', 'Special Deals & Offers')
      : currentCategory
      ? locale === 'ar'
        ? currentCategory.nameAr
        : currentCategory.nameEn
      : t('جميع المنتجات', 'All Products');

  const pageDesc =
    mode === 'brand' && currentBrand
      ? locale === 'ar'
        ? currentBrand.taglineAr
        : currentBrand.taglineEn
      : currentCategory
      ? locale === 'ar'
        ? currentCategory.descriptionAr
        : currentCategory.descriptionEn
      : t('تصفح أحدث المنتجات الإلكترونية مع فلاتر البحث المتقدمة', 'Browse electronics with advanced filtering');

  const resetFilters = () => {
    setSelectedBrand('all');
    setMaxPrice(10000);
    setSelectedColor('all');
    setSelectedStorage('all');
    setSelectedRam('all');
    setSelectedScreen('all');
    setSelectedProcessor('all');
    setMinRating(0);
    setInStockOnly(false);
  };

  const FiltersPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-950 flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-700" />
          <span>{t('تصفية النتائج', 'Filter Products')}</span>
        </h2>
        <button type="button" onClick={resetFilters} className="text-xs font-semibold text-blue-700 hover:underline">
          {t('إعادة ضبط', 'Reset')}
        </button>
      </div>

      {/* Price */}
      <div className="border-t border-slate-100 pt-4">
        <label className="block text-xs font-bold text-slate-700 mb-2">
          {t('الحد الأقصى للسعر:', 'Max Price:')} <span className="font-mono-num">{maxPrice.toLocaleString()}</span>
        </label>
        <input
          type="range"
          min={200}
          max={10000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-blue-700"
        />
      </div>

      {/* Brand */}
      {mode !== 'brand' && (
        <div className="border-t border-slate-100 pt-4">
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {t('الشركة المصنعة', 'Brand')}
          </label>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
          >
            <option value="all">{t('كل الماركات', 'All Brands')}</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Storage */}
      {filterOptions.storages.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {t('السعة التخزينية', 'Storage')}
          </label>
          <select
            value={selectedStorage}
            onChange={(e) => setSelectedStorage(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
          >
            <option value="all">{t('الكل', 'All')}</option>
            {filterOptions.storages.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      {/* RAM */}
      {filterOptions.rams.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {t('الذاكرة العشوائية RAM', 'RAM')}
          </label>
          <select
            value={selectedRam}
            onChange={(e) => setSelectedRam(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
          >
            <option value="all">{t('الكل', 'All')}</option>
            {filterOptions.rams.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
      )}

      {/* Color */}
      {filterOptions.colors.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {t('اللون', 'Color')}
          </label>
          <select
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
          >
            <option value="all">{t('الكل', 'All')}</option>
            {filterOptions.colors.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      )}

      {/* Screen Size */}
      {filterOptions.screens.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {t('حجم الشاشة', 'Screen Size')}
          </label>
          <select
            value={selectedScreen}
            onChange={(e) => setSelectedScreen(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
          >
            <option value="all">{t('الكل', 'All')}</option>
            {filterOptions.screens.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      {/* Processor */}
      {filterOptions.processors.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {t('نوع المعالج', 'Processor')}
          </label>
          <select
            value={selectedProcessor}
            onChange={(e) => setSelectedProcessor(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
          >
            <option value="all">{t('الكل', 'All')}</option>
            {filterOptions.processors.map((pr) => (
              <option key={pr} value={pr}>{pr}</option>
            ))}
          </select>
        </div>
      )}

      {/* Rating & Availability */}
      <div className="border-t border-slate-100 pt-4 space-y-3">
        <label className="block text-xs font-bold text-slate-700">
          {t('التقييم الأدنى', 'Minimum Rating')}
        </label>
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
        >
          <option value={0}>{t('الكل', 'Any Rating')}</option>
          <option value={4.5}>4.5+ ★</option>
          <option value={4}>4.0+ ★</option>
        </select>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="rounded border-slate-300 accent-blue-700"
          />
          <span>{t('المتوفر بالمخزون فقط', 'In Stock Only')}</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-slate-950 text-white p-6 sm:p-8 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">{pageTitle}</h1>
          {pageDesc && <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">{pageDesc}</p>}
        </div>
        <div className="text-sm font-bold text-blue-300 font-mono-num shrink-0">
          {filteredProducts.length} {t('منتج متاح', 'Products')}
        </div>
      </div>

      <AdSlot variant="double" className="mb-8" />

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 space-y-6 sticky top-32">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            {FiltersPanel}
          </div>
          <AdSlot variant="single" />
        </aside>

        <div className="lg:col-span-9 space-y-5">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-800"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{t('الفلاتر', 'Filters')}</span>
            </button>

            <div className="flex items-center gap-2 ms-auto">
              <span className="text-xs font-semibold text-slate-500">{t('الترتيب:', 'Sort by:')}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold bg-white"
              >
                <option value="bestseller">{t('الأكثر مبيعاً', 'Best Sellers')}</option>
                <option value="newest">{t('الأحدث', 'Newest')}</option>
                <option value="price_asc">{t('الأقل سعراً', 'Price: Low to High')}</option>
                <option value="price_desc">{t('الأعلى سعراً', 'Price: High to Low')}</option>
                <option value="rating">{t('الأعلى تقييماً', 'Top Rated')}</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-base font-bold text-slate-800">
                {t('لا توجد منتجات مطابقة للفلاتر المحددة', 'No products match the selected filters')}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-bold text-white"
              >
                {t('إعادة ضبط الفلاتر', 'Reset Filters')}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProducts.slice(0, pageSize).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {filteredProducts.length > pageSize && (
                <div className="pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setPageSize((prev) => prev + 8)}
                    className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-900 hover:border-blue-700 hover:text-blue-700 transition-colors"
                  >
                    {t('تحميل المزيد من المنتجات', 'Load More Products')}
                  </button>
                </div>
              )}
            </>
          )}

          <AdSlot variant="double" className="mt-6" />
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 z-10">
            <div className="flex justify-end mb-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FiltersPanel}
          </div>
        </div>
      )}
    </div>
  );
};
