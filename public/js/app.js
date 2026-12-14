/* Star Men's Park — Frontend Application */

const state = {
  token: localStorage.getItem('smp_token') || '',
  user: null,
  products: [],
  cart: [],
  wishlist: [],
  category: 'All',
  search: '',
  sort: 'featured',
  authMode: 'login',
  pendingOrder: null,
  appliedCoupon: null,
  discountAmount: 0,
};

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2800);
}

async function api(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function openPanel(id) {
  $('backdrop').classList.add('open');
  $(id).classList.add('open');
}

function closeAllPanels() {
  $('backdrop').classList.remove('open');
  document.querySelectorAll('.drawer, .modal').forEach((el) => el.classList.remove('open'));
}

/* Auth */
async function restoreSession() {
  if (!state.token) {
    updateAuthUI();
    return;
  }
  try {
    const data = await api('/api/auth/me');
    state.user = data.user;
    await Promise.all([loadCart(), loadWishlist()]);
  } catch {
    state.token = '';
    localStorage.removeItem('smp_token');
    state.user = null;
  }
  updateAuthUI();
}

function updateAuthUI() {
  const btn = $('btnAuth');
  if (state.user) {
    btn.textContent = `${state.user.name.split(' ')[0]} (Logout)`;
  } else {
    btn.textContent = 'Login';
    state.cart = [];
    state.wishlist = [];
    renderCart();
    renderWishlist();
  }
}

function setAuthMode(mode) {
  state.authMode = mode;
  $('tabLogin').classList.toggle('active', mode === 'login');
  $('tabRegister').classList.toggle('active', mode === 'register');
  $('registerFields').classList.toggle('hidden', mode === 'login');
  $('authTitle').textContent = mode === 'login' ? 'Welcome Back' : 'Create Account';
  $('authSubmitBtn').textContent = mode === 'login' ? 'Login' : 'Register';
}

/* Products */
async function loadProducts() {
  const params = new URLSearchParams({
    category: state.category,
    search: state.search,
    sort: state.sort,
  });
  const data = await api(`/api/products?${params.toString()}`);
  state.products = data.products;
  renderProducts();
}

function renderProducts() {
  const grid = $('productGrid');
  const wishIds = new Set(state.wishlist.map((w) => w.id));

  if (!state.products.length) {
    grid.innerHTML = '<p class="muted">No menswear items match your filter.</p>';
    return;
  }

  grid.innerHTML = state.products
    .map((p) => {
      const discount = Math.round(((p.original_price - p.price) / p.original_price) * 100);
      const sizes = p.sizes.split(',').map((s) => `<option value="${s}">${s}</option>`).join('');
      const wished = wishIds.has(p.id);
      return `
        <article class="product-card">
          <div class="product-img-wrap" onclick="openQuickView(${p.id})">
            <img src="${p.image_url}" alt="${p.name}" loading="lazy" />
            ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
            <button class="wish-btn ${wished ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist(${p.id})" title="Toggle Wishlist">
              ${wished ? '♥' : '♡'}
            </button>
          </div>
          <div class="product-body">
            <span class="product-cat">${p.category} • ${p.stock} in stock</span>
            <h3 class="product-title" onclick="openQuickView(${p.id})">${p.name}</h3>
            <p class="product-desc">${p.description}</p>
            <div class="price-row">
              <span class="price-now">₹${p.price.toLocaleString('en-IN')}</span>
              <span class="price-old">₹${p.original_price.toLocaleString('en-IN')}</span>
              <span class="discount">${discount}% OFF</span>
            </div>
            <div class="card-controls">
              <select class="size-select" id="size-${p.id}">${sizes}</select>
              <button class="add-btn" onclick="addToCart(${p.id})">Add to Bag</button>
            </div>
          </div>
        </article>`;
    })
    .join('');
}

/* Cart & Wishlist */
async function loadCart() {
  if (!state.user) return;
  const data = await api('/api/cart');
  state.cart = data.items;
  renderCart();
}

function renderCart() {
  const count = state.cart.reduce((sum, i) => sum + i.quantity, 0);
  $('cartCount').textContent = count;
  const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  $('cartSubtotal').textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  updateCheckoutTotals(subtotal);

  const container = $('cartItems');
  if (!state.cart.length) {
    container.innerHTML = '<p class="muted">Your shopping bag is empty.</p>';
    return;
  }

  container.innerHTML = state.cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image_url}" alt="${item.name}" />
        <div class="cart-info">
          <strong>${item.name}</strong>
          <div class="muted">Size: ${item.size} • ₹${item.price.toLocaleString('en-IN')}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateCartQty(${item.product_id}, '${item.size}', ${item.quantity - 1})">-</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" onclick="updateCartQty(${item.product_id}, '${item.size}', ${item.quantity + 1})">+</button>
            <button class="qty-btn" onclick="removeCartItem(${item.id})" style="margin-left:auto;">Remove</button>
          </div>
        </div>
      </div>`
    )
    .join('');
}

window.addToCart = async (productId) => {
  if (!state.user) {
    openPanel('authModal');
    showToast('Please login first to add items to your bag.');
    return;
  }
  const sizeEl = $(`size-${productId}`);
  const size = sizeEl ? sizeEl.value : 'M';
  const data = await api('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, size, quantity: 1, mode: 'increment' }),
  });
  state.cart = data.items;
  renderCart();
  showToast('Added to your shopping bag!');
};

window.updateCartQty = async (productId, size, quantity) => {
  const data = await api('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, size, quantity, mode: 'set' }),
  });
  state.cart = data.items;
  renderCart();
};

window.removeCartItem = async (itemId) => {
  const data = await api(`/api/cart/${itemId}`, { method: 'DELETE' });
  state.cart = data.items;
  renderCart();
};

async function loadWishlist() {
  if (!state.user) return;
  const data = await api('/api/wishlist');
  state.wishlist = data.items;
  renderWishlist();
}

function renderWishlist() {
  $('wishlistCount').textContent = state.wishlist.length;
  const container = $('wishlistItems');
  if (!state.wishlist.length) {
    container.innerHTML = '<p class="muted">No saved items yet. Tap ♡ on any product!</p>';
    return;
  }
  container.innerHTML = state.wishlist
    .map(
      (p) => `
      <div class="cart-item">
        <img src="${p.image_url}" alt="${p.name}" />
        <div class="cart-info">
          <strong>${p.name}</strong>
          <div class="muted">₹${p.price.toLocaleString('en-IN')}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="addToCart(${p.id})">Move to Bag</button>
            <button class="qty-btn" onclick="toggleWishlist(${p.id})">Remove</button>
          </div>
        </div>
      </div>`
    )
    .join('');
}

window.toggleWishlist = async (productId) => {
  if (!state.user) {
    openPanel('authModal');
    showToast('Please login to save items to your wishlist.');
    return;
  }
  const res = await api('/api/wishlist/toggle', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  });
  await loadWishlist();
  renderProducts();
  showToast(res.added ? 'Saved to wishlist!' : 'Removed from wishlist');
};

window.openQuickView = (productId) => {
  const p = state.products.find((item) => item.id === productId);
  if (!p) return;
  const discount = Math.round(((p.original_price - p.price) / p.original_price) * 100);
  const sizes = p.sizes.split(',').map((s) => `<option value="${s}">${s}</option>`).join('');
  $('qvTitle').textContent = p.name;
  $('qvBody').innerHTML = `
    <img src="${p.image_url}" alt="${p.name}" />
    <div style="display:flex;flex-direction:column;gap:10px;">
      <span class="product-cat">${p.category} • ${p.stock} units in stock</span>
      <p style="color:var(--muted);font-size:0.95rem;">${p.description}</p>
      <div class="price-row">
        <span class="price-now" style="font-size:1.35rem;">₹${p.price.toLocaleString('en-IN')}</span>
        <span class="price-old">₹${p.original_price.toLocaleString('en-IN')}</span>
        <span class="discount">${discount}% OFF</span>
      </div>
      <label style="font-size:0.88rem;font-weight:600;display:flex;flex-direction:column;gap:6px;margin-top:6px;">
        Select Size
        <select class="size-select" id="qv-size-${p.id}">${sizes}</select>
      </label>
      <div style="display:flex;gap:10px;margin-top:8px;">
        <button class="btn-gold" style="flex:1;" onclick="addToCartFromModal(${p.id})">Add to Bag</button>
        <button class="btn-outline" onclick="toggleWishlist(${p.id})">♡ Wishlist</button>
      </div>
    </div>`;
  openPanel('quickViewModal');
};

window.addToCartFromModal = async (productId) => {
  if (!state.user) {
    closeAllPanels();
    openPanel('authModal');
    showToast('Please login first to add items to your bag.');
    return;
  }
  const sizeEl = $(`qv-size-${productId}`);
  const size = sizeEl ? sizeEl.value : 'M';
  const data = await api('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, size, quantity: 1, mode: 'increment' }),
  });
  state.cart = data.items;
  renderCart();
  closeAllPanels();
  showToast('Added to your shopping bag!');
};

function updateCheckoutTotals(subtotal) {
  const finalTotal = Math.max(0, subtotal - state.discountAmount);
  if (state.discountAmount > 0) {
    $('discountRow').classList.remove('hidden');
    $('checkoutDiscount').textContent = `-₹${state.discountAmount.toLocaleString('en-IN')} (${state.appliedCoupon})`;
  } else {
    $('discountRow').classList.add('hidden');
  }
  $('checkoutTotal').textContent = `₹${finalTotal.toLocaleString('en-IN')}`;
}

async function applyCoupon() {
  const code = $('couponInput').value.trim();
  const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  if (!code) {
    state.appliedCoupon = null;
    state.discountAmount = 0;
    $('couponStatus').textContent = '';
    updateCheckoutTotals(subtotal);
    return;
  }
  try {
    const res = await api('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ coupon_code: code, subtotal }),
    });
    state.appliedCoupon = res.coupon_code;
    state.discountAmount = res.discount_amount;
    $('couponStatus').textContent = `Applied ${res.coupon_code}: Saved ₹${res.discount_amount}!`;
    $('couponStatus').style.color = 'var(--success)';
    updateCheckoutTotals(subtotal);
  } catch (err) {
    state.appliedCoupon = null;
    state.discountAmount = 0;
    $('couponStatus').textContent = err.message;
    $('couponStatus').style.color = 'var(--danger)';
    updateCheckoutTotals(subtotal);
  }
}

/* Checkout & Razorpay */
async function startCheckout(e) {
  e.preventDefault();
  const method = document.querySelector('input[name="payMethod"]:checked').value;
  try {
    const orderData = await api('/api/orders/create', {
      method: 'POST',
      body: JSON.stringify({
        shipping_name: $('shipName').value,
        shipping_phone: $('shipPhone').value,
        shipping_address: $('shipAddress').value,
        coupon_code: state.appliedCoupon || '',
        method,
      }),
    });
    state.pendingOrder = { ...orderData, method };
    closeAllPanels();

    if (orderData.live_mode && typeof window.Razorpay !== 'undefined') {
      const rzp = new window.Razorpay({
        key: orderData.key_id,
        amount: orderData.amount_paise,
        currency: 'INR',
        name: "Star Men's Park",
        description: `Order #${orderData.order_id}`,
        order_id: orderData.razorpay_order_id,
        prefill: {
          name: state.user.name,
          email: state.user.email,
          contact: $('shipPhone').value,
        },
        handler: async (response) => {
          await verifyPayment({
            order_id: orderData.order_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            method,
            live_mode: true,
          });
        },
      });
      rzp.open();
    } else {
      openRazorpaySimulator(orderData, method);
    }
  } catch (err) {
    showToast(err.message);
  }
}

