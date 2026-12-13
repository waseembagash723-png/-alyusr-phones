import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  MapPin,
  Minus,
  Play,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { fetchProductReviews, submitProductReview } from '../services/storeService';
import type { Review } from '../types/store';

export const ProductDetailsPage: React.FC = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const {
    locale,
    t,
    products,
    brands,
    categories,
    installments,
    settings,
    formatPrice,
    addToCart,
    isInWishlist,
    toggleWishlist,
    trackProductView,
    recentlyViewedIds,
    user,
    signInWithGoogle,
    notify,
  } = useStore();

  const product = products.find((p) => p.id === productId);

  const [activeImage, setActiveImage] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [videoMode, setVideoMode] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('');
  const [selectedRam, setSelectedRam] = useState('');
  const [qty, setQty] = useState(1);
  const [deliveryMode, setDeliveryMode] = useState<'home' | 'branch'>('home');
  const [selectedPlanId, setSelectedPlanId] = useState(installments[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews' | 'qa' | 'warranty' | 'shipping'>('desc');

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!product) return;
    trackProductView(product.id);
    setActiveImage(product.imageKey);
    setSelectedColor(product.colors?.[0] || '');
    setSelectedStorage(product.storages?.[0] || '');
    setSelectedRam(product.rams?.[0] || '');
    setQty(1);
    setVideoMode(false);
    fetchProductReviews(product.id)
      .then(setReviews)
      .catch(() => setReviews([]));
  }, [product, trackProductView]);

  const gallery = useMemo(() => {
    if (!product) return [];
    return Array.from(new Set([product.imageKey, ...(product.gallery || [])]));
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.brandId === product.brandId))
      .slice(0, 4);
  }, [product, products]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .filter((id) => id !== productId)
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [productId, products, recentlyViewedIds]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">{t('المنتج غير موجود', 'Product Not Found')}</h1>
        <Link to="/" className="mt-4 inline-flex rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-bold text-white">
          {t('العودة للرئيسية', 'Back to Home')}
        </Link>
      </div>
    );
  }

  const brand = brands.find((b) => b.id === product.brandId);
  const category = categories.find((c) => c.id === product.categoryId);
  const title = locale === 'ar' ? product.titleAr : product.titleEn;
  const liked = isInWishlist(product.id);

  const selectedPlan = installments.find((pl) => pl.id === selectedPlanId) || installments[0];
  const monthlyPayment = selectedPlan
    ? (product.price * (1 + selectedPlan.interestPercent / 100)) / selectedPlan.months
    : 0;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await submitProductReview(
        user.uid,
        user.displayName || user.email?.split('@')[0] || 'Customer',
        product.id,
        reviewRating,
        reviewComment
      );
      notify(t('تمت إضافة مراجعتك بنجاح', 'Review submitted successfully'));
      setReviewComment('');
      const updated = await fetchProductReviews(product.id);
      setReviews(updated);
    } catch {
      notify(
        t('يرجى التأكد من مزامنة الكتالوج في لوحة الإدارة لإرسال المراجعة', 'Please sync catalog in Admin before reviewing'),
        'error'
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
        <Link to="/" className="hover:text-blue-700">{t('الرئيسية', 'Home')}</Link>
        <span>/</span>
        <Link to={`/category/${product.categoryId}`} className="hover:text-blue-700">
          {category ? (locale === 'ar' ? category.nameAr : category.nameEn) : product.categoryId}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-semibold truncate">{title}</span>
      </nav>

      {/* Top Split: Gallery + Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-32">
          <div className="relative aspect-[4/3] rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
            {videoMode ? (
              <div className="w-full h-full bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
                <Play className="w-12 h-12 text-blue-400 mb-3" />
                <p className="text-base font-bold">{title}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {t('معاينة تفاعلية لمواصفات الجهاز وتصميمه', 'Interactive hardware showcase preview')}
                </p>
                <button
                  type="button"
                  onClick={() => setVideoMode(false)}
                  className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold"
                >
                  {t('العودة للصور', 'Back to Photos')}
                </button>
              </div>
            ) : (
              <>
                <ProductVisual
                  src={activeImage || product.imageKey}
                  alt={title}
                  categoryId={product.categoryId}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label={t('تكبير الصورة', 'Zoom image')}
                  className="absolute bottom-3 end-3 w-10 h-10 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center text-slate-700 hover:text-blue-700 shadow-sm"
                >
                  <ZoomIn className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
            {gallery.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setVideoMode(false);
                  setActiveImage(img);
                }}
                className={`w-20 h-16 rounded-xl border overflow-hidden shrink-0 ${
                  !videoMode && activeImage === img
                    ? 'border-blue-700 ring-2 ring-blue-700/20'
                    : 'border-slate-200'
                }`}
              >
                <ProductVisual src={img} alt={title} className="w-full h-full object-cover" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setVideoMode(true)}
              className={`w-20 h-16 rounded-xl border flex flex-col items-center justify-center text-[11px] font-bold shrink-0 ${
                videoMode ? 'border-blue-700 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'
              }`}
            >
              <Play className="w-4 h-4 mb-0.5" />
              <span>{t('فيديو', 'Video')}</span>
            </button>
          </div>
        </div>

        {/* Product Info & Buy Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Link to={`/brand/${product.brandId}`} className="font-bold text-blue-700 hover:underline">
                {brand?.name || product.brandId}
              </Link>
              <span>·</span>
              <span className="font-mono-num">SKU: {product.sku}</span>
              <span>·</span>
              <span className={product.stock > 0 ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                {product.stock > 0
                  ? t(`متوفر (${product.stock})`, `In Stock (${product.stock})`)
                  : t('غير متوفر', 'Out of Stock')}
              </span>
            </div>

            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-950 leading-tight">
              {title}
            </h1>

            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 font-bold text-slate-900 font-mono-num">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {Number(product.rating ?? 5).toFixed(1)}
              </span>
              <span className="text-slate-500">
                ({(product.reviewCount ?? 0) + reviews.length} {t('تقييم', 'reviews')})
              </span>
            </div>
          </div>

          {/* Price Block */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 flex items-baseline justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-slate-950 font-mono-num">
                  {formatPrice(product.price)}
                </span>
                {product.oldPrice && product.oldPrice > product.price && (
                  <span className="text-base text-slate-400 line-through font-mono-num">
                    {formatPrice(product.oldPrice)}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-600 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-700" />
                <span>
                  {locale === 'ar'
                    ? product.warrantyAr || 'ضمان رسمي معتمد'
                    : product.warrantyEn || 'Official Authorized Warranty'}
                </span>
              </p>
            </div>
            {product.discountPercent && product.discountPercent > 0 ? (
              <span className="rounded-lg bg-blue-700 px-3 py-1 text-xs font-bold text-white font-mono-num">
                {t('وفر', 'Save')} {product.discountPercent}%
              </span>
            ) : null}
          </div>

          {/* Variants */}
          <div className="space-y-4">
            {product.colors && product.colors.length > 0 && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">
                  {t('اللون:', 'Color:')} <span className="text-slate-950">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        selectedColor === c
                          ? 'border-blue-700 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.storages && product.storages.length > 0 && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">{t('السعة التخزينية:', 'Storage:')}</p>
                <div className="flex flex-wrap gap-2">
                  {product.storages.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedStorage(s)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-bold font-mono-num transition-colors ${
                        selectedStorage === s
                          ? 'border-blue-700 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.rams && product.rams.length > 0 && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">{t('الذاكرة RAM:', 'Memory:')}</p>
                <div className="flex flex-wrap gap-2">
                  {product.rams.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRam(r)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-bold font-mono-num transition-colors ${
                        selectedRam === r
                          ? 'border-blue-700 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Buy Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center rounded-xl border border-slate-300 bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-700 hover:bg-slate-50"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold font-mono-num">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="p-3 text-slate-700 hover:bg-slate-50"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() =>
                addToCart(product, {
                  color: selectedColor,
                  storage: selectedStorage,
                  ram: selectedRam,
                  quantity: qty,
                })
              }
              className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{t('أضف إلى السلة', 'Add to Cart')}</span>
            </button>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={async () => {
                await addToCart(product, {
                  color: selectedColor,
                  storage: selectedStorage,
                  ram: selectedRam,
                  quantity: qty,
                });
                navigate('/checkout');
              }}
              className="rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
            >
              {t('اشتر الآن', 'Buy Now')}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={t('أضف للمفضلة', 'Wishlist')}
              className={`p-3.5 rounded-xl border transition-colors ${
                liked
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : 'border-slate-300 text-slate-700 hover:border-red-300'
              }`}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-red-600' : ''}`} />
            </button>
          </div>

          {/* Delivery Options */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <p className="text-xs font-bold text-slate-900">{t('خيارات الاستلام والتوصيل', 'Delivery Options')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMode('home')}
                className={`rounded-xl border p-3 text-start transition-colors ${
                  deliveryMode === 'home' ? 'border-blue-700 bg-blue-50/60' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Truck className="w-4 h-4 text-blue-700" />
                  <span>{t('التوصيل للمنزل', 'Home Delivery')}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {product.price >= settings.freeShippingThreshold
                    ? t('شحن مجاني · خلال 24-48 ساعة', 'Free Shipping · 24-48 hours')
                    : `${t('رسوم الشحن:', 'Shipping:')} ${formatPrice(settings.shippingFee)} · 24-48h`}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMode('branch')}
                className={`rounded-xl border p-3 text-start transition-colors ${
                  deliveryMode === 'branch' ? 'border-blue-700 bg-blue-50/60' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <MapPin className="w-4 h-4 text-blue-700" />
                  <span>{t('الاستلام من الفرع', 'Branch Pickup')}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {t('مجاني · جاهز خلال ساعتين', 'Free · Ready within 2 hours')}
                </p>
              </button>
            </div>
          </div>

          {/* Admin-Configured Installment Calculator */}
          {installments.length > 0 && (
            <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  {t('حاسبة الأقساط الشهرية (خطط الإدارة المعتمدة)', 'Installment Calculator (Store Plans)')}
                </h3>
                <Link to="/service/installments" className="text-xs font-semibold text-blue-700 hover:underline">
                  {t('تفاصيل الخطط', 'Plan Details')}
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {installments.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                      selectedPlan?.id === plan.id
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {plan.months} {t('أشهر', 'months')}
                  </button>
                ))}
              </div>
              {selectedPlan && (
                <div className="rounded-lg bg-slate-50 p-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">
                      {locale === 'ar' ? selectedPlan.providerNameAr : selectedPlan.providerNameEn}
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      {t('الحد الأدنى للطلب:', 'Min order:')} {formatPrice(selectedPlan.minOrderAmount)} ·{' '}
                      {t('الرسوم الإدارية:', 'Rate:')} {selectedPlan.interestPercent}%
                    </p>
                  </div>
                  <div className="text-end">
                    <span className="text-lg font-bold text-blue-700 font-mono-num">
                      {formatPrice(Math.round(monthlyPayment))}
                    </span>
                    <span className="block text-[11px] text-slate-500">{t('شهرياً', '/ month')}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <AdSlot variant="double" />

      {/* Product Details Tabs */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-200 bg-slate-50 p-2">
          {[
            { id: 'desc', ar: 'الوصف', en: 'Description' },
            { id: 'specs', ar: 'المواصفات', en: 'Specifications' },
            { id: 'reviews', ar: `المراجعات (${reviews.length})`, en: `Reviews (${reviews.length})` },
            { id: 'qa', ar: 'الأسئلة', en: 'Q&A' },
            { id: 'warranty', ar: 'الضمان', en: 'Warranty' },
            { id: 'shipping', ar: 'الشحن والاسترجاع', en: 'Shipping & Returns' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                activeTab === tab.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {locale === 'ar' ? tab.ar : tab.en}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'desc' && (
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-3xl">
              {locale === 'ar' ? product.descriptionAr : product.descriptionEn}
            </p>
          )}

          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl">
              {(locale === 'ar' ? product.specsAr : product.specsEn)?.map((spec, idx) => (
                <div key={idx} className="flex items-center gap-2.5 rounded-lg bg-slate-50 p-3 text-sm text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>{spec}</span>
                </div>
              ))}
              {product.processor && (
                <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-800">
                  <span className="font-bold">{t('المعالج:', 'Processor:')}</span> {product.processor}
                </div>
              )}
              {product.screenSize && (
                <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-800">
                  <span className="font-bold">{t('الشاشة:', 'Display:')}</span> {product.screenSize}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    {t('لا توجد مراجعات بعد. كن أول من يقيّم هذا المنتج.', 'No reviews yet. Be the first to review!')}
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{rev.userName}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500 font-mono-num">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          {rev.rating}/5
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleReviewSubmit} className="lg:col-span-5 rounded-xl bg-slate-50 p-5 space-y-4 h-fit">
                <h4 className="text-sm font-bold text-slate-900">{t('أضف تقييمك', 'Write a Review')}</h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('التقييم', 'Rating')}
                  </label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value={5}>5 ★</option>
                    <option value={4}>4 ★</option>
                    <option value={3}>3 ★</option>
                    <option value={2}>2 ★</option>
                    <option value={1}>1 ★</option>
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder={t('شارك تجربتك مع الجهاز...', 'Share your experience...')}
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm bg-white"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full rounded-lg bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
                >
                  {user ? t('إرسال المراجعة', 'Submit Review') : t('سجل الدخول لإضافة مراجعة', 'Sign In to Review')}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="space-y-3 max-w-2xl text-sm text-slate-700">
              <p className="font-bold text-slate-900">{t('هل يأتي الجهاز بعلبة المصنع الأصلية؟', 'Does it come factory sealed?')}</p>
              <p>{t('نعم، جميع الأجهزة أصلية ومختومة من المصنع مع كافة الملحقات القياسية.', 'Yes, every unit ships factory sealed with standard accessories.')}</p>
            </div>
          )}

          {activeTab === 'warranty' && (
            <p className="text-sm text-slate-700">
              {locale === 'ar'
                ? product.warrantyAr || 'ضمان رسمي معتمد لمدة سنتين.'
                : product.warrantyEn || 'Official 2-year manufacturer warranty.'}
            </p>
          )}

          {activeTab === 'shipping' && (
            <p className="text-sm text-slate-700">
              {t(
                'شحن سريع خلال 24-48 ساعة للمدن الرئيسية، مع إمكانية الاسترجاع خلال 14 يوماً وفق سياسة الإرجاع.',
                '24-48 hour express delivery in major cities with 14-day return eligibility.'
              )}
            </p>
          )}
        </div>
      </section>

      <AdSlot variant="double" />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-slate-950 mb-5">{t('منتجات مشابهة', 'Related Products')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewedProducts.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-slate-950 mb-5">{t('شاهدتها مؤخراً', 'Recently Viewed')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recentlyViewedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <ProductVisual
            src={activeImage || product.imageKey}
            alt={title}
            categoryId={product.categoryId}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain bg-white p-2"
          />
        </div>
      )}
    </div>
  );
};
