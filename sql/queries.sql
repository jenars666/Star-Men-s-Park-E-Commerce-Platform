-- Star Men's Park — Analytical & Operational SQL Queries

-- 1. Top-selling products by units sold and total revenue
SELECT
    p.id,
    p.name,
    p.category,
    COALESCE(SUM(oi.quantity), 0) AS units_sold,
    COALESCE(SUM(oi.quantity * oi.price_at_purchase), 0) AS total_revenue
FROM products p
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id AND o.status = 'PAID'
GROUP BY p.id
ORDER BY units_sold DESC, total_revenue DESC;

-- 2. Revenue breakdown by payment method (UPI, CARD, NETBANKING)
SELECT
    method,
    COUNT(*) AS transaction_count,
    SUM(amount) AS total_collected
FROM payments
WHERE status = 'CAPTURED'
GROUP BY method
ORDER BY total_collected DESC;

-- 3. Customer order summary with item count
SELECT
    u.name AS customer_name,
    u.email,
    COUNT(DISTINCT o.id) AS total_orders,
    COALESCE(SUM(o.total_amount), 0) AS lifetime_spend
FROM users u
LEFT JOIN orders o ON u.id = o.user_id AND o.status = 'PAID'
GROUP BY u.id
ORDER BY lifetime_spend DESC;

-- 4. Low stock inventory alert (products with stock < 15)
SELECT id, name, category, stock
FROM products
WHERE stock < 15
ORDER BY stock ASC;