function openRazorpaySimulator(orderData, method) {
  $('rzpSimAmount').textContent = `₹${orderData.amount.toLocaleString('en-IN')}`;
  $('rzpSimOrderMeta').textContent = `Order #${orderData.order_id} • Razorpay ID: ${orderData.razorpay_order_id}`;
  const methodDetails = {
    UPI: '<strong>UPI Payment</strong><br/>Simulated UPI ID: <code>starmenspark@okicici</code> (Instant Test Approval)',
    CARD: '<strong>Card Payment</strong><br/>Test Visa: <code>4111 •••• •••• 1111</code> (CVV 123)',
    NETBANKING: '<strong>NetBanking</strong><br/>Test Bank: HDFC / SBI / ICICI NetBanking Sandbox',
  };
  $('rzpSimMethodBox').innerHTML = methodDetails[method] || methodDetails.UPI;
  openPanel('rzpSimModal');
}

async function verifyPayment(payload) {
  try {
    const res = await api('/api/orders/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    closeAllPanels();
    await Promise.all([loadCart(), loadProducts()]);
    showToast(`Payment Successful! ID: ${res.razorpay_payment_id}`);
  } catch (err) {
    showToast(err.message);
  }
}

/* Orders & Analytics */
async function openOrders() {
  if (!state.user) {
    openPanel('authModal');
    showToast('Login to view your order history.');
    return;
  }
  const data = await api('/api/orders');
  const list = $('ordersList');
  if (!data.orders.length) {
    list.innerHTML = '<p class="muted">You have not placed any orders yet.</p>';
  } else {
    list.innerHTML = data.orders
      .map(
        (o) => `
        <div class="order-card">
          <div class="order-head">
            <span>Order #${o.id} • ₹${o.total_amount.toLocaleString('en-IN')}</span>
            <span class="status-paid">${o.status} (${o.payment_method || 'UPI'})</span>
          </div>
          <div class="muted">Razorpay Payment ID: ${o.razorpay_payment_id || 'Pending'}</div>
          ${o.discount_amount > 0 ? `<div class="muted" style="color:var(--success);">Coupon ${o.coupon_code}: -₹${o.discount_amount}</div>` : ''}
          <div class="muted">Ship to: ${o.shipping_name}, ${o.shipping_address}</div>
          <ul style="margin:8px 0 0 18px;font-size:0.9rem;">
            ${o.items.map((i) => `<li>${i.name} (Size ${i.size}) × ${i.quantity} — ₹${i.price_at_purchase}</li>`).join('')}
          </ul>
        </div>`
      )
      .join('');
  }
  openPanel('ordersModal');
}

async function openAnalytics() {
  const data = await api('/api/analytics');
  const s = data.summary;
  $('analyticsBody').innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-box"><span class="muted">Products</span><strong>${s.total_products}</strong></div>
      <div class="kpi-box"><span class="muted">Users</span><strong>${s.total_users}</strong></div>
      <div class="kpi-box"><span class="muted">Paid Orders</span><strong>${s.paid_orders}</strong></div>
      <div class="kpi-box"><span class="muted">Total Revenue</span><strong>₹${s.total_revenue.toLocaleString('en-IN')}</strong></div>
    </div>
    <div>
      <h4>Top Products (SQL Aggregation)</h4>
      <table class="sql-table">
        <thead><tr><th>Product</th><th>Category</th><th>Units Sold</th><th>Revenue</th></tr></thead>
        <tbody>
          ${data.top_products
            .map(
              (p) => `<tr><td>${p.name}</td><td>${p.category}</td><td>${p.units_sold}</td><td>₹${p.total_revenue.toLocaleString('en-IN')}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    <div>
      <h4>Payment Methods (Razorpay SQL Breakdown)</h4>
      <table class="sql-table">
        <thead><tr><th>Method</th><th>Transactions</th><th>Total Collected</th></tr></thead>
        <tbody>
          ${data.payment_methods.length
            ? data.payment_methods.map((m) => `<tr><td>${m.method}</td><td>${m.transaction_count}</td><td>₹${m.total_collected.toLocaleString('en-IN')}</td></tr>`).join('')
            : '<tr><td colspan="3" class="muted">No captured payments yet.</td></tr>'}
        </tbody>
      </table>
    </div>
    <div>
      <h4>Low Stock Inventory Alert (Stock &lt; 15)</h4>
      <table class="sql-table">
        <thead><tr><th>Product</th><th>Category</th><th>Remaining Stock</th></tr></thead>
        <tbody>
          ${data.low_stock.length
            ? data.low_stock.map((l) => `<tr><td>${l.name}</td><td>${l.category}</td><td><strong>${l.stock}</strong></td></tr>`).join('')
            : '<tr><td colspan="3" class="muted">All items well stocked.</td></tr>'}
        </tbody>
      </table>
    </div>`;
  openPanel('analyticsModal');
}

/* Event Wiring */
document.addEventListener('DOMContentLoaded', () => {
  restoreSession();
  loadProducts();

  $('categoryTabs').addEventListener('click', (e) => {
    if (!e.target.classList.contains('tab')) return;
    document.querySelectorAll('#categoryTabs .tab').forEach((t) => t.classList.remove('active'));
    e.target.classList.add('active');
    state.category = e.target.dataset.cat;
    loadProducts();
  });

  $('sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    loadProducts();
  });

  $('searchInput').addEventListener('input', (e) => {
    state.search = e.target.value.trim();
    loadProducts();
  });

  $('btnCart').addEventListener('click', () => openPanel('cartDrawer'));
  $('btnWishlist').addEventListener('click', () => openPanel('wishlistDrawer'));
  $('btnOrders').addEventListener('click', openOrders);
  $('btnAnalytics').addEventListener('click', openAnalytics);

  $('btnAuth').addEventListener('click', async () => {
    if (state.user) {
      await api('/api/auth/logout', { method: 'POST' });
      state.token = '';
      state.user = null;
      localStorage.removeItem('smp_token');
      updateAuthUI();
      renderProducts();
      showToast('Logged out.');
    } else {
      openPanel('authModal');
    }
  });

  $('heroDemoBtn').addEventListener('click', () => {
    setAuthMode('login');
    $('authEmail').value = 'arjun@starmenspark.in';
    $('authPassword').value = 'Demo@123';
    openPanel('authModal');
  });

  $('fillDemoBtn').addEventListener('click', () => {
    setAuthMode('login');
    $('authEmail').value = 'arjun@starmenspark.in';
    $('authPassword').value = 'Demo@123';
  });

  $('tabLogin').addEventListener('click', () => setAuthMode('login'));
  $('tabRegister').addEventListener('click', () => setAuthMode('register'));

  $('authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const endpoint = state.authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = {
        email: $('authEmail').value,
        password: $('authPassword').value,
      };
      if (state.authMode === 'register') {
        payload.name = $('authName').value;
        payload.phone = $('authPhone').value;
      }
      const data = await api(endpoint, { method: 'POST', body: JSON.stringify(payload) });
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('smp_token', data.token);
      updateAuthUI();
      await Promise.all([loadCart(), loadWishlist()]);
      renderProducts();
      closeAllPanels();
      showToast(`Welcome, ${data.user.name}!`);
    } catch (err) {
      showToast(err.message);
    }
  });

  $('btnProceedCheckout').addEventListener('click', () => {
    if (!state.user) {
      closeAllPanels();
      openPanel('authModal');
      showToast('Please login to proceed to checkout.');
      return;
    }
    if (!state.cart.length) {
      showToast('Your shopping bag is empty.');
      return;
    }
    state.appliedCoupon = null;
    state.discountAmount = 0;
    $('couponInput').value = '';
    $('couponStatus').textContent = '';
    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    updateCheckoutTotals(subtotal);
    $('shipName').value = state.user.name;
    $('shipPhone').value = state.user.phone || '';
    closeAllPanels();
    openPanel('checkoutModal');
  });

  $('btnClearCart').addEventListener('click', async () => {
    if (!state.user || !state.cart.length) return;
    const data = await api('/api/cart', { method: 'DELETE' });
    state.cart = data.items;
    renderCart();
    showToast('Shopping bag cleared.');
  });

  $('btnApplyCoupon').addEventListener('click', applyCoupon);

  $('checkoutForm').addEventListener('submit', startCheckout);

  $('rzpSimPayBtn').addEventListener('click', () => {
    if (!state.pendingOrder) return;
    verifyPayment({
      order_id: state.pendingOrder.order_id,
      razorpay_order_id: state.pendingOrder.razorpay_order_id,
      method: state.pendingOrder.method,
      live_mode: false,
    });
  });

  $('backdrop').addEventListener('click', closeAllPanels);
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', closeAllPanels);
  });
});
