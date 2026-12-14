# Star Men's Park — E-Commerce Platform

An end-to-end menswear e-commerce web application featuring **HTML, CSS, JavaScript**, a **Python REST backend**, **SQLite relational database**, and **Razorpay API** integration for secure UPI, Card, and NetBanking payments.

## Key Features
- **Product Browsing & Quick View:** Browse menswear across Shirts, Trousers, Blazers, Ethnic, Footwear, and Accessories with live search, price sorting, and a Product Quick-View modal.
- **User Authentication:** Secure registration and login with PBKDF2-SHA256 password hashing and session tokens.
- **Persistent Cart, Wishlist & Coupons:** Add/remove wishlist items, manage cart quantities & sizes in SQL, and apply promo codes (`STAR10` for 10% off, `WELCOME200` for ₹200 off).
- **Razorpay Payment Integration:**
  - Supports live **Razorpay Test Mode** keys (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) via Razorpay Orders REST API and HMAC-SHA256 signature verification.
  - Includes a built-in **Razorpay Test Checkout Simulator** so the full payment flow (UPI / Card / NetBanking) works out-of-the-box without external credentials.
- **Order History & Stock Management:** Atomic order creation, payment capture, and automatic inventory stock deduction.
- **Live SQL Analytics:** Real-time SQL aggregation dashboard for total revenue, paid orders, top-selling products, payment method breakdown, and low-stock alerts.

## Project Structure
```text
star-mens-park/
├── sql/
│   ├── schema.sql          # Relational SQL schema (8 tables with foreign keys)
│   ├── seed.sql            # 12 menswear catalog items
│   └── queries.sql         # Analytical SQL queries
├── public/
│   ├── index.html          # Storefront UI, Cart/Wishlist drawers, Checkout & Analytics modals
│   ├── css/style.css       # Responsive styling
│   ├── js/app.js           # Client-side state, API calls, Razorpay checkout flow
│   └── images/             # Product SVG illustrations
├── server.py               # Python HTTP server + SQLite + Razorpay API
├── .env.example
└── README.md
```

## Quick Start (Zero External Dependencies)
1. Ensure **Python 3.10+** is installed.
2. Run the server:
   ```bash
   python server.py
   ```
3. Open **http://127.0.0.1:8000** in your browser.
4. Click **Try Demo Account** (`arjun@starmenspark.in` / `Demo@123`) or register a new account.

## Optional: Enable Live Razorpay Test Keys
Set environment variables before starting `server.py`:
```bash
set RAZORPAY_KEY_ID=rzp_test_your_key_id
set RAZORPAY_KEY_SECRET=your_razorpay_test_secret
python server.py
```
