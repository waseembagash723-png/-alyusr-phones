# Security Specification — TECH STORE Firestore Rules

## 1. Data Invariants
1. A user profile, private PII record, address, cart item, or wishlist item under `/users/{userId}` can only be read or modified by that exact authenticated verified owner (`request.auth.uid == userId`) or an authorized store admin.
2. Admin privileges are verified strictly against `/admins/{request.auth.uid}` or the bootstrapped verified owner email (`english775128519@gmail.com` with `request.auth.token.email_verified == true`), never from client-supplied claims or self-assigned profile fields.
3. Catalog collections (`products`, `categories`, `brands`, `banners`, `branches`, `faqs`, `installments`, `settings`, `pages`) are readable only when `active == true` (or by an admin) and writable exclusively by admins.
4. Customer `orders` enforce `userId == request.auth.uid`, valid status starting at `'received'`, server timestamp integrity (`createdAt == request.time`), and atomic creation of the non-PII `orderTrackings` record in the same batch (`existsAfter`).
5. `coupons` cannot be listed publicly (preventing scraping); customers validate a single known code via `get` on `/coupons/{couponCode}`.
6. `reviews` and `supportTickets` require authenticated verified users and bind `userId == request.auth.uid` on create.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unverified Admin Spoof**: Sign in with matching admin email where `email_verified == false` -> read `/orders` or write `/products/p1` -> DENIED.
2. **Self-Role Escalation**: Authenticated non-admin attempts to write `/admins/{uid}` with `role: "super_admin"` -> DENIED.
3. **Shadow Field Injection on Order**: Authenticated user creates `/orders/o1` with extra ghost field `isPaidByAdmin: true` -> DENIED.
4. **Identity Spoofing on Order**: Authenticated user A creates `/orders/o2` with `userId: "userB"` -> DENIED.
5. **Client Timestamp Tampering**: User creates `/orders/o3` with backdated `createdAt` (`!= request.time`) -> DENIED.
6. **Direct Order Status Jump**: Customer attempts to update `/orders/o1` `status` from `'received'` to `'delivered'` -> DENIED.
7. **PII Cross-User Read**: Authenticated user A attempts `get` on `/users/userB/private/info` -> DENIED.
8. **Coupon Scraping List**: Customer runs `list` query on `/coupons` -> DENIED.
9. **ID Poisoning**: Write to `/products/invalid id with spaces and 200 chars...` -> DENIED by `isValidId()`.
10. **Unbounded Array / Payload Exhaustion**: Write `/orders/o4` with 100 items or 5KB string in `customerName` -> DENIED.
11. **Terminal State Mutation**: Non-admin attempts to modify an order once `status == 'delivered'` or `'cancelled'` -> DENIED.
12. **Catalog Tampering by Customer**: Non-admin attempts to update `price: 1` on `/products/iphone-16-pro` -> DENIED.
