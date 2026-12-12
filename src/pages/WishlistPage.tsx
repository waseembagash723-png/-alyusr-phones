import React from 'react';
import { Heart, Share2, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';

export const WishlistPage: React.FC = () => {
  const { locale, t, products, wishlistIds, toggleWishlist, addToCart, formatPrice, notify } = useStore();
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify(t('تم نسخ رابط قائمة المفضلة', 'Wishlist link copied'));
    } catch {
      notify(t('انسخ الرابط من شريط المتصفح', 'Copy URL from browser bar'), 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
            {t('قائمة المفضلة', 'Saved Wishlist')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 font-mono-num">
            {savedProducts.length} {t('منتجات محفوظة', 'saved items')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-blue-700"
        >
          <Share2 className="w-4 h-4" />
          <span>{t('مشاركة القائمة', 'Share Wishlist')}</span>
        </button>
      </div>

      {savedProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center">
          <Heart className="w-12 h-12 mx-auto text-slate-300" />
          <p className="mt-3 text-base font-bold text-slate-900">
            {t('قائمة المفضلة فارغة', 'Your wishlist is empty')}
          </p>
          <Link
            to="/category/smartphones"
            className="mt-5 inline-flex rounded-xl bg-blue-700 px-6 py-3 text-xs font-bold text-white"
          >
            {t('استكشف المنتجات', 'Explore Products')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {savedProducts.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between">
              <div>
                <Link to={`/product/${p.id}`} className="block aspect-[4/3] bg-slate-50">
                  <ProductVisual
                    src={p.imageKey}
                    alt={locale === 'ar' ? p.titleAr : p.titleEn}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="p-4">
                  <Link to={`/product/${p.id}`} className="text-sm font-bold text-slate-900 line-clamp-2 hover:text-blue-700">
                    {locale === 'ar' ? p.titleAr : p.titleEn}
                  </Link>
                  <p className="mt-2 text-base font-bold text-blue-700 font-mono-num">
                    {formatPrice(p.price)}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await addToCart(p);
                    await toggleWishlist(p.id);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{t('نقل للسلة', 'Move to Cart')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(p.id)}
                  aria-label={t('حذف', 'Remove')}
                  className="p-2.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
