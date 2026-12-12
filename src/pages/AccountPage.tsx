import React, { useEffect, useState } from 'react';
import { LogOut, MapPin, Package, Plus, Trash2, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import {
  addUserAddress,
  deleteUserAddress,
  fetchUserAddresses,
  fetchUserOrders,
  fetchUserPrivateInfo,
  updateUserProfileAndPhone,
} from '../services/storeService';
import type { Order, UserAddress } from '../types/store';

export const AccountPage: React.FC = () => {
  const {
    locale,
    t,
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    products,
    wishlistIds,
    recentlyViewedIds,
    formatPrice,
    notify,
  } = useStore();

  const [tab, setTab] = useState<'profile' | 'orders' | 'addresses' | 'wishlist' | 'recent'>('profile');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [addrLabel, setAddrLabel] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrStreet, setAddrStreet] = useState('');

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName || '');
    fetchUserPrivateInfo(user.uid)
      .then((priv) => {
        if (priv && typeof priv.phone === 'string') setPhone(priv.phone);
      })
      .catch(() => {});
    fetchUserOrders(user.uid).then(setOrders).catch(() => {});
    fetchUserAddresses(user.uid).then(setAddresses).catch(() => {});
  }, [user]);

  if (!authReady) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">{t('جاري التحميل...', 'Loading...')}</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
            <UserIcon className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-950">{t('حساب العميل', 'Customer Account')}</h1>
          <p className="text-sm text-slate-600">
            {t(
              'سجل دخولك لمتابعة طلباتك، حفظ عناوين التوصيل، ومزامنة السلة والمفضلة عبر جميع أجهزتك.',
              'Sign in to manage orders, delivery addresses, and sync your cart and wishlist.'
            )}
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white hover:bg-blue-800"
          >
            {t('تسجيل الدخول بحساب Google', 'Sign In with Google')}
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfileAndPhone(user.uid, displayName, phone, user.email || '', locale);
    notify(t('تم تحديث بيانات الحساب', 'Profile updated'));
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrCity.trim() || !addrStreet.trim()) return;
    await addUserAddress(user.uid, {
      label: addrLabel,
      country: 'SA',
      city: addrCity,
      street: addrStreet,
      isDefault: addresses.length === 0,
    });
    setAddrLabel('');
    setAddrCity('');
    setAddrStreet('');
    const list = await fetchUserAddresses(user.uid);
    setAddresses(list);
    notify(t('تمت إضافة العنوان', 'Address saved'));
  };

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
  const recentProducts = recentlyViewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">{user.displayName || user.email}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link to="/admin" className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white">
              {t('لوحة التحكم الإدارية', 'Admin Dashboard')}
            </Link>
          )}
          <button
            type="button"
            onClick={signOutUser}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('تسجيل الخروج', 'Sign Out')}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-3 space-y-1">
          {[
            { id: 'profile', ar: 'الملف الشخصي', en: 'Profile' },
            { id: 'orders', ar: `طلباتي (${orders.length})`, en: `My Orders (${orders.length})` },
            { id: 'addresses', ar: 'عناوين التوصيل', en: 'Addresses' },
            { id: 'wishlist', ar: `المفضلة (${wishlistProducts.length})`, en: `Wishlist (${wishlistProducts.length})` },
            { id: 'recent', ar: 'شاهدتها مؤخراً', en: 'Recently Viewed' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`w-full text-start rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                tab === item.id ? 'bg-blue-700 text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {locale === 'ar' ? item.ar : item.en}
            </button>
          ))}
        </aside>

        <div className="lg:col-span-9 rounded-2xl border border-slate-200 bg-white p-6">
          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-lg space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t('تعديل البيانات الشخصية', 'Edit Profile')}</h2>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('الاسم', 'Full Name')}</label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('رقم الهاتف', 'Phone')}</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono-num"
                />
              </div>
              <button type="submit" className="rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-bold text-white">
                {t('حفظ التغييرات', 'Save Changes')}
              </button>
            </form>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t('طلباتي السابقة', 'Order History')}</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-slate-500">{t('لا توجد طلبات حتى الآن', 'No orders yet')}</p>
              ) : (
                orders.map((ord) => (
                  <div key={ord.id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-slate-950 font-mono-num">{ord.orderNumber}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {ord.items.length} {t('منتجات', 'items')} · {ord.status}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-blue-700 font-mono-num">{formatPrice(ord.total)}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(selectedOrder?.id === ord.id ? null : ord)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold"
                      >
                        {t('التفاصيل', 'Details')}
                      </button>
                    </div>
                    {selectedOrder?.id === ord.id && (
                      <div className="w-full pt-3 border-t border-slate-100 text-xs space-y-1.5">
                        {ord.items.map((it, i) => (
                          <div key={i} className="flex justify-between">
                            <span>{it.quantity}x {locale === 'ar' ? it.titleAr : it.titleEn}</span>
                            <span className="font-mono-num">{formatPrice(it.price * it.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-950">{t('عناوين التوصيل المحفوظة', 'Saved Addresses')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-blue-700" />
                        <span>{addr.label}</span>
                      </p>
                      <p className="mt-1 text-xs text-slate-600">{addr.city} — {addr.street}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteUserAddress(user.uid, addr.id);
                        setAddresses((prev) => prev.filter((a) => a.id !== addr.id));
                      }}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="rounded-xl bg-slate-50 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder={t('اسم العنوان (المنزل/العمل)', 'Label (Home/Office)')}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
                />
                <input
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder={t('المدينة', 'City')}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
                />
                <input
                  required
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  placeholder={t('الشارع والتفاصيل', 'Street & Building')}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
                />
                <button type="submit" className="sm:col-span-3 rounded-lg bg-blue-700 py-2 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5">
                  <Plus className="w-4 h-4" />
                  <span>{t('إضافة عنوان جديد', 'Add Address')}</span>
                </button>
              </form>
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-slate-500">{t('لا توجد منتجات في المفضلة', 'No wishlist items')}</p>
              ) : (
                wishlistProducts.map((p) => <ProductCard key={p.id} product={p} compact />)
              )}
            </div>
          )}

          {tab === 'recent' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recentProducts.length === 0 ? (
                <p className="text-sm text-slate-500 flex items-center gap-2"><Package className="w-4 h-4" /> {t('لم تشاهد منتجات بعد', 'No recently viewed items')}</p>
              ) : (
                recentProducts.map((p) => <ProductCard key={p.id} product={p} compact />)
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
