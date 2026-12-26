import React from 'react';
import { Mail, Phone, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { AD_PLACEMENT_ID, PARTNER_OFFERS_AD_URL } from './AdSlot';
import { PWAInstallButton } from './PWAInstallButton';

export const Footer: React.FC = () => {
  const { locale, t, settings } = useStore();
  const storeName = locale === 'ar' ? settings.storeNameAr : settings.storeNameEn;

  return (
    <footer className="bg-slate-950 text-slate-300 pt-14 pb-36 md:pb-24 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & App */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5 text-white">
              <span className="inline-flex w-9 h-9 rounded-lg bg-blue-700 text-white items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </span>
              <span className="text-lg sm:text-xl font-bold tracking-tight">{storeName}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              {t(
                'متجر إلكترونيات متكامل لأحدث الهواتف الذكية واللابتوبات والتابلت والإكسسوارات والأجهزة المنزلية بضمان رسمي وتقسيط مرن.',
                'Your complete destination for flagship smartphones, laptops, tablets, accessories, and smart appliances with official warranty.'
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <PWAInstallButton locale={locale} variant="footer" />
            </div>
            <div className="pt-2 space-y-1.5 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-blue-400" />
                <span className="font-mono-num" dir="ltr">
                  {settings.supportPhone}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400" />
                <span>{settings.supportEmail}</span>
              </p>
            </div>
          </div>

          {/* Main Links */}
          <div>
            <h3 className="text-sm font-bold text-white mb-4">{t('روابط سريعة', 'Store Links')}</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">{t('الرئيسية', 'Home')}</Link></li>
              <li><Link to="/service/about" className="hover:text-white transition-colors">{t('من نحن', 'About Us')}</Link></li>
              <li><Link to="/branches" className="hover:text-white transition-colors">{t('الفروع', 'Store Locator')}</Link></li>
              <li><Link to="/service/careers" className="hover:text-white transition-colors">{t('الوظائف', 'Careers')}</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">{t('عربة التسوق', 'Shopping Cart')}</Link></li>
              <li>
                <a
                  href={PARTNER_OFFERS_AD_URL}
                  data-ad-placement={AD_PLACEMENT_ID}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-amber-300 hover:text-amber-200 transition-colors"
                >
                  {t('تصفح العروض', 'Browse Offers')}
                </a>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-bold text-white mb-4">{t('الخدمات', 'Services')}</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/service/gift-cards" className="hover:text-white transition-colors">{t('قسائم الهدايا', 'Gift Cards')}</Link></li>
              <li><Link to="/service/trade-in" className="hover:text-white transition-colors">{t('شراء واستبدال الأجهزة', 'Trade-In & Exchange')}</Link></li>
              <li><Link to="/service/corporate" className="hover:text-white transition-colors">{t('حلول الشركات', 'Corporate B2B')}</Link></li>
              <li><Link to="/service/installments" className="hover:text-white transition-colors">{t('خطط التقسيط', 'Installment Plans')}</Link></li>
              <li><Link to="/service/warranty" className="hover:text-white transition-colors">{t('الضمان والصيانة', 'Warranty')}</Link></li>
            </ul>
          </div>

          {/* Help & Legal */}
          <div>
            <h3 className="text-sm font-bold text-white mb-4">{t('المساعدة', 'Help & Support')}</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/track-order" className="hover:text-white transition-colors">{t('تتبع الطلبات', 'Order Tracking')}</Link></li>
              <li><Link to="/service/help" className="hover:text-white transition-colors">{t('مركز المساعدة', 'Help Center')}</Link></li>
              <li><Link to="/service/return-policy" className="hover:text-white transition-colors">{t('سياسة الاسترداد والإرجاع', 'Returns & Refunds')}</Link></li>
              <li><Link to="/service/terms" className="hover:text-white transition-colors">{t('الشروط والأحكام', 'Terms & Conditions')}</Link></li>
              <li><Link to="/service/privacy" className="hover:text-white transition-colors">{t('سياسة الخصوصية', 'Privacy Policy')}</Link></li>
              <li><Link to="/service/contact" className="hover:text-white transition-colors">{t('اتصل بنا', 'Contact Us')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {storeName}. {t('جميع الحقوق محفوظة.', 'All rights reserved.')}
          </p>
          <div className="flex items-center gap-4">
            <Link to="/service/privacy" className="hover:text-slate-300">{t('الخصوصية', 'Privacy')}</Link>
            <Link to="/service/terms" className="hover:text-slate-300">{t('الشروط', 'Terms')}</Link>
            <Link to="/admin" className="hover:text-slate-300">{t('بوابة الإدارة', 'Admin')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
