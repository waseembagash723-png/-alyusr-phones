import React, { useMemo, useState } from 'react';
import { Clock, MapPin, Navigation, Phone, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const StoreLocatorPage: React.FC = () => {
  const { locale, t, branches } = useStore();
  const [cityFilter, setCityFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(branches[0]?.id || '');

  const cities = useMemo(
    () => Array.from(new Set(branches.map((b) => (locale === 'ar' ? b.cityAr : b.cityEn)))),
    [branches, locale]
  );

  const filtered = useMemo(() => {
    return branches.filter((b) => {
      const city = locale === 'ar' ? b.cityAr : b.cityEn;
      if (cityFilter !== 'all' && city !== cityFilter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        b.nameAr.toLowerCase().includes(q) ||
        b.nameEn.toLowerCase().includes(q) ||
        b.addressAr.toLowerCase().includes(q) ||
        b.addressEn.toLowerCase().includes(q) ||
        city.toLowerCase().includes(q)
      );
    });
  }, [branches, cityFilter, locale, query]);

  const activeBranch = filtered.find((b) => b.id === selectedId) || filtered[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
          {t('فروعنا ومعارضنا', 'Store Locator & Showrooms')}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t(
            'ابحث عن أقرب فرع للاستلام الفوري، تجربة الأجهزة، أو خدمات الضمان.',
            'Find the nearest branch for instant pickup, live demos, and warranty support.'
          )}
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('ابحث باسم الفرع أو الحي أو المدينة...', 'Search branch, district, or city...')}
            className="w-full rounded-xl border border-slate-200 ps-10 pe-4 py-2.5 text-sm"
          />
        </div>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm bg-white font-semibold"
        >
          <option value="all">{t('جميع المدن', 'All Cities')}</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          {filtered.map((b) => {
            const isSelected = activeBranch?.id === b.id;
            return (
              <div
                key={b.id}
                onClick={() => setSelectedId(b.id)}
                className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                  isSelected ? 'border-blue-700 bg-blue-50/40 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-blue-700">
                      {locale === 'ar' ? b.cityAr : b.cityEn}
                    </span>
                    <h2 className="mt-1 text-base font-bold text-slate-950">
                      {locale === 'ar' ? b.nameAr : b.nameEn}
                    </h2>
                  </div>
                  <MapPin className="w-5 h-5 text-blue-700 shrink-0" />
                </div>

                <p className="mt-2 text-sm text-slate-600">
                  {locale === 'ar' ? b.addressAr : b.addressEn}
                </p>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{locale === 'ar' ? b.hoursAr : b.hoursEn}</span>
                  </p>
                  <p className="flex items-center gap-1.5 font-mono-num" dir="ltr">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{b.phone}</span>
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`tel:${b.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{t('اتصال', 'Call Branch')}</span>
                  </a>
                  <a
                    href={`https://maps.google.com/?q=${b.lat || 24.7136},${b.lng || 46.6753}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-blue-700"
                  >
                    <Navigation className="w-3.5 h-3.5 text-blue-700" />
                    <span>{t('الاتجاهات', 'Directions')}</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Branch Map Panel */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-950 text-white p-6 sticky top-32">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-blue-300">
              {t('خريطة الفروع التفاعلية', 'Interactive Branch Coordinates')}
            </h3>
            {activeBranch && (
              <span className="text-xs font-mono-num text-slate-400">
                {activeBranch.lat?.toFixed(3)}, {activeBranch.lng?.toFixed(3)}
              </span>
            )}
          </div>

          <div className="relative h-80 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden p-4">
            {/* Clean architectural grid */}
            <svg className="w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#60a5fa" strokeWidth="0.6" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            {/* Pin Nodes */}
            <div className="absolute inset-4 flex flex-wrap items-center justify-around gap-4">
              {filtered.map((b) => {
                const selected = activeBranch?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedId(b.id)}
                    className={`rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all flex items-center gap-2 border ${
                      selected
                        ? 'bg-blue-700 border-blue-400 text-white shadow-lg scale-105'
                        : 'bg-slate-800/90 border-slate-700 text-slate-300 hover:border-blue-500'
                    }`}
                  >
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{locale === 'ar' ? b.cityAr : b.cityEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeBranch && (
            <div className="mt-4 rounded-xl bg-slate-900 border border-slate-800 p-4">
              <p className="text-sm font-bold text-white">
                {locale === 'ar' ? activeBranch.nameAr : activeBranch.nameEn}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {locale === 'ar' ? activeBranch.addressAr : activeBranch.addressEn}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
