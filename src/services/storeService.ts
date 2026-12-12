import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_SETTINGS,
  SEED_BANNERS,
  SEED_BRANCHES,
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_CMS_PAGES,
  SEED_COUPONS,
  SEED_FAQS,
  SEED_INSTALLMENTS,
  SEED_PRODUCTS,
} from '../data/catalogSeed';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Banner,
  Branch,
  Brand,
  CartItem,
  Category,
  CMSPage,
  Coupon,
  FAQItem,
  InstallmentPlan,
  Locale,
  Order,
  OrderStatus,
  Product,
  Review,
  ServiceTicket,
  StoreSettings,
  UserAddress,
} from '../types/store';

export function sanitizeId(raw: string): string {
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100) || `id-${Date.now()}`;
}

export function buildTrackingCode(orderNumber: string, phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-8) || '0000';
  return sanitizeId(`${orderNumber}_${digits}`);
}

export async function fetchStorefrontCatalog() {
  try {
    const [
      prodSnap,
      catSnap,
      brandSnap,
      bannerSnap,
      branchSnap,
      faqSnap,
      instSnap,
      pageSnap,
      settingsSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'products'), where('active', '==', true), limit(100))),
      getDocs(query(collection(db, 'categories'), where('active', '==', true), limit(50))),
      getDocs(query(collection(db, 'brands'), where('active', '==', true), limit(50))),
      getDocs(query(collection(db, 'banners'), where('active', '==', true), limit(20))),
      getDocs(query(collection(db, 'branches'), where('active', '==', true), limit(30))),
      getDocs(query(collection(db, 'faqs'), where('active', '==', true), limit(50))),
      getDocs(query(collection(db, 'installments'), where('active', '==', true), limit(20))),
      getDocs(query(collection(db, 'pages'), where('active', '==', true), limit(30))),
      getDoc(doc(db, 'settings', 'global')),
    ]);

    const products = prodSnap.empty
      ? SEED_PRODUCTS
      : prodSnap.docs.map((d) => ({ ...d.data(), id: d.id } as Product));

    const categories = catSnap.empty
      ? SEED_CATEGORIES
      : catSnap.docs
          .map((d) => ({ ...d.data(), id: d.id } as Category))
          .sort((a, b) => a.order - b.order);

    const brands = brandSnap.empty
      ? SEED_BRANDS
      : brandSnap.docs
          .map((d) => ({ ...d.data(), id: d.id } as Brand))
          .sort((a, b) => a.order - b.order);

    const banners = bannerSnap.empty
      ? SEED_BANNERS
      : bannerSnap.docs
          .map((d) => ({ ...d.data(), id: d.id } as Banner))
          .sort((a, b) => a.order - b.order);

    const branches = branchSnap.empty
      ? SEED_BRANCHES
      : branchSnap.docs.map((d) => ({ ...d.data(), id: d.id } as Branch));

    const faqs = faqSnap.empty
      ? SEED_FAQS
      : faqSnap.docs
          .map((d) => ({ ...d.data(), id: d.id } as FAQItem))
          .sort((a, b) => a.order - b.order);

    const installments = instSnap.empty
      ? SEED_INSTALLMENTS
      : instSnap.docs.map((d) => ({ ...d.data(), id: d.id } as InstallmentPlan));

    const pages = pageSnap.empty
      ? SEED_CMS_PAGES
      : pageSnap.docs.map((d) => ({ ...d.data(), slug: d.id } as CMSPage));

    const rawSettings = settingsSnap.exists()
      ? (settingsSnap.data() as StoreSettings)
      : DEFAULT_SETTINGS;
    const settings: StoreSettings = {
      ...DEFAULT_SETTINGS,
      ...rawSettings,
      storeNameAr:
        !rawSettings.storeNameAr || rawSettings.storeNameAr === 'TECH STORE'
          ? DEFAULT_SETTINGS.storeNameAr
          : rawSettings.storeNameAr,
      storeNameEn:
        !rawSettings.storeNameEn || rawSettings.storeNameEn === 'TECH STORE'
          ? DEFAULT_SETTINGS.storeNameEn
          : rawSettings.storeNameEn,
      supportEmail:
        !rawSettings.supportEmail || rawSettings.supportEmail === 'support@techstore.example'
          ? DEFAULT_SETTINGS.supportEmail
          : rawSettings.supportEmail,
    };

    return {
      products,
      categories,
      brands,
      banners,
      branches,
      faqs,
      installments,
      pages,
      settings,
      seededFromCloud: !prodSnap.empty,
    };
  } catch (error) {
    console.warn('Catalog fallback to local starter data:', error);
    return {
      products: SEED_PRODUCTS,
      categories: SEED_CATEGORIES,
      brands: SEED_BRANDS,
      banners: SEED_BANNERS,
      branches: SEED_BRANCHES,
      faqs: SEED_FAQS,
      installments: SEED_INSTALLMENTS,
      pages: SEED_CMS_PAGES,
      settings: DEFAULT_SETTINGS,
      seededFromCloud: false,
    };
  }
}

