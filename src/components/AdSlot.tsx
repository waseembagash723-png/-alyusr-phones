import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const PARTNER_OFFERS_AD_URL = 'https://asiafilm.org/4/60497e9f96d142334c56f9aa8b8ea220';

interface AdSlotProps {
  variant?: 'single' | 'double';
  className?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({ variant = 'double', className = '' }) => {
  const { t } = useStore();
  const frameSrc = `${import.meta.env.BASE_URL}ad-frame.html`;

  return (
    <section
      aria-label={t('إعلانات وعروض الرعاة', 'Sponsored Ads & Offers')}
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

      <div
        className={
          variant === 'double'
            ? 'grid grid-cols-1 md:grid-cols-2 gap-4 justify-items-center'
            : 'flex justify-center'
        }
      >
        <div className="w-[300px] h-[250px] max-w-full rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center shadow-xs">
          <iframe
            title="Sponsored Ad Unit 1"
            src={frameSrc}
            width={300}
            height={250}
            scrolling="no"
            frameBorder={0}
            className="w-[300px] h-[250px] border-0"
          />
        </div>

        {variant === 'double' && (
          <div className="w-[300px] h-[250px] max-w-full rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center shadow-xs">
            <iframe
              title="Sponsored Ad Unit 2"
              src={frameSrc}
              width={300}
              height={250}
              scrolling="no"
              frameBorder={0}
              className="w-[300px] h-[250px] border-0"
            />
          </div>
        )}
      </div>
    </section>
  );
};
