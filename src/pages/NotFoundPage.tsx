import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export const NotFoundPage: React.FC = () => {
  const { t } = useStore();
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <p className="text-5xl font-bold text-blue-700 font-mono-num">404</p>
      <h1 className="text-2xl font-bold text-slate-950">
        {t('الصفحة غير موجودة', 'Page Not Found')}
      </h1>
      <p className="text-sm text-slate-600">
        {t('تعذر العثور على الصفحة المطلوبة. يمكنك العودة إلى المتجر الرئيسي.', 'The requested page could not be found.')}
      </p>
      <Link
        to="/"
        className="inline-flex rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
      >
        {t('العودة للرئيسية', 'Return to Home')}
      </Link>
    </div>
  );
};
