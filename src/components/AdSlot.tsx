import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AD_PLACEMENT_ID = '32841069';
export const PARTNER_OFFERS_AD_URL = 'https://asiafilm.org/4/60497e9f96d142334c56f9aa8b8ea220';

interface AdSlotProps {
  variant?: 'single' | 'double' | 'triple' | 'strip';
  className?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({ variant = 'double', className = '' }) => {
  const { t } = useStore();
  const [reloadTick, setReloadTick] = useState(0);
  const frameSrc = `${import.meta.env.BASE_URL}ad-frame.html`;

  useEffect(() => {
    const handleOnline = () => setReloadTick((n) => n + 1);
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  if (variant === 'strip') {
    return (
      <section
        aria-label={t('إعلان وعروض الرعاة', 'Sponsored Ad & Offers')}
        data-ad-placement={AD_PLACEMENT_ID}
        data-ad-link={PARTNER_OFFERS_AD_URL}
        className={`rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 via-white to-blue-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white shrink-0">
            {t('إعلان', 'AD')}
          </span>
          <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
            {t(
              'عروض حصرية وممولة متاحة الآن لزوار شركة اليسر للهواتف الذكية',
              'Exclusive sponsored offers available now for Al-Yusr visitors'
            )}
          </span>
        </div>
        <a
          href={PARTNER_OFFERS_AD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-800 transition-colors shrink-0"
        >
          <span>{t('شاهد العرض الآن', 'View Offer Now')}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </section>
    );
  }

  const unitCount = variant === 'triple' ? 3 : variant === 'double' ? 2 : 1;
  const gridClass =
    variant === 'triple'
      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 justify-items-center'
      : variant === 'double'
      ? 'grid grid-cols-1 md:grid-cols-2 gap-4 justify-items-center'
      : 'flex justify-center';

  return (
    <section
      aria-label={t('إعلانات وعروض الرعاة', 'Sponsored Ads & Offers')}
      data-ad-placement={AD_PLACEMENT_ID}
      data-ad-link={PARTNER_OFFERS_AD_URL}
      className={`rounded-2xl border border-slate-200 bg-slate-50/90 p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
          {t('إعلان · عروض حصرية', 'Sponsored · Exclusive Deals')}
        </span>
        <a
          href={PARTNER_OFFERS_AD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 transition-colors"
        >
          <span>{t('تصفح العروض', 'Browse Offers')}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className={gridClass}>
        {Array.from({ length: unitCount }).map((_, idx) => (
          <div
            key={idx}
            data-ad-placement={AD_PLACEMENT_ID}
            className="w-[300px] h-[250px] max-w-full rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center shadow-xs"
          >
            <iframe
              key={`${reloadTick}-${idx}`}
              title={`Sponsored Ad Unit ${idx + 1}`}
              src={frameSrc}
              width={300}
              height={250}
              loading="eager"
              referrerPolicy="no-referrer-when-downgrade"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              className="w-[300px] h-[250px] border-0 overflow-hidden block"
            />
          </div>
        ))}
      </div>
    </section>
  );
};
