import React from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface Props {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<Props> = ({ product, compact = false }) => {
  const { locale, t, formatPrice, addToCart, isInWishlist, toggleWishlist, brands, categories } =
    useStore();

  const brand = brands.find((b) => b.id === product.brandId);
  const category = categories.find((c) => c.id === product.categoryId);
  const liked = isInWishlist(product.id);
  const title = locale === 'ar' ? product.titleAr : product.titleEn;

  const badgeLabel =
    product.badge === 'new'
      ? t('وصل حديثاً', 'New')
      : product.badge === 'bestseller'
      ? t('الأكثر مبيعاً', 'Best Seller')
      : product.badge === 'special'
      ? t('عرض خاص', 'Special')
      : null;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="relative aspect-[4/3] bg-slate-50 overflow-hidden">
          <Link to={`/product/${product.id}`} className="block w-full h-full">
            <ProductVisual
              src={product.imageKey}
              alt={title}
              categoryId={product.categoryId}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {badgeLabel && (
            <span className="absolute top-2.5 start-2.5 rounded-md bg-slate-900/85 px-2 py-0.5 text-[11px] font-semibold text-white">
              {badgeLabel}
            </span>
          )}

          {product.discountPercent && product.discountPercent > 0 ? (
            <span className="absolute bottom-2.5 start-2.5 rounded-md bg-blue-700 px-2 py-0.5 text-[11px] font-bold text-white font-mono-num">
              -{product.discountPercent}%
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={t('إضافة للمفضلة', 'Toggle wishlist')}
            className={`absolute top-2.5 end-2.5 w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
              liked
                ? 'bg-red-50 border-red-200 text-red-600'
                : 'bg-white/90 border-slate-200 text-slate-600 hover:text-red-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-red-600' : ''}`} />
          </button>
        </div>

        <div className={compact ? 'p-3' : 'p-4'}>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
            <span className="font-semibold text-slate-700">{brand?.name || product.brandId}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {category ? (locale === 'ar' ? category.nameAr : category.nameEn) : product.categoryId}
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="mt-1.5 block text-sm font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem] hover:text-blue-700 transition-colors"
          >
            {title}
          </Link>

          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 font-mono-num">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {Number(product.rating ?? 5).toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              ({product.reviewCount ?? 0} {t('مراجعة', 'reviews')})
            </span>
            <span aria-hidden="true">·</span>
            <span className={product.stock > 0 ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
              {product.stock > 0 ? t('متوفر', 'In Stock') : t('نفد', 'Out')}
            </span>
          </div>
        </div>
      </div>

      <div className={`${compact ? 'px-3 pb-3' : 'px-4 pb-4'} pt-1`}>
        <div className="flex items-baseline gap-2 flex-wrap mb-3">
          <span className="text-base font-bold text-slate-950 font-mono-num">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="text-xs text-slate-400 line-through font-mono-num">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-500 transition-all"
        >
          <ShoppingCart className="w-4 h-4 shrink-0" />
          <span>{product.stock > 0 ? t('أضف للسلة', 'Add to Cart') : t('غير متوفر', 'Out of Stock')}</span>
        </button>
      </div>
    </article>
  );
};