export async function ensureUserDocuments(
  uid: string,
  displayName: string,
  email: string,
  preferredLang: Locale
) {
  const userRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid,
        displayName: (displayName || 'Customer').slice(0, 120),
        preferredLang,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    const privSnap = await getDoc(privateRef);
    if (!privSnap.exists()) {
      await setDoc(privateRef, {
        uid,
        email: email.slice(0, 160),
        phone: '',
        loyaltyPoints: 120,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function fetchUserPrivateInfo(uid: string) {
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}/private/info`);
  }
}

export async function updateUserProfileAndPhone(
  uid: string,
  displayName: string,
  phone: string,
  email: string,
  preferredLang: Locale
) {
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 120),
      preferredLang,
      updatedAt: serverTimestamp(),
    });
    await setDoc(
      doc(db, 'users', uid, 'private', 'info'),
      {
        uid,
        email: email.slice(0, 160),
        phone: phone.trim().slice(0, 32),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function fetchUserAddresses(uid: string): Promise<UserAddress[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'addresses'), limit(20)));
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as UserAddress));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/addresses`);
  }
}

export async function addUserAddress(uid: string, address: Omit<UserAddress, 'id' | 'userId'>) {
  const id = sanitizeId(`addr-${Date.now()}`);
  try {
    await setDoc(doc(db, 'users', uid, 'addresses', id), {
      userId: uid,
      label: address.label.slice(0, 60),
      country: address.country.slice(0, 80),
      governorate: (address.governorate || '').slice(0, 80),
      city: address.city.slice(0, 80),
      area: (address.area || '').slice(0, 80),
      street: address.street.slice(0, 160),
      notes: (address.notes || '').slice(0, 240),
      isDefault: Boolean(address.isDefault),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}/addresses/${id}`);
  }
}

export async function deleteUserAddress(uid: string, addressId: string) {
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/addresses/${addressId}`);
  }
}

export async function fetchUserCart(uid: string): Promise<CartItem[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'cart'), limit(50)));
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as CartItem));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/cart`);
  }
}

export async function upsertUserCartItem(uid: string, item: CartItem) {
  const itemId = sanitizeId(item.id);
  try {
    await setDoc(doc(db, 'users', uid, 'cart', itemId), {
      userId: uid,
      productId: sanitizeId(item.productId),
      titleAr: item.titleAr.slice(0, 160),
      titleEn: item.titleEn.slice(0, 160),
      price: Number(item.price),
      quantity: Math.min(99, Math.max(1, Number(item.quantity))),
      selectedColor: (item.selectedColor || '').slice(0, 60),
      selectedStorage: (item.selectedStorage || '').slice(0, 60),
      selectedRam: (item.selectedRam || '').slice(0, 60),
      imageKey: item.imageKey.slice(0, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/cart/${itemId}`);
  }
}

export async function removeUserCartItem(uid: string, itemId: string) {
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', sanitizeId(itemId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/cart/${itemId}`);
  }
}

export async function clearUserCart(uid: string) {
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'cart'), limit(50)));
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/cart`);
  }
}

export async function fetchUserWishlist(uid: string): Promise<string[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'wishlist'), limit(100)));
    return snap.docs.map((d) => d.data().productId as string);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/wishlist`);
  }
}

