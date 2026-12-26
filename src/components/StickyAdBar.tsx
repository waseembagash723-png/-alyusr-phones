import React, { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AD_PLACEMENT_ID, PARTNER_OFFERS_AD_URL } from './AdSlot';

export const StickyAdBar: React.FC = () => {
  const { t } = useStore();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <aside
      aria-label={t('شريط الإعلانات والعروض المباشرة', 'Sponsored Offers Sticky Bar')}
      data-ad-placement={AD_PLACEMENT_ID}
      data-ad-link={PARTNER_OFFERS_AD_URL}
      className="fixed bottom-14 md:bottom-0 inset-x-0 z-30 border-t border-amber-400 bg-slate-950/95 text-white backdrop-blur-xs shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950 shrink-0">
            {t('إعلان', 'AD')}
          </span>
          <p className="text-xs sm:text-sm font-semibold truncate">
            {t(
              'عروض حصرية ومباشرة متجددة — تصفح العروض الآن',
              'Exclusive live partner deals — browse offers now'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={PARTNER_OFFERS_AD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap"
          >
            <span>{t('فتح العرض', 'Open Offer')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t('إغلاق شريط الإعلان', 'Close ad bar')}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
