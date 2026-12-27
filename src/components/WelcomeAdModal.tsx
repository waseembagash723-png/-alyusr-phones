import React, { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AD_PLACEMENT_ID, PARTNER_OFFERS_AD_URL } from './AdSlot';

export const WelcomeAdModal: React.FC = () => {
  const { t } = useStore();
  const [open, setOpen] = useState(true);
  const frameSrc = `${import.meta.env.BASE_URL}ad-frame.html`;

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('إعلان ترحيبي', 'Welcome Sponsored Ad')}
      data-ad-placement={AD_PLACEMENT_ID}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="relative w-full max-w-md md:max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-950 px-4 py-3 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold truncate">
              {t('إعلان ممول · عروض شركة اليسر', 'Sponsored Ad · Al-Yusr Deals')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t('إغلاق الإعلان والدخول للموقع', 'Close ad and enter site')}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Real Adsterra Units */}
        <div className="p-4 sm:p-6 bg-slate-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 justify-items-center">
            <div className="w-[300px] h-[250px] max-w-full rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center shadow-xs">
              <iframe
                title="Welcome Sponsored Ad 1"
                src={frameSrc}
                width={300}
                height={250}
                loading="eager"
                referrerPolicy="no-referrer-when-downgrade"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                className="w-[300px] h-[250px] border-0 overflow-hidden block"
              />
            </div>

            <div className="hidden md:flex w-[300px] h-[250px] max-w-full rounded-xl overflow-hidden border border-slate-200 bg-white items-center justify-center shadow-xs">
              <iframe
                title="Welcome Sponsored Ad 2"
                src={frameSrc}
                width={300}
                height={250}
                loading="eager"
                referrerPolicy="no-referrer-when-downgrade"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                className="w-[300px] h-[250px] border-0 overflow-hidden block"
              />
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-slate-600">
            {t(
              'يمكنك تصفح العرض الممول أو إغلاق الإعلان للدخول مباشرة إلى المتجر.',
              'Explore the sponsored offer or close this ad to enter the store.'
            )}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 border-t border-slate-200 bg-white px-4 py-3.5 sm:px-6">
          <a
            href={PARTNER_OFFERS_AD_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-800 transition-colors"
          >
            <span>{t('مشاهدة العرض الآن', 'View Sponsored Offer')}</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-200 transition-colors"
          >
            <span>{t('إغلاق والدخول إلى الموقع', 'Close & Enter Website')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