export async function setUserWishlistItem(uid: string, productId: string, add: boolean) {
  const safeId = sanitizeId(productId);
  const ref = doc(db, 'users', uid, 'wishlist', safeId);
  try {
    if (add) {
      await setDoc(ref, {
        userId: uid,
        productId: safeId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/wishlist/${safeId}`);
  }
}

export async function validateCouponCode(code: string): Promise<Coupon | null> {
  const safeCode = sanitizeId(code.toUpperCase());
  try {
    const snap = await getDoc(doc(db, 'coupons', safeCode));
    if (snap.exists()) {
      const data = snap.data() as Coupon;
      return data.active ? data : null;
    }
    const localMatch = SEED_COUPONS.find((c) => c.code === safeCode && c.active);
    return localMatch || null;
  } catch {
    const localMatch = SEED_COUPONS.find((c) => c.code === safeCode && c.active);
    return localMatch || null;
  }
}

export async function createOrderAtomic(
  uid: string,
  payload: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Order> {
  const orderId = sanitizeId(`ord-${payload.orderNumber}`);
  const trackingCode = sanitizeId(payload.trackingCode);
  const orderRef = doc(db, 'orders', orderId);
  const trackingRef = doc(db, 'orderTrackings', trackingCode);

  const batch = writeBatch(db);
  batch.set(orderRef, {
    ...payload,
    userId: uid,
    status: 'received',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(trackingRef, {
    orderNumber: payload.orderNumber,
    userId: uid,
    status: 'received',
    deliveryMethod: payload.deliveryMethod,
    timeline: payload.timeline,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return {
      ...payload,
      id: orderId,
      userId: uid,
      status: 'received',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function fetchUserOrders(uid: string): Promise<Order[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Order));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function trackOrderLookup(orderNumber: string, phone: string) {
  const code = buildTrackingCode(orderNumber, phone);
  try {
    const snap = await getDoc(doc(db, 'orderTrackings', code));
    if (!snap.exists()) return null;
    return snap.data() as {
      orderNumber: string;
      status: OrderStatus;
      deliveryMethod: 'home' | 'branch';
      timeline?: Order['timeline'];
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `orderTrackings/${code}`);
  }
}

export async function fetchProductReviews(productId: string): Promise<Review[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', sanitizeId(productId)),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Review));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function submitProductReview(
  uid: string,
  userName: string,
  productId: string,
  rating: number,
  comment: string
) {
  const id = sanitizeId(`rev-${productId}-${uid}-${Date.now()}`);
  try {
    await setDoc(doc(db, 'reviews', id), {
      productId: sanitizeId(productId),
      userId: uid,
      userName: userName.slice(0, 100),
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      comment: comment.trim().slice(0, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function submitServiceTicket(
  uid: string,
  ticket: Omit<ServiceTicket, 'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>
) {
  const id = sanitizeId(`tkt-${ticket.type}-${Date.now()}`);
  try {
    await setDoc(doc(db, 'supportTickets', id), {
      ...ticket,
      userId: uid,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `supportTickets/${id}`);
  }
}

export async function subscribeNewsletter(email: string, locale: Locale) {
  const id = sanitizeId(email.toLowerCase());
  try {
    await setDoc(doc(db, 'newsletter', id), {
      email: email.trim().slice(0, 160),
      locale,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `newsletter/${id}`);
  }
}

// --- Admin Operations ---

export async function checkIsAdminInFirestore(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function seedStorefrontToFirestore(): Promise<void> {
  const batch = writeBatch(db);

  SEED_PRODUCTS.forEach((p) => {
    batch.set(doc(db, 'products', sanitizeId(p.id)), {
      ...p,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  SEED_CATEGORIES.forEach((c) => {
    batch.set(doc(db, 'categories', sanitizeId(c.id)), c);
  });

  SEED_BRANDS.forEach((b) => {
    batch.set(doc(db, 'brands', sanitizeId(b.id)), b);
  });

  SEED_BANNERS.forEach((b) => {
    batch.set(doc(db, 'banners', sanitizeId(b.id)), b);
  });

  SEED_BRANCHES.forEach((b) => {
    batch.set(doc(db, 'branches', sanitizeId(b.id)), b);
  });

  SEED_FAQS.forEach((f) => {
    batch.set(doc(db, 'faqs', sanitizeId(f.id)), f);
  });

  SEED_INSTALLMENTS.forEach((i) => {
    batch.set(doc(db, 'installments', sanitizeId(i.id)), i);
  });

  SEED_COUPONS.forEach((c) => {
    batch.set(doc(db, 'coupons', sanitizeId(c.code)), c);
  });

  SEED_CMS_PAGES.forEach((pg) => {
    batch.set(doc(db, 'pages', sanitizeId(pg.slug)), {
      ...pg,
      updatedAt: serverTimestamp(),
    });
  });

  batch.set(doc(db, 'settings', 'global'), {
    ...DEFAULT_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedStorefrontToFirestore');
  }
}

export async function adminFetchAllOrders(): Promise<Order[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(60))
    );
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Order));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function adminFetchAllTickets(): Promise<ServiceTicket[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'supportTickets'), orderBy('createdAt', 'desc'), limit(60))
    );
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as ServiceTicket));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'supportTickets');
  }
}

export async function adminFetchAllCoupons(): Promise<Coupon[]> {
  try {
    const snap = await getDocs(query(collection(db, 'coupons'), limit(50)));
    return snap.empty ? SEED_COUPONS : snap.docs.map((d) => d.data() as Coupon);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'coupons');
  }
}

export async function adminUpdateOrderStatus(order: Order, nextStatus: OrderStatus) {
  const noteMap: Record<OrderStatus, { ar: string; en: string }> = {
    received: { ar: 'تم استلام الطلب', en: 'Order received' },
    confirmed: { ar: 'تم تأكيد الطلب من الإدارة', en: 'Order confirmed by store team' },
    preparing: { ar: 'جاري تجهيز وتغليف الشحنة', en: 'Preparing & packing shipment' },
    shipped: { ar: 'تم شحن الطلب مع شركة التوصيل', en: 'Dispatched with courier' },
    out_for_delivery: { ar: 'المندوب في طريقه للتسليم', en: 'Out for delivery' },
    delivered: { ar: 'تم تسليم الطلب بنجاح', en: 'Delivered successfully' },
    cancelled: { ar: 'تم إلغاء الطلب', en: 'Order cancelled' },
  };
  const updatedTimeline = [
    ...(order.timeline || []),
    {
      status: nextStatus,
      timestamp: new Date().toISOString(),
      noteAr: noteMap[nextStatus].ar,
      noteEn: noteMap[nextStatus].en,
    },
  ];
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', order.id), {
    status: nextStatus,
    timeline: updatedTimeline,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'orderTrackings', order.trackingCode), {
    status: nextStatus,
    timeline: updatedTimeline,
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
  }
}

export async function adminSaveProduct(product: Product, isNew: boolean) {
  const id = sanitizeId(product.id);
  const payload = {
    ...product,
    id,
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'products', id), payload);
    } else {
      await setDoc(doc(db, 'products', id), payload, { merge: true });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
  }
}

export async function adminDeleteDoc(collectionName: string, docId: string) {
  try {
    await deleteDoc(doc(db, collectionName, sanitizeId(docId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${docId}`);
  }
}

export async function adminSaveBanner(banner: Banner) {
  const id = sanitizeId(banner.id);
  try {
    await setDoc(doc(db, 'banners', id), { ...banner, id });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `banners/${id}`);
  }
}

export async function adminSaveBranch(branch: Branch) {
  const id = sanitizeId(branch.id);
  try {
    await setDoc(doc(db, 'branches', id), { ...branch, id });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `branches/${id}`);
  }
}

