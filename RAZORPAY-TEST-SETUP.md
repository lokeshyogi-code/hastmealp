# Razorpay Test Mode – Subscription Payments

Subscription page (`/subscription`) uses **Razorpay** in **test mode** so you can complete a plan purchase with test cards/UPI.

---

## Fix: "The route api/member/razorpay/create-order could not be found"

This happens when the **frontend proxies to a backend that doesn’t have the Razorpay routes** (e.g. production server not updated). Use your **local Laravel backend** for testing:

1. **Run the Laravel admin API locally** (from the `admin` folder):
   - **Option A:** `php artisan serve` → API at `http://localhost:8000`
   - **Option B:** XAMPP with a vhost or `http://localhost/admin` (use the base URL where your API is, e.g. `http://localhost` if API is at `http://localhost/api/...`)

2. **Point the Next.js app to that API**  
   In **Hastmelap.com**, create or edit `.env.local` and set:
   ```env
   NEXT_PUBLIC_API_BASE=http://localhost:8000
   ```
   Use the **origin only** (no path), e.g. `http://localhost:8000` if you use `php artisan serve`.

3. **Restart the Next.js dev server** (e.g. `npm run dev`) so the new env is picked up.

4. Ensure **Laravel `.env`** has Razorpay test keys (see below). Then try **Buy Gold (Razorpay)** again.

---

## 1. Get Razorpay test keys

1. Sign up / log in at [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Switch to **Test Mode** (toggle in the dashboard).
3. Go to **Settings → API Keys** and generate **Key 1** and **Key 2** (if not already created).
4. You get:
   - **Key ID** (e.g. `rzp_test_xxxx`)
   - **Key Secret** (e.g. `xxxx`)

## 2. Backend (Laravel admin)

In the **admin** project `.env` set:

```env
RAZORPAY_KEY="rzp_test_xxxxxxxx"
RAZORPAY_SECRET="your_test_secret_here"
```

Use your **test** Key ID and Key Secret. Restart the Laravel app / web server if needed.

## 3. Frontend (Hastmelap.com)

The frontend gets `key_id` from the backend when creating an order, so you **do not** need to put Razorpay keys in the Next.js `.env`.  
Just ensure the app can call:

- `POST /api/member/razorpay/create-order`
- `POST /api/member/razorpay/verify-payment`

with a valid auth token (user logged in).

## 4. Test payment details (Razorpay test mode)

Use these only in **test mode**:

- **Card:** `4111 1111 1111 1111`
- **Expiry:** any future date (e.g. 12/25)
- **CVV:** any 3 digits (e.g. 123)
- **OTP / 3DS:** use `1234` when prompted

Or use **UPI:** `success@razorpay` for a successful test payment.

More: [Razorpay test cards & UPI](https://razorpay.com/docs/payments/payments/test-card-details/).

## 5. Flow

1. User opens `/subscription`, clicks **Buy Gold (Razorpay)**.
2. Backend creates a Razorpay order and returns `order_id` and `key_id`.
3. Razorpay Checkout opens; user pays with test card/UPI.
4. On success, frontend calls verify-payment; backend captures payment and activates the Gold package.
5. User is redirected to `/my-account?tab=subscription`.

## 6. Going live

Replace test keys with **live** Key ID and Key Secret in the admin `.env`. No code change needed; only key values change.
