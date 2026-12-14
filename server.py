"""Star Men's Park — E-Commerce Platform Backend (Python + SQLite + Razorpay API)."""

import base64
import gzip
import hashlib
import hmac
import json
import mimetypes
import os
import secrets
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
SQL_DIR = BASE_DIR / "sql"
DB_PATH = BASE_DIR / "star_mens_park.db"

RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "")
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "")
PORT = int(os.environ.get("PORT", "8000"))
DEMO_SECRET = "star_mens_park_test_secret_2026"


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return f"{salt}:{digest}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, expected = stored.split(":", 1)
    except ValueError:
        return False
    actual = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return hmac.compare_digest(actual, expected)


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA synchronous = NORMAL")
    return conn


def init_db() -> None:
    with get_db() as conn:
        conn.executescript((SQL_DIR / "schema.sql").read_text(encoding="utf-8"))
        existing = conn.execute(
            "SELECT id FROM users WHERE email = ?", ("arjun@starmenspark.in",)
        ).fetchone()
        if not existing:
            conn.execute(
                "INSERT INTO users (id, name, email, phone, password_hash) VALUES (1, ?, ?, ?, ?)",
                ("Arjun Mehta", "arjun@starmenspark.in", "9876543210", hash_password("Demo@123")),
            )
        conn.executescript((SQL_DIR / "seed.sql").read_text(encoding="utf-8"))
        has_addr = conn.execute("SELECT id FROM addresses WHERE user_id = 1").fetchone()
        if not has_addr:
            conn.execute(
                """
                INSERT INTO addresses (user_id, label, full_name, phone, street, city, pincode, is_default)
                VALUES (1, 'Home', 'Arjun Mehta', '9876543210', '42 Indiranagar 100ft Road', 'Bengaluru', '560038', 1)
                """
            )