export async function adminSaveCoupon(coupon: Coupon) {
  const code = sanitizeId(coupon.code.toUpperCase());
  try {
    await setDoc(doc(db, 'coupons', code), { ...coupon, code });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `coupons/${code}`);
  }
}

export async function adminSaveInstallment(plan: InstallmentPlan) {
  const id = sanitizeId(plan.id);
  try {
    await setDoc(doc(db, 'installments', id), { ...plan, id });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `installments/${id}`);
  }
}

export async function adminSaveSettings(settings: StoreSettings) {
  try {
    await setDoc(doc(db, 'settings', 'global'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/global');
  }
}

export async function adminSaveCategory(category: Category) {
  const id = sanitizeId(category.id);
  try {
    await setDoc(doc(db, 'categories', id), { ...category, id });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${id}`);
  }
}

export async function adminSaveBrand(brand: Brand) {
  const id = sanitizeId(brand.id);
  try {
    await setDoc(doc(db, 'brands', id), { ...brand, id });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `brands/${id}`);
  }
}

export async function adminSaveFAQ(faq: FAQItem) {
  const id = sanitizeId(faq.id);
  try {
    await setDoc(doc(db, 'faqs', id), { ...faq, id });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `faqs/${id}`);
  }
}

export async function adminUpdateTicketStatus(ticketId: string, status: ServiceTicket['status']) {
  try {
    await updateDoc(doc(db, 'supportTickets', sanitizeId(ticketId)), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `supportTickets/${ticketId}`);
  }
}
