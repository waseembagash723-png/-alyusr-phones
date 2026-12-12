import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Database,
  Layers,
  Package,
  Plus,
  Settings,
  ShieldAlert,
  Tag,
  Trash2,
} from 'lucide-react';
import { STUDIO_IMAGES } from '../data/catalogSeed';
import { useStore } from '../context/StoreContext';
import {
  adminDeleteDoc,
  adminFetchAllCoupons,
  adminFetchAllOrders,
  adminFetchAllTickets,
  adminSaveBanner,
  adminSaveBranch,
  adminSaveBrand,
  adminSaveCategory,
  adminSaveCoupon,
  adminSaveFAQ,
  adminSaveInstallment,
  adminSaveProduct,
  adminSaveSettings,
  adminUpdateOrderStatus,
  adminUpdateTicketStatus,
  sanitizeId,
  seedStorefrontToFirestore,
} from '../services/storeService';
import type { Coupon, Order, OrderStatus, Product, ServiceTicket } from '../types/store';

export const AdminDashboardPage: React.FC = () => {
  const {
    locale,
    t,
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    products,
    categories,
    brands,
    banners,
    branches,
    faqs,
    installments,
    settings,
    refreshCatalog,
    formatPrice,
    notify,
  } = useStore();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'orders' | 'catalog' | 'marketing' | 'branches' | 'tickets' | 'settings'
  >('overview');

  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<ServiceTicket[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [seeding, setSeeding] = useState(false);

  // Product Form State
  const [prodId, setProdId] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodTitleAr, setProdTitleAr] = useState('');
  const [prodTitleEn, setProdTitleEn] = useState('');
  const [prodPrice, setProdPrice] = useState(999);
  const [prodOldPrice, setProdOldPrice] = useState(0);
  const [prodStock, setProdStock] = useState(15);
  const [prodBrand, setProdBrand] = useState(brands[0]?.id || 'apple');
  const [prodCat, setProdCat] = useState(categories[0]?.id || 'smartphones');
  const [prodImage, setProdImage] = useState<string>(STUDIO_IMAGES.phonePro);

  // Settings State
  const [settingsForm, setSettingsForm] = useState(settings);

  // Quick forms
  const [couponCode, setCouponCode] = useState('');
  const [couponVal, setCouponVal] = useState(10);
  const [bannerTitleAr, setBannerTitleAr] = useState('');
  const [bannerTitleEn, setBannerTitleEn] = useState('');
  const [branchNameAr, setBranchNameAr] = useState('');
  const [branchCityAr, setBranchCityAr] = useState('');
  const [branchPhone, setBranchPhone] = useState('');

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const loadAdminData = async () => {
    if (!isAdmin) return;
    try {
      const [ord, tkt, cpn] = await Promise.all([
        adminFetchAllOrders(),
        adminFetchAllTickets(),
        adminFetchAllCoupons(),
      ]);
      setOrders(ord);
      setTickets(tkt);
      setCoupons(cpn);
    } catch (err) {
      console.error('Admin load error:', err);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [isAdmin]);

  const metrics = useMemo(() => {
    const totalSales = orders.reduce((s, o) => s + (o.total || 0), 0);
    const newOrders = orders.filter((o) => o.status === 'received').length;
    const totalStock = products.reduce((s, p) => s + (p.stock || 0), 0);
    return {
      totalSales,
      ordersCount: orders.length,
      newOrders,
      productsCount: products.length,
      totalStock,
      openTickets: tickets.filter((tk) => tk.status === 'open').length,
    };
  }, [orders, products, tickets]);

  const categoryChart = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => {
      counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([catId, count]) => ({
        label: categories.find((c) => c.id === catId)?.nameEn || catId,
        count,
      }))
      .slice(0, 6);
  }, [categories, products]);

  if (!authReady) {
    return <div className="p-16 text-center text-sm text-slate-500">{t('جاري التحقق...', 'Verifying access...')}</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
          <ShieldAlert className="w-12 h-12 mx-auto text-red-600" />
          <h1 className="text-xl font-bold text-slate-950">
            {t('لوحة التحكم محمية للمديرين فقط', 'Protected Admin Console')}
          </h1>
          <p className="text-sm text-slate-600">
            {t(
              'يجب تسجيل الدخول بحساب المدير المصرح له للوصول إلى إدارة المتجر.',
              'Please sign in with an authorized administrator account to manage the store.'
            )}
          </p>
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white"
            >
              {t('تسجيل الدخول بحساب Google', 'Sign In with Google')}
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleSeedCloud = async () => {
    setSeeding(true);
    try {
      await seedStorefrontToFirestore();
      await refreshCatalog();
      await loadAdminData();
      notify(t('تمت مزامنة الكتالوج الكامل إلى Firestore بنجاح', 'Starter catalog synced to Firestore'));
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = sanitizeId(prodId || prodTitleEn || `prod-${Date.now()}`);
    const newProd: Product = {
      id,
      sku: prodSku || `SKU-${Date.now().toString().slice(-5)}`,
      titleAr: prodTitleAr.trim(),
      titleEn: prodTitleEn.trim(),
      brandId: prodBrand,
      categoryId: prodCat,
      price: Number(prodPrice),
      oldPrice: Number(prodOldPrice) || Number(prodPrice),
      discountPercent:
        prodOldPrice > prodPrice ? Math.round(((prodOldPrice - prodPrice) / prodOldPrice) * 100) : 0,
      stock: Number(prodStock),
      rating: 4.8,
      reviewCount: 0,
      badge: 'new',
      imageKey: prodImage,
      descriptionAr: prodTitleAr.trim(),
      descriptionEn: prodTitleEn.trim(),
      active: true,
    };
    await adminSaveProduct(newProd, !products.some((p) => p.id === id));
    await refreshCatalog();
    notify(t('تم حفظ المنتج في قاعدة البيانات', 'Product saved to Firestore'));
    setProdId('');
    setProdSku('');
    setProdTitleAr('');
    setProdTitleEn('');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminSaveSettings(settingsForm);
    await refreshCatalog();
    notify(t('تم حفظ إعدادات المتجر', 'Store settings updated'));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-950 text-white p-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">{t('لوحة تحكم إدارة شركة اليسر للهواتف الذكية', 'Al-Yusr Smartphones Admin Console')}</h1>
          <p className="text-xs text-slate-400 mt-1">{user.email}</p>
        </div>
        <button
          type="button"
          disabled={seeding}
          onClick={handleSeedCloud}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600"
        >
          <Database className="w-4 h-4" />
          <span>{seeding ? t('جاري المزامنة...', 'Syncing...') : t('مزامنة البيانات لقاعدة Firestore', 'Sync Starter Catalog to Firestore')}</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white border border-slate-200 p-1.5 rounded-xl">
        {[
          { id: 'overview', ar: 'الإحصائيات', en: 'Overview', icon: BarChart3 },
          { id: 'products', ar: 'المنتجات', en: 'Products', icon: Package },
          { id: 'orders', ar: 'الطلبات', en: 'Orders', icon: Layers },
          { id: 'catalog', ar: 'الأقسام والماركات', en: 'Categories & Brands', icon: Tag },
          { id: 'marketing', ar: 'البنرات والكوبونات والتقسيط', en: 'Banners & Coupons', icon: Tag },
          { id: 'branches', ar: 'الفروع والأسئلة', en: 'Branches & FAQs', icon: Layers },
          { id: 'tickets', ar: 'التذاكر والاستبدال', en: 'Tickets', icon: Layers },
          { id: 'settings', ar: 'إعدادات المتجر', en: 'Settings', icon: Settings },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id as typeof activeTab)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
              activeTab === item.id ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <item.icon className="w-4 h-4" />
            <span>{locale === 'ar' ? item.ar : item.en}</span>
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { ar: 'إجمالي المبيعات', en: 'Total Sales', val: formatPrice(metrics.totalSales) },
              { ar: 'عدد الطلبات', en: 'Total Orders', val: metrics.ordersCount },
              { ar: 'الطلبات الجديدة', en: 'New Orders', val: metrics.newOrders },
              { ar: 'المنتجات', en: 'Products', val: metrics.productsCount },
              { ar: 'المخزون الكلي', en: 'Total Stock', val: metrics.totalStock },
              { ar: 'تذاكر مفتوحة', en: 'Open Tickets', val: metrics.openTickets },
            ].map((kpi, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">{locale === 'ar' ? kpi.ar : kpi.en}</p>
                <p className="mt-2 text-xl font-bold text-slate-950 font-mono-num">{kpi.val}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-950 mb-4">
              {t('توزيع المنتجات حسب القسم', 'Catalog Distribution by Category')}
            </h2>
            <div className="space-y-3">
              {categoryChart.map((row) => (
                <div key={row.label} className="flex items-center gap-3 text-xs">
                  <span className="w-32 font-semibold text-slate-700 truncate">{row.label}</span>
                  <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full"
                      style={{ width: `${Math.min(100, row.count * 18)}%` }}
                    />
                  </div>
                  <span className="w-8 text-end font-bold font-mono-num">{row.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSaveProduct} className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-950">{t('إضافة / تحديث منتج', 'Add / Update Product')}</h2>
            <input
              required
              value={prodTitleAr}
              onChange={(e) => setProdTitleAr(e.target.value)}
              placeholder={t('اسم المنتج بالعربية *', 'Product Title (AR) *')}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              required
              value={prodTitleEn}
              onChange={(e) => setProdTitleEn(e.target.value)}
              placeholder={t('اسم المنتج بالإنجليزية *', 'Product Title (EN) *')}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                value={prodPrice}
                onChange={(e) => setProdPrice(Number(e.target.value))}
                placeholder="Price"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono-num"
              />
              <input
                type="number"
                value={prodOldPrice}
                onChange={(e) => setProdOldPrice(Number(e.target.value))}
                placeholder="Old Price"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono-num"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                value={prodStock}
                onChange={(e) => setProdStock(Number(e.target.value))}
                placeholder="Stock"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono-num"
              />
              <input
                value={prodSku}
                onChange={(e) => setProdSku(e.target.value)}
                placeholder="SKU"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono-num"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={prodBrand} onChange={(e) => setProdBrand(e.target.value)} className="rounded-lg border border-slate-200 px-2 py-2 text-xs bg-white">
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select value={prodCat} onChange={(e) => setProdCat(e.target.value)} className="rounded-lg border border-slate-200 px-2 py-2 text-xs bg-white">
                {categories.map((c) => <option key={c.id} value={c.id}>{locale === 'ar' ? c.nameAr : c.nameEn}</option>)}
              </select>
            </div>
            <select value={prodImage} onChange={(e) => setProdImage(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white">
              <option value={STUDIO_IMAGES.phonePro}>Studio Smartphone Pro</option>
              <option value={STUDIO_IMAGES.laptopPro}>Studio Ultrabook Laptop</option>
              <option value={STUDIO_IMAGES.audioWatch}>Studio Audio & Smartwatch</option>
              <option value={STUDIO_IMAGES.homeAppliance}>Studio Espresso & Air Fryer</option>
            </select>
            <button type="submit" className="w-full rounded-lg bg-blue-700 py-2.5 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>{t('حفظ المنتج', 'Save Product')}</span>
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="p-3 text-start">{t('المنتج', 'Product')}</th>
                    <th className="p-3 text-start">{t('السعر', 'Price')}</th>
                    <th className="p-3 text-start">{t('المخزون', 'Stock')}</th>
                    <th className="p-3 text-end">{t('إجراء', 'Action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3 font-semibold text-slate-900">{locale === 'ar' ? p.titleAr : p.titleEn}</td>
                      <td className="p-3 font-mono-num">{formatPrice(p.price)}</td>
                      <td className="p-3 font-mono-num">{p.stock}</td>
                      <td className="p-3 text-end">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminDeleteDoc('products', p.id);
                            await refreshCatalog();
                            notify(t('تم حذف المنتج', 'Product deleted'), 'info');
                          }}
                          className="text-red-600 hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {activeTab === 'orders' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950">{t('إدارة الطلبات', 'Orders Management')}</h2>
          {orders.length === 0 ? (
            <p className="text-sm text-slate-500">{t('لا توجد طلبات مسجلة بعد', 'No orders placed yet')}</p>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div key={ord.id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-950 font-mono-num">{ord.orderNumber}</p>
                    <p className="text-xs text-slate-600">{ord.customerName} · {ord.customerPhone}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-blue-700 font-mono-num">{formatPrice(ord.total)}</span>
                    <select
                      value={ord.status}
                      onChange={async (e) => {
                        await adminUpdateOrderStatus(ord, e.target.value as OrderStatus);
                        await loadAdminData();
                        notify(t('تم تحديث حالة الطلب', 'Order status updated'));
                      }}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold bg-white"
                    >
                      <option value="received">received</option>
                      <option value="confirmed">confirmed</option>
                      <option value="preparing">preparing</option>
                      <option value="shipped">shipped</option>
                      <option value="out_for_delivery">out_for_delivery</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CATALOG: CATEGORIES & BRANDS */}
      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-950">{t('التصنيفات', 'Categories')} ({categories.length})</h3>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
              {categories.map((c) => (
                <div key={c.id} className="py-2 flex justify-between items-center">
                  <span className="font-semibold">{locale === 'ar' ? c.nameAr : c.nameEn}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminSaveCategory({ ...c, active: !c.active });
                      await refreshCatalog();
                    }}
                    className="text-blue-700 font-bold"
                  >
                    {c.active ? t('تعطيل', 'Disable') : t('تفعيل', 'Enable')}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-950">{t('العلامات التجارية', 'Brands')} ({brands.length})</h3>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
              {brands.map((b) => (
                <div key={b.id} className="py-2 flex justify-between items-center">
                  <span className="font-semibold">{b.name}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminSaveBrand({ ...b, active: !b.active });
                      await refreshCatalog();
                    }}
                    className="text-blue-700 font-bold"
                  >
                    {b.active ? t('تعطيل', 'Disable') : t('تفعيل', 'Enable')}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MARKETING: BANNERS, COUPONS, INSTALLMENTS */}
      {activeTab === 'marketing' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-950">{t('الكوبونات', 'Coupons')}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!couponCode.trim()) return;
                await adminSaveCoupon({
                  code: couponCode.trim().toUpperCase(),
                  discountType: 'percent',
                  discountValue: couponVal,
                  minOrder: 200,
                  active: true,
                });
                setCouponCode('');
                setCoupons(await adminFetchAllCoupons());
                notify(t('تمت إضافة الكوبون', 'Coupon added'));
              }}
              className="flex gap-2"
            >
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="CODE20"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs uppercase"
              />
              <input
                type="number"
                value={couponVal}
                onChange={(e) => setCouponVal(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono-num"
              />
              <button type="submit" className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white">
                {t('إضافة', 'Add')}
              </button>
            </form>
            <div className="space-y-2 text-xs">
              {coupons.map((c) => (
                <div key={c.code} className="flex justify-between items-center rounded-lg bg-slate-50 p-2.5">
                  <span className="font-mono-num font-bold">{c.code} (-{c.discountValue}{c.discountType === 'percent' ? '%' : ' SAR'})</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteDoc('coupons', c.code);
                      setCoupons(await adminFetchAllCoupons());
                    }}
                    className="text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-950">{t('إدارة البنرات والتقسيط', 'Banners & Installments')}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!bannerTitleAr.trim() || !bannerTitleEn.trim()) return;
                await adminSaveBanner({
                  id: sanitizeId(`banner-${Date.now()}`),
                  titleAr: bannerTitleAr,
                  titleEn: bannerTitleEn,
                  subtitleAr: bannerTitleAr,
                  subtitleEn: bannerTitleEn,
                  ctaTextAr: 'تسوق الآن',
                  ctaTextEn: 'Shop Now',
                  linkUrl: '/category/deals',
                  imageKey: STUDIO_IMAGES.heroPhone,
                  placement: 'hero',
                  order: banners.length + 1,
                  active: true,
                });
                setBannerTitleAr('');
                setBannerTitleEn('');
                await refreshCatalog();
                notify(t('تمت إضافة البانر', 'Banner added'));
              }}
              className="space-y-2"
            >
              <input value={bannerTitleAr} onChange={(e) => setBannerTitleAr(e.target.value)} placeholder={t('عنوان البانر بالعربية', 'Banner Title (AR)')} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
              <input value={bannerTitleEn} onChange={(e) => setBannerTitleEn(e.target.value)} placeholder={t('عنوان البانر بالإنجليزية', 'Banner Title (EN)')} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
              <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white">{t('إضافة بانر', 'Add Banner')}</button>
            </form>
            <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
              {installments.map((ins) => (
                <div key={ins.id} className="flex justify-between items-center">
                  <span>{locale === 'ar' ? ins.providerNameAr : ins.providerNameEn} ({ins.months}m)</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminSaveInstallment({ ...ins, active: !ins.active });
                      await refreshCatalog();
                    }}
                    className="text-blue-700 font-bold"
                  >
                    {ins.active ? 'Active' : 'Hidden'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BRANCHES & FAQS */}
      {activeTab === 'branches' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-950">{t('إدارة الفروع', 'Branches')}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!branchNameAr.trim() || !branchCityAr.trim() || !branchPhone.trim()) return;
                await adminSaveBranch({
                  id: sanitizeId(`branch-${Date.now()}`),
                  nameAr: branchNameAr,
                  nameEn: branchNameAr,
                  cityAr: branchCityAr,
                  cityEn: branchCityAr,
                  addressAr: branchCityAr,
                  addressEn: branchCityAr,
                  phone: branchPhone,
                  hoursAr: '10:00 ص - 11:00 م',
                  hoursEn: '10:00 AM - 11:00 PM',
                  active: true,
                });
                setBranchNameAr('');
                setBranchCityAr('');
                setBranchPhone('');
                await refreshCatalog();
                notify(t('تمت إضافة الفرع', 'Branch saved'));
              }}
              className="space-y-2"
            >
              <input value={branchNameAr} onChange={(e) => setBranchNameAr(e.target.value)} placeholder={t('اسم الفرع', 'Branch Name')} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <input value={branchCityAr} onChange={(e) => setBranchCityAr(e.target.value)} placeholder={t('المدينة', 'City')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                <input value={branchPhone} onChange={(e) => setBranchPhone(e.target.value)} placeholder={t('الهاتف', 'Phone')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs" />
              </div>
              <button type="submit" className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white">{t('إضافة فرع', 'Add Branch')}</button>
            </form>
            <div className="space-y-2 text-xs">
              {branches.map((b) => (
                <div key={b.id} className="flex justify-between items-center rounded-lg bg-slate-50 p-2.5">
                  <span>{locale === 'ar' ? b.nameAr : b.nameEn}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteDoc('branches', b.id);
                      await refreshCatalog();
                    }}
                    className="text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-950">{t('الأسئلة الشائعة', 'FAQs')}</h3>
            {faqs.map((f) => (
              <div key={f.id} className="flex justify-between items-center text-xs rounded-lg bg-slate-50 p-2.5">
                <span className="truncate max-w-xs">{locale === 'ar' ? f.questionAr : f.questionEn}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await adminSaveFAQ({ ...f, active: !f.active });
                    await refreshCatalog();
                  }}
                  className="text-blue-700 font-bold"
                >
                  {f.active ? 'Active' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TICKETS */}
      {activeTab === 'tickets' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950">{t('تذاكر الدعم والاستبدال والوظائف', 'Support, Exchange & Job Tickets')}</h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-slate-500">{t('لا توجد تذاكر حالياً', 'No tickets yet')}</p>
          ) : (
            tickets.map((tk) => (
              <div key={tk.id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-blue-700 uppercase">{tk.type}</p>
                  <p className="text-sm font-bold text-slate-950">{tk.subject}</p>
                  <p className="text-xs text-slate-600">{tk.name} · {tk.phone}</p>
                </div>
                <select
                  value={tk.status}
                  onChange={async (e) => {
                    await adminUpdateTicketStatus(tk.id, e.target.value as ServiceTicket['status']);
                    await loadAdminData();
                    notify(t('تم تحديث حالة التذكرة', 'Ticket updated'));
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold bg-white"
                >
                  <option value="open">open</option>
                  <option value="in_review">in_review</option>
                  <option value="resolved">resolved</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="rounded-2xl border border-slate-200 bg-white p-6 max-w-2xl space-y-4">
          <h2 className="text-base font-bold text-slate-950">{t('إعدادات هوية المتجر والشحن', 'Storefront Branding & Shipping Settings')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('اسم المتجر (عربي)', 'Store Name (AR)')}</label>
              <input value={settingsForm.storeNameAr} onChange={(e) => setSettingsForm((prev) => ({ ...prev, storeNameAr: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('اسم المتجر (إنجليزي)', 'Store Name (EN)')}</label>
              <input value={settingsForm.storeNameEn} onChange={(e) => setSettingsForm((prev) => ({ ...prev, storeNameEn: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('رسالة شريط الإعلانات (عربي)', 'Top Announcement (AR)')}</label>
            <input value={settingsForm.announcementAr} onChange={(e) => setSettingsForm((prev) => ({ ...prev, announcementAr: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('رسالة شريط الإعلانات (إنجليزي)', 'Top Announcement (EN)')}</label>
            <input value={settingsForm.announcementEn} onChange={(e) => setSettingsForm((prev) => ({ ...prev, announcementEn: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('رسوم الشحن', 'Shipping Fee')}</label>
              <input type="number" value={settingsForm.shippingFee} onChange={(e) => setSettingsForm((prev) => ({ ...prev, shippingFee: Number(e.target.value) }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-num" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('حد الشحن المجاني', 'Free Shipping Threshold')}</label>
              <input type="number" value={settingsForm.freeShippingThreshold} onChange={(e) => setSettingsForm((prev) => ({ ...prev, freeShippingThreshold: Number(e.target.value) }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-num" />
            </div>
          </div>
          <button type="submit" className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800">
            {t('حفظ الإعدادات', 'Save Settings')}
          </button>
        </form>
      )}
    </div>
  );
};