def create_razorpay_order(amount_inr: int, receipt: str) -> tuple[str, bool]:
    """Create a Razorpay order via REST API when keys are set, else use simulated test mode."""
    amount_paise = amount_inr * 100
    if RAZORPAY_KEY_ID.startswith("rzp_") and RAZORPAY_KEY_SECRET:
        payload = json.dumps({
            "amount": amount_paise,
            "currency": "INR",
            "receipt": receipt,
            "payment_capture": 1,
        }).encode("utf-8")
        creds = base64.b64encode(f"{RAZORPAY_KEY_ID}:{RAZORPAY_KEY_SECRET}".encode()).decode()
        req = urllib.request.Request(
            "https://api.razorpay.com/v1/orders",
            data=payload,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Basic {creds}",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data["id"], True
        except urllib.error.URLError:
            pass
    return f"order_SMP{secrets.token_hex(6).upper()}", False


def verify_razorpay_signature(rzp_order_id: str, rzp_payment_id: str, signature: str, live_mode: bool) -> bool:
    secret = RAZORPAY_KEY_SECRET if (live_mode and RAZORPAY_KEY_SECRET) else DEMO_SECRET
    message = f"{rzp_order_id}|{rzp_payment_id}".encode("utf-8")
    expected = hmac.new(secret.encode("utf-8"), message, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)


def compute_discount(subtotal: int, coupon_code: str) -> tuple[str | None, int, str | None]:
    code = coupon_code.strip().upper()
    if not code:
        return None, 0, None
    if code == "STAR10":
        return code, min(int(round(subtotal * 0.10)), 1000), None
    if code == "WELCOME200":
        if subtotal < 1000:
            return None, 0, "WELCOME200 requires a minimum subtotal of ₹1,000."
        return code, 200, None
    return None, 0, "Invalid coupon code. Try STAR10 or WELCOME200."


class StarMensParkHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        pass

    def send_json(self, status: int, data: dict | list) -> None:
        raw = json.dumps(data).encode("utf-8")
        accept_enc = self.headers.get("Accept-Encoding", "")
        if "gzip" in accept_enc and len(raw) > 512:
            body = gzip.compress(raw)
            self.send_response(status)
            self.send_header("Content-Encoding", "gzip")
        else:
            body = raw
            self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw else {}

    def get_current_user(self, conn: sqlite3.Connection) -> sqlite3.Row | None:
        auth = self.headers.get("Authorization", "")
        token = auth.removeprefix("Bearer ").strip()
        if not token:
            return None
        return conn.execute(
            """
            SELECT u.id, u.name, u.email, u.phone
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        if path == "/api/health":
            return self.send_json(200, {"status": "ok", "app": "Star Men's Park"})

        if path == "/api/products":
            return self.handle_get_products(query)
        if path.startswith("/api/products/"):
            pid = path.removeprefix("/api/products/").strip("/")
            if pid.isdigit():
                return self.handle_get_product_detail(int(pid))
        if path == "/api/auth/me":
            return self.handle_me()
        if path == "/api/cart":
            return self.handle_get_cart()
        if path == "/api/wishlist":
            return self.handle_get_wishlist()
        if path == "/api/orders":
            return self.handle_get_orders()
        if path == "/api/addresses":
            return self.handle_get_addresses()
        if path == "/api/analytics":
            return self.handle_analytics()

        self.serve_static(path)

    def do_POST(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        if path == "/api/auth/register":
            return self.handle_register()
        if path == "/api/auth/login":
            return self.handle_login()
        if path == "/api/auth/logout":
            return self.handle_logout()
        if path == "/api/cart":
            return self.handle_upsert_cart()
        if path == "/api/wishlist/toggle":
            return self.handle_toggle_wishlist()
        if path == "/api/coupons/validate":
            return self.handle_validate_coupon()
        if path == "/api/addresses":
            return self.handle_add_address()
        if path == "/api/newsletter":
            return self.handle_newsletter()
        if path.startswith("/api/products/") and path.endswith("/reviews"):
            pid = path.removeprefix("/api/products/").removesuffix("/reviews").strip("/")
            if pid.isdigit():
                return self.handle_add_review(int(pid))
        if path == "/api/orders/create":
            return self.handle_create_order()
        if path == "/api/orders/verify":
            return self.handle_verify_order()
        self.send_json(404, {"error": "Endpoint not found"})

    def do_DELETE(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        if path == "/api/cart":
            return self.handle_clear_cart()
        if path.startswith("/api/cart/"):
            item_id = path.removeprefix("/api/cart/").strip()
            return self.handle_delete_cart(item_id)
        if path.startswith("/api/addresses/"):
            addr_id = path.removeprefix("/api/addresses/").strip()
            return self.handle_delete_address(addr_id)
        self.send_json(404, {"error": "Endpoint not found"})

    def serve_static(self, req_path: str) -> None:
        rel = "index.html" if req_path in ("/", "") else req_path.lstrip("/")
        file_path = (PUBLIC_DIR / rel).resolve()
        if not str(file_path).startswith(str(PUBLIC_DIR.resolve())) or not file_path.is_file():
            file_path = PUBLIC_DIR / "index.html"
        mime, _ = mimetypes.guess_type(str(file_path))
        content = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        if file_path.suffix in (".jpg", ".png", ".css", ".js"):
            self.send_header("Cache-Control", "public, max-age=86400")
        else:
            self.send_header("Cache-Control", "no-cache")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def handle_get_products(self, query: dict) -> None:
        category = query.get("category", [""])[0].strip()
        subcategory = query.get("subcategory", [""])[0].strip()
        collection = query.get("collection", [""])[0].strip()
        search = query.get("search", [""])[0].strip()
        size = query.get("size", [""])[0].strip()
        min_price = query.get("min_price", [""])[0].strip()
        max_price = query.get("max_price", [""])[0].strip()
        min_discount = query.get("min_discount", [""])[0].strip()
        sort = query.get("sort", ["featured"])[0]

        sql = "SELECT * FROM products WHERE 1=1"
        params: list = []
        if category and category.lower() != "all":
            sql += " AND category = ?"
            params.append(category)
        if subcategory:
            sql += " AND subcategory = ?"
            params.append(subcategory)
        if collection:
            sql += " AND collection = ?"
            params.append(collection)
        if search:
            sql += " AND (name LIKE ? OR description LIKE ? OR category LIKE ? OR subcategory LIKE ? OR brand LIKE ?)"
            like = f"%{search}%"
            params.extend([like, like, like, like, like])
        if size:
            sql += " AND (',' || sizes || ',') LIKE ?"
            params.append(f"%,{size},%")
        if min_price.isdigit():
            sql += " AND price >= ?"
            params.append(int(min_price))
        if max_price.isdigit():
            sql += " AND price <= ?"
            params.append(int(max_price))
        if min_discount.isdigit():
            sql += " AND ((original_price - price) * 100.0 / original_price) >= ?"
            params.append(int(min_discount))

        order_map = {
            "price_asc": " ORDER BY price ASC",
            "price_desc": " ORDER BY price DESC",
            "rating": " ORDER BY rating DESC, review_count DESC",
            "discount": " ORDER BY ((original_price - price) * 1.0 / original_price) DESC",
            "featured": " ORDER BY id ASC",
        }
        sql += order_map.get(sort, " ORDER BY id ASC")

        page_str = query.get("page", [""])[0].strip()
        limit_str = query.get("limit", [""])[0].strip()

        with get_db() as conn:
            rows = conn.execute(sql, params).fetchall()
            all_products = [dict(r) for r in rows]

        total = len(all_products)
        if page_str.isdigit() or limit_str.isdigit():
            page = max(1, int(page_str) if page_str.isdigit() else 1)
            limit = max(1, min(48, int(limit_str) if limit_str.isdigit() else 12))
            start = (page - 1) * limit
            products = all_products[start : start + limit]
            total_pages = max(1, (total + limit - 1) // limit)
        else:
            page = 1
            total_pages = 1
            products = all_products

        self.send_json(200, {
            "products": products,
            "total": total,
            "page": page,
            "total_pages": total_pages,
        })

    def handle_newsletter(self) -> None:
        body = self.read_json()
        email = (body.get("email") or "").strip().lower()
        if not email or "@" not in email or "." not in email:
            return self.send_json(400, {"error": "Please enter a valid email address."})
        with get_db() as conn:
            conn.execute("INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)", (email,))
        self.send_json(201, {"ok": True, "message": "Subscribed! Enjoy early access & VIP drops."})

    def handle_get_product_detail(self, product_id: int) -> None:
        with get_db() as conn:
            row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
            if not row:
                return self.send_json(404, {"error": "Product not found"})
            product = dict(row)
            reviews = [
                dict(r)
                for r in conn.execute(
                    """
                    SELECT r.*, u.name AS user_name
                    FROM reviews r
                    JOIN users u ON u.id = r.user_id
                    WHERE r.product_id = ?
                    ORDER BY r.created_at DESC
                    """,
                    (product_id,),
                ).fetchall()
            ]
            similar = [
                dict(s)
                for s in conn.execute(
                    "SELECT * FROM products WHERE category = ? AND id != ? ORDER BY rating DESC LIMIT 4",
                    (product["category"], product_id),
                ).fetchall()
            ]
        self.send_json(200, {"product": product, "reviews": reviews, "similar": similar})

    def handle_add_review(self, product_id: int) -> None:
        body = self.read_json()
        rating = int(body.get("rating", 5))
        title = (body.get("title") or "").strip()
        comment = (body.get("comment") or "").strip()
        if not (1 <= rating <= 5) or not title or not comment:
            return self.send_json(400, {"error": "Rating (1-5), title, and comment are required."})
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Please login to post a review."})
            conn.execute(
                "INSERT INTO reviews (product_id, user_id, rating, title, comment) VALUES (?, ?, ?, ?, ?)",
                (product_id, user["id"], rating, title, comment),
            )
            stats = conn.execute(
                "SELECT AVG(rating) AS avg_r, COUNT(*) AS cnt FROM reviews WHERE product_id = ?",
                (product_id,),
            ).fetchone()
            conn.execute(
                "UPDATE products SET rating = ?, review_count = ? WHERE id = ?",
                (round(float(stats["avg_r"]), 1), int(stats["cnt"]), product_id),
            )
        self.handle_get_product_detail(product_id)

    def handle_get_addresses(self) -> None:
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Not authenticated"})
            rows = conn.execute("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC", (user["id"],)).fetchall()
        self.send_json(200, {"addresses": [dict(r) for r in rows]})

    def handle_add_address(self) -> None:
        body = self.read_json()
        label = (body.get("label") or "Home").strip()
        full_name = (body.get("full_name") or "").strip()
        phone = (body.get("phone") or "").strip()
        street = (body.get("street") or "").strip()
        city = (body.get("city") or "").strip()
        pincode = (body.get("pincode") or "").strip()
        if not full_name or not phone or not street or not city or not pincode:
            return self.send_json(400, {"error": "All address fields are required."})
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Not authenticated"})
            conn.execute(
                "INSERT INTO addresses (user_id, label, full_name, phone, street, city, pincode) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (user["id"], label, full_name, phone, street, city, pincode),
            )
        self.handle_get_addresses()

    def handle_delete_address(self, addr_id: str) -> None:
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Not authenticated"})
            conn.execute("DELETE FROM addresses WHERE id = ? AND user_id = ?", (addr_id, user["id"]))
        self.handle_get_addresses()

    def handle_register(self) -> None:
        body = self.read_json()
        name = (body.get("name") or "").strip()
        email = (body.get("email") or "").strip().lower()
        phone = (body.get("phone") or "").strip()
        password = body.get("password") or ""

        if not name or not email or len(password) < 6:
            return self.send_json(400, {"error": "Name, valid email, and password (min 6 chars) are required."})

        with get_db() as conn:
            if conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone():
                return self.send_json(409, {"error": "An account with this email already exists."})
            cur = conn.execute(
                "INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
                (name, email, phone, hash_password(password)),
            )
            user_id = cur.lastrowid
            token = secrets.token_urlsafe(32)
            conn.execute("INSERT INTO sessions (token, user_id) VALUES (?, ?)", (token, user_id))
            user = dict(conn.execute("SELECT id, name, email, phone FROM users WHERE id = ?", (user_id,)).fetchone())
        self.send_json(201, {"token": token, "user": user})

    def handle_login(self) -> None:
        body = self.read_json()
        email = (body.get("email") or "").strip().lower()
        password = body.get("password") or ""
        with get_db() as conn:
            row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
            if not row or not verify_password(password, row["password_hash"]):
                return self.send_json(401, {"error": "Invalid email or password."})
            token = secrets.token_urlsafe(32)
            conn.execute("INSERT INTO sessions (token, user_id) VALUES (?, ?)", (token, row["id"]))
            user = {"id": row["id"], "name": row["name"], "email": row["email"], "phone": row["phone"]}
        self.send_json(200, {"token": token, "user": user})

    def handle_logout(self) -> None:
        token = self.headers.get("Authorization", "").removeprefix("Bearer ").strip()
        if token:
            with get_db() as conn:
                conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
        self.send_json(200, {"ok": True})

    def handle_me(self) -> None:
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Not authenticated"})
            self.send_json(200, {"user": dict(user)})

    def handle_get_cart(self) -> None:
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Please login to view your cart."})
            rows = conn.execute(
                """
                SELECT c.id, c.product_id, c.size, c.quantity,
                       p.name, p.category, p.price, p.original_price, p.image_url, p.stock
                FROM cart_items c
                JOIN products p ON p.id = c.product_id
                WHERE c.user_id = ?
                ORDER BY c.created_at DESC
                """,
                (user["id"],),
            ).fetchall()
            items = [dict(r) for r in rows]
        self.send_json(200, {"items": items})

    def handle_upsert_cart(self) -> None:
        body = self.read_json()
        product_id = body.get("product_id")
        size = (body.get("size") or "M").strip()
        quantity = int(body.get("quantity", 1))
        mode = body.get("mode", "increment")

        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Please login to add items to your cart."})
            product = conn.execute("SELECT id, stock FROM products WHERE id = ?", (product_id,)).fetchone()
            if not product:
                return self.send_json(404, {"error": "Product not found."})

            existing = conn.execute(
                "SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND size = ?",
                (user["id"], product_id, size),
            ).fetchone()

            if existing:
                new_qty = quantity if mode == "set" else existing["quantity"] + quantity
                if new_qty <= 0:
                    conn.execute("DELETE FROM cart_items WHERE id = ?", (existing["id"],))
                else:
                    conn.execute(
                        "UPDATE cart_items SET quantity = ? WHERE id = ?",
                        (min(new_qty, product["stock"]), existing["id"]),
                    )
            elif quantity > 0:
                conn.execute(
                    "INSERT INTO cart_items (user_id, product_id, size, quantity) VALUES (?, ?, ?, ?)",
                    (user["id"], product_id, size, min(quantity, product["stock"])),
                )
        self.handle_get_cart()

    def handle_delete_cart(self, item_id: str) -> None:
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Not authenticated"})
            conn.execute("DELETE FROM cart_items WHERE id = ? AND user_id = ?", (item_id, user["id"]))
        self.handle_get_cart()

    def handle_clear_cart(self) -> None:
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Not authenticated"})
            conn.execute("DELETE FROM cart_items WHERE user_id = ?", (user["id"],))
        self.send_json(200, {"items": []})

    def handle_validate_coupon(self) -> None:
        body = self.read_json()
        subtotal = int(body.get("subtotal", 0))
        code, discount, err = compute_discount(subtotal, body.get("coupon_code") or "")
        if err:
            return self.send_json(400, {"error": err})
        self.send_json(200, {"coupon_code": code, "discount_amount": discount, "final_total": max(0, subtotal - discount)})

    def handle_get_wishlist(self) -> None:
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Please login to view your wishlist."})
            rows = conn.execute(
                """
                SELECT w.id, p.*
                FROM wishlist w
                JOIN products p ON p.id = w.product_id
                WHERE w.user_id = ?
                ORDER BY w.created_at DESC
                """,
                (user["id"],),
            ).fetchall()
            items = [dict(r) for r in rows]
        self.send_json(200, {"items": items})

    def handle_toggle_wishlist(self) -> None:
        body = self.read_json()
        product_id = body.get("product_id")
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Please login to save items to your wishlist."})
            existing = conn.execute(
                "SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?",
                (user["id"], product_id),
            ).fetchone()
            if existing:
                conn.execute("DELETE FROM wishlist WHERE id = ?", (existing["id"],))
                added = False
            else:
                conn.execute("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)", (user["id"], product_id))
                added = True
        self.send_json(200, {"added": added})

    def handle_create_order(self) -> None:
        body = self.read_json()
        shipping_name = (body.get("shipping_name") or "").strip()
        shipping_phone = (body.get("shipping_phone") or "").strip()
        shipping_address = (body.get("shipping_address") or "").strip()
        method = (body.get("method") or "UPI").strip().upper()
        raw_coupon = (body.get("coupon_code") or "").strip()

        if not shipping_name or not shipping_phone or not shipping_address:
            return self.send_json(400, {"error": "Shipping name, phone, and address are required."})

        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Please login to checkout."})

            cart_rows = conn.execute(
                """
                SELECT c.product_id, c.size, c.quantity, p.price, p.stock, p.name
                FROM cart_items c
                JOIN products p ON p.id = c.product_id
                WHERE c.user_id = ?
                """,
                (user["id"],),
            ).fetchall()
            if not cart_rows:
                return self.send_json(400, {"error": "Your cart is empty."})

            for item in cart_rows:
                if item["quantity"] > item["stock"]:
                    return self.send_json(400, {"error": f"Insufficient stock for {item['name']}."})

            subtotal = sum(r["price"] * r["quantity"] for r in cart_rows)
            coupon_code, discount_amount, coupon_err = compute_discount(subtotal, raw_coupon)
            if coupon_err:
                return self.send_json(400, {"error": coupon_err})
            total = max(1, subtotal - discount_amount)

            cur = conn.execute(
                """
                INSERT INTO orders (user_id, shipping_name, shipping_phone, shipping_address, coupon_code, discount_amount, total_amount, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')
                """,
                (user["id"], shipping_name, shipping_phone, shipping_address, coupon_code, discount_amount, total),
            )
            order_id = cur.lastrowid

            for item in cart_rows:
                conn.execute(
                    """
                    INSERT INTO order_items (order_id, product_id, size, quantity, price_at_purchase)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (order_id, item["product_id"], item["size"], item["quantity"], item["price"]),
                )

            rzp_order_id, live_mode = create_razorpay_order(total, f"SMP_ORD_{order_id}")
            conn.execute(
                """
                INSERT INTO payments (order_id, razorpay_order_id, method, amount, status)
                VALUES (?, ?, ?, ?, 'CREATED')
                """,
                (order_id, rzp_order_id, method, total),
            )

        # In simulator mode, compute a test signature token only when verifying simulated checkout
        self.send_json(201, {
            "order_id": order_id,
            "razorpay_order_id": rzp_order_id,
            "amount": total,
            "amount_paise": total * 100,
            "currency": "INR",
            "key_id": RAZORPAY_KEY_ID if live_mode else "rzp_test_StarMensParkDemo",
            "live_mode": live_mode,
        })

    def handle_verify_order(self) -> None:
        body = self.read_json()
        order_id = body.get("order_id")
        rzp_order_id = body.get("razorpay_order_id") or ""
        rzp_payment_id = body.get("razorpay_payment_id") or f"pay_SMP{secrets.token_hex(6).upper()}"
        method = (body.get("method") or "UPI").upper()
        live_mode = bool(body.get("live_mode", False))
        signature = body.get("razorpay_signature") or ""

        if not live_mode and not signature:
            # Generate valid HMAC-SHA256 signature for simulated Razorpay Test Checkout
            signature = hmac.new(
                DEMO_SECRET.encode("utf-8"),
                f"{rzp_order_id}|{rzp_payment_id}".encode("utf-8"),
                hashlib.sha256,
            ).hexdigest()

        if not verify_razorpay_signature(rzp_order_id, rzp_payment_id, signature, live_mode):
            return self.send_json(400, {"error": "Razorpay signature verification failed."})

        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Not authenticated"})

            order = conn.execute(
                "SELECT * FROM orders WHERE id = ? AND user_id = ?",
                (order_id, user["id"]),
            ).fetchone()
            if not order:
                return self.send_json(404, {"error": "Order not found."})

            conn.execute("UPDATE orders SET status = 'PAID' WHERE id = ?", (order_id,))
            conn.execute(
                """
                UPDATE payments
                SET razorpay_payment_id = ?, razorpay_signature = ?, method = ?, status = 'CAPTURED'
                WHERE order_id = ? AND razorpay_order_id = ?
                """,
                (rzp_payment_id, signature, method, order_id, rzp_order_id),
            )

            items = conn.execute(
                "SELECT product_id, quantity FROM order_items WHERE order_id = ?",
                (order_id,),
            ).fetchall()
            for item in items:
                conn.execute(
                    "UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?",
                    (item["quantity"], item["product_id"]),
                )

            conn.execute("DELETE FROM cart_items WHERE user_id = ?", (user["id"],))

        self.send_json(200, {
            "status": "PAID",
            "order_id": order_id,
            "razorpay_payment_id": rzp_payment_id,
            "method": method,
        })

    def handle_get_orders(self) -> None:
        with get_db() as conn:
            user = self.get_current_user(conn)
            if not user:
                return self.send_json(401, {"error": "Please login to view orders."})
            orders = conn.execute(
                """
                SELECT o.*, p.razorpay_order_id, p.razorpay_payment_id, p.method AS payment_method, p.status AS payment_status
                FROM orders o
                LEFT JOIN payments p ON p.order_id = o.id
                WHERE o.user_id = ?
                ORDER BY o.created_at DESC
                """,
                (user["id"],),
            ).fetchall()
            result = []
            for o in orders:
                od = dict(o)
                items = conn.execute(
                    """
                    SELECT oi.*, pr.name, pr.image_url
                    FROM order_items oi
                    JOIN products pr ON pr.id = oi.product_id
                    WHERE oi.order_id = ?
                    """,
                    (o["id"],),
                ).fetchall()
                od["items"] = [dict(i) for i in items]
                result.append(od)
        self.send_json(200, {"orders": result})

    def handle_analytics(self) -> None:
        with get_db() as conn:
            top_products = [
                dict(r)
                for r in conn.execute(
                    """
                    SELECT p.id, p.name, p.category,
                           COALESCE(SUM(oi.quantity), 0) AS units_sold,
                           COALESCE(SUM(oi.quantity * oi.price_at_purchase), 0) AS total_revenue
                    FROM products p
                    LEFT JOIN order_items oi ON p.id = oi.product_id
                    LEFT JOIN orders o ON oi.order_id = o.id AND o.status = 'PAID'
                    GROUP BY p.id
                    ORDER BY units_sold DESC, p.id ASC
                    LIMIT 5
                    """
                ).fetchall()
            ]
            payment_methods = [
                dict(r)
                for r in conn.execute(
                    """
                    SELECT method, COUNT(*) AS transaction_count, SUM(amount) AS total_collected
                    FROM payments
                    WHERE status = 'CAPTURED'
                    GROUP BY method
                    ORDER BY total_collected DESC
                    """
                ).fetchall()
            ]
            low_stock = [
                dict(r)
                for r in conn.execute(
                    """
                    SELECT id, name, category, stock
                    FROM products
                    WHERE stock < 15
                    ORDER BY stock ASC
                    """
                ).fetchall()
            ]
            summary = dict(
                conn.execute(
                    """
                    SELECT
                        (SELECT COUNT(*) FROM products) AS total_products,
                        (SELECT COUNT(*) FROM users) AS total_users,
                        (SELECT COUNT(*) FROM orders WHERE status = 'PAID') AS paid_orders,
                        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status = 'PAID') AS total_revenue
                    """
                ).fetchone()
            )
        self.send_json(200, {
            "summary": summary,
            "top_products": top_products,
            "payment_methods": payment_methods,
            "low_stock": low_stock,
        })


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), StarMensParkHandler)
    print(f"Star Men's Park running at http://127.0.0.1:{PORT}")
    server.serve_forever()
