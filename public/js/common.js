/* Star Men's Park — Shared Navigation, Mega-Menu, Auth, Analytics & API Helpers */

const SMP = {
  token: localStorage.getItem('smp_token') || '',
  user: null,
  cart: [],
  wishlist: [],
};

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  let el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2800);
}

async function api(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (SMP.token) headers.Authorization = `Bearer ${SMP.token}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function openModal(id) {
  $('backdrop')?.classList.add('open');
  $(id)?.classList.add('open');
}

function closeModals() {
  $('backdrop')?.classList.remove('open');
  document.querySelectorAll('.modal').forEach((m) => m.classList.remove('open'));
}

const MEGA_MENU = [
  {
    label: 'Shirts',
    subs: ['Formal Shirts', 'Casual Shirts', 'Party Shirts', 'Polos & Tees'],
    collections: ['Office Tailoring', 'Weekend Linen', 'Street Luxury'],
  },
  {
    label: 'Trousers',
    subs: ['Chinos', 'Denim Jeans', 'Formal Trousers'],
    collections: ['Office Tailoring', 'Street Luxury', 'Weekend Linen'],
  },
  {
    label: 'Blazers',
    subs: ['Single Breasted', 'Tuxedos', 'Casual Blazers', 'Suits'],
    collections: ['Office Tailoring', 'Royal Wedding'],
  },
  {
    label: 'Ethnic',
    subs: ['Kurtas', 'Nehru Jackets', 'Sherwanis', 'Bandhgala'],
    collections: ['Royal Wedding', 'Weekend Linen'],
  },
  {
    label: 'Footwear',
    subs: ['Loafers', 'Sneakers', 'Boots', 'Formal Shoes'],
    collections: ['Office Tailoring', 'Street Luxury'],
  },
  {
    label: 'Accessories',
    subs: ['Watches', 'Belts', 'Sunglasses', 'Fragrances'],
    collections: ['Office Tailoring', 'Royal Wedding'],
  },
];

function injectChrome() {
  const headerMount = $('siteHeader');
  if (headerMount) {
    headerMount.innerHTML = `
      <div class="promo-strip">FREE EXPRESS SHIPPING ABOVE ₹1,999 • USE CODE <strong>STAR10</strong> FOR 10% OFF • RAZORPAY UPI &amp; CARDS</div>
      <header class="navbar">
        <div class="container nav-inner">
          <a href="index.html" class="brand"><span class="brand-star">★</span><span>STAR MEN'S PARK</span></a>
          <div class="mega-nav">
            ${MEGA_MENU.map(
              (m) => `
              <div class="mega-item">
                <a href="shop.html?category=${encodeURIComponent(m.label)}" class="mega-trigger">${m.label}</a>
                <div class="mega-dropdown">
                  <div class="mega-col">
                    <h4>Shop ${m.label}</h4>
                    ${m.subs.map((s) => `<a href="shop.html?category=${encodeURIComponent(m.label)}&subcategory=${encodeURIComponent(s)}">${s}</a>`).join('')}
                  </div>
                  <div class="mega-col">
                    <h4>Curated Edits</h4>
                    ${m.collections.map((c) => `<a href="shop.html?collection=${encodeURIComponent(c)}">${c}</a>`).join('')}
                  </div>
                </div>
              </div>`
            ).join('')}
          </div>
          <form class="search-wrap" id="globalSearchForm" autocomplete="off">
            <input type="text" id="globalSearchInput" placeholder="Search shirts, blazers, sherwanis..." />
            <div class="search-dropdown" id="searchDropdown"></div>
          </form>
          <div class="nav-actions">
            <button class="nav-pill" id="btnAnalytics">SQL</button>
            <a href="account.html" class="nav-pill">Account</a>
            <a href="orders.html" class="nav-pill">Orders</a>
            <a href="wishlist.html" class="nav-pill">Wishlist <span class="badge" id="navWishCount">0</span></a>
            <a href="bag.html" class="nav-pill nav-pill-gold">Bag <span class="badge badge-dark" id="navBagCount">0</span></a>
            <button class="nav-pill" id="navAuthBtn">Login</button>
          </div>
        </div>
      </header>`;
  }

  const footerMount = $('siteFooter');
  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand" style="margin-bottom:10px;"><span class="brand-star">★</span><span>STAR MEN'S PARK</span></div>
              <p class="muted" style="color:#94a3b8;margin-bottom:14px;">Trusted by 1,00,000+ men across India for boardroom tailoring, wedding heritage, and weekend luxury.</p>
              <form id="newsletterForm" style="display:flex;gap:8px;">
                <input type="email" id="newsletterEmail" required placeholder="Join VIP Club (email)" style="flex:1;padding:9px 12px;border-radius:8px;border:1px solid #334155;background:#161e2e;color:#fff;font-size:0.84rem;" />
                <button type="submit" class="btn-gold" style="padding:9px 14px;font-size:0.82rem;">Join</button>
              </form>
            </div>
            <div>
              <h4>Shop Categories</h4>
              <a href="shop.html?category=Shirts">Shirts &amp; Polos</a>
              <a href="shop.html?category=Trousers">Chinos &amp; Denim</a>
              <a href="shop.html?category=Blazers">Blazers &amp; Tuxedos</a>
              <a href="shop.html?category=Ethnic">Kurtas &amp; Sherwanis</a>
            </div>
            <div>
              <h4>Curated Edits</h4>
              <a href="shop.html?collection=Office%20Tailoring">Office Tailoring</a>
              <a href="shop.html?collection=Royal%20Wedding">Royal Wedding</a>
              <a href="shop.html?collection=Weekend%20Linen">Weekend Linen</a>
              <a href="shop.html?collection=Street%20Luxury">Street Luxury</a>
            </div>
            <div>
              <h4>Customer Care</h4>
              <a href="orders.html">Track Your Order</a>
              <a href="wishlist.html">Saved Wishlist</a>
              <a href="bag.html">Shopping Bag</a>
              <a href="#" onclick="openAnalyticsModal(); return false;">Live SQL Analytics</a>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; 2026 Star Men's Park. All rights reserved.</span>
            <span>Secured by Razorpay (UPI • Cards • NetBanking) • Powered by SQLite</span>
          </div>
        </div>
      </footer>
      <div class="backdrop" id="backdrop"></div>
      <div class="modal" id="authModal">
        <div class="modal-card">
          <div class="modal-header">
            <h3 id="authTitle">Welcome to Star Men's Park</h3>
            <button class="close-btn" onclick="closeModals()">&times;</button>
          </div>
          <div style="display:flex;gap:8px;padding:14px 20px 0;">
            <button class="chip active" style="flex:1;padding:8px;" id="tabLogin" onclick="setAuthMode('login')">Login</button>
            <button class="chip" style="flex:1;padding:8px;" id="tabRegister" onclick="setAuthMode('register')">Register</button>
          </div>
          <form id="authForm" class="form-stack">
            <div id="registerFields" class="hidden" style="display:flex;flex-direction:column;gap:10px;">
              <label>Full Name<input type="text" id="authName" placeholder="Arjun Mehta" /></label>
              <label>Phone<input type="tel" id="authPhone" placeholder="9876543210" /></label>
            </div>
            <label>Email<input type="email" id="authEmail" required placeholder="arjun@starmenspark.in" /></label>
            <label>Password<input type="password" id="authPassword" required placeholder="••••••••" /></label>
            <button type="submit" class="btn-dark full-width" id="authSubmitBtn">Login</button>
            <button type="button" class="btn-outline full-width" id="fillDemoBtn">Fill Demo Account (arjun@starmenspark.in)</button>
          </form>
        </div>
      </div>
      <div class="modal" id="analyticsModal">
        <div class="modal-card modal-wide">
          <div class="modal-header">
            <h3>Live SQL Analytics Dashboard</h3>
            <button class="close-btn" onclick="closeModals()">&times;</button>
          </div>
          <div id="analyticsBody" style="padding:18px 20px;display:flex;flex-direction:column;gap:16px;"></div>
        </div>
      </div>
      <div class="toast" id="toast"></div>`;
  }
}

let authMode = 'login';
window.setAuthMode = (mode) => {
  authMode = mode;
  $('tabLogin')?.classList.toggle('active', mode === 'login');
  $('tabRegister')?.classList.toggle('active', mode === 'register');
  $('registerFields')?.classList.toggle('hidden', mode === 'login');
  if ($('authTitle')) $('authTitle').textContent = mode === 'login' ? 'Welcome Back' : 'Create Account';
  if ($('authSubmitBtn')) $('authSubmitBtn').textContent = mode === 'login' ? 'Login' : 'Register';
};

async function syncUserState() {
  if (!SMP.token) {
    updateNavBadges();
    return;
  }
  try {
    const me = await api('/api/auth/me');
    SMP.user = me.user;
    const [c, w] = await Promise.all([api('/api/cart'), api('/api/wishlist')]);
    SMP.cart = c.items;
    SMP.wishlist = w.items;
  } catch {
    SMP.token = '';
    SMP.user = null;
    localStorage.removeItem('smp_token');
  }
  updateNavBadges();
}

function updateNavBadges() {
  const bagCount = SMP.cart.reduce((s, i) => s + i.quantity, 0);
  if ($('navBagCount')) $('navBagCount').textContent = bagCount;
  if ($('navWishCount')) $('navWishCount').textContent = SMP.wishlist.length;
  if ($('navAuthBtn')) {
    $('navAuthBtn').textContent = SMP.user ? `${SMP.user.name.split(' ')[0]} (Logout)` : 'Login';
  }
}

window.quickAddBag = async (productId, size = 'M') => {
  if (!SMP.user) {
    openModal('authModal');
    showToast('Please login first to add items to your bag.');
    return;
  }
  const res = await api('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, size, quantity: 1, mode: 'increment' }),
  });
  SMP.cart = res.items;
  updateNavBadges();
  showToast('Added to your shopping bag!');
};

window.toggleWish = async (productId, onDone) => {
  if (!SMP.user) {
    openModal('authModal');
    showToast('Please login to save items to your wishlist.');
    return;
  }
  const res = await api('/api/wishlist/toggle', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  });
  const w = await api('/api/wishlist');
  SMP.wishlist = w.items;
  updateNavBadges();
  showToast(res.added ? 'Saved to wishlist!' : 'Removed from wishlist');
  if (onDone) onDone();
};

function renderProductCard(p) {
  const discount = Math.round(((p.original_price - p.price) / p.original_price) * 100);
  const wished = SMP.wishlist.some((w) => w.id === p.id);
  const sizes = p.sizes.split(',');
  return `
    <article class="product-card">
      <div class="product-img-wrap">
        <a href="product.html?id=${p.id}"><img src="${p.image_url}" alt="${p.name}" loading="lazy" /></a>
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        <span class="rating-pill">${p.rating} ★ | ${p.review_count}</span>
        <button class="wish-btn ${wished ? 'active' : ''}" onclick="toggleWish(${p.id}, () => window.onWishChanged && window.onWishChanged())" title="Wishlist">
          ${wished ? '♥' : '♡'}
        </button>
      </div>
      <div class="product-body">
        <span class="product-brand">${p.brand} • ${p.subcategory}</span>
        <a href="product.html?id=${p.id}" class="product-title">${p.name}</a>
        <div class="price-row">
          <span class="price-now">₹${p.price.toLocaleString('en-IN')}</span>
          <span class="price-old">₹${p.original_price.toLocaleString('en-IN')}</span>
          <span class="discount">${discount}% OFF</span>
        </div>
        <div class="card-actions">
          <select class="size-select" id="sz-${p.id}">
            ${sizes.map((s) => `<option value="${s}">${s}</option>`).join('')}
          </select>
          <button class="btn-dark" style="flex:1;padding:8px;" onclick="quickAddBag(${p.id}, document.getElementById('sz-${p.id}').value)">Add to Bag</button>
        </div>
      </div>
    </article>`;
}

window.openAnalyticsModal = async () => {
  const data = await api('/api/analytics');
  const s = data.summary;
  $('analyticsBody').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
      <div style="background:var(--surface);padding:12px;border-radius:10px;border:1px solid var(--border);"><small class="muted">Products</small><strong style="display:block;font-size:1.25rem;">${s.total_products}</strong></div>
      <div style="background:var(--surface);padding:12px;border-radius:10px;border:1px solid var(--border);"><small class="muted">Users</small><strong style="display:block;font-size:1.25rem;">${s.total_users}</strong></div>
      <div style="background:var(--surface);padding:12px;border-radius:10px;border:1px solid var(--border);"><small class="muted">Paid Orders</small><strong style="display:block;font-size:1.25rem;">${s.paid_orders}</strong></div>
      <div style="background:var(--surface);padding:12px;border-radius:10px;border:1px solid var(--border);"><small class="muted">Revenue</small><strong style="display:block;font-size:1.25rem;">₹${s.total_revenue.toLocaleString('en-IN')}</strong></div>
    </div>
    <div>
      <h4>Top Products (SQL Aggregation)</h4>
      <table class="sql-table">
        <thead><tr><th>Product</th><th>Category</th><th>Sold</th><th>Revenue</th></tr></thead>
        <tbody>${data.top_products.map((p) => `<tr><td>${p.name}</td><td>${p.category}</td><td>${p.units_sold}</td><td>₹${p.total_revenue.toLocaleString('en-IN')}</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <div>
      <h4>Low Stock Inventory Alert (&lt; 15 units)</h4>
      <table class="sql-table">
        <thead><tr><th>Product</th><th>Category</th><th>Stock</th></tr></thead>
        <tbody>${data.low_stock.map((l) => `<tr><td>${l.name}</td><td>${l.category}</td><td><strong>${l.stock}</strong></td></tr>`).join('')}</tbody>
      </table>
    </div>`;
  openModal('analyticsModal');
};

function trackRecentlyViewed(product) {
  if (!product || !product.id) return;
  let list = JSON.parse(localStorage.getItem('smp_recent') || '[]');
  list = [product, ...list.filter((p) => p.id !== product.id)].slice(0, 4);
  localStorage.setItem('smp_recent', JSON.stringify(list));
}

function getRecentlyViewed() {
  return JSON.parse(localStorage.getItem('smp_recent') || '[]');
}

async function initCommon() {
  injectChrome();
  await syncUserState();

  let searchTimer = null;
  $('globalSearchInput')?.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    const q = e.target.value.trim();
    const dd = $('searchDropdown');
    if (q.length < 2) {
      dd?.classList.remove('open');
      return;
    }
    searchTimer = setTimeout(async () => {
      const data = await api(`/api/products?search=${encodeURIComponent(q)}&limit=5`);
      if (!data.products.length) {
        dd.innerHTML = '<div style="padding:10px 12px;" class="muted">No matching styles found.</div>';
      } else {
        dd.innerHTML = data.products
          .map(
            (p) => `
            <a href="product.html?id=${p.id}" class="search-item">
              <img src="${p.image_url}" alt="${p.name}" />
              <div style="flex:1;"><strong>${p.name}</strong><div class="muted" style="font-size:0.76rem;">${p.brand} • ₹${p.price.toLocaleString('en-IN')}</div></div>
            </a>`
          )
          .join('');
      }
      dd.classList.add('open');
    }, 180);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#globalSearchForm')) $('searchDropdown')?.classList.remove('open');
  });

  $('newsletterForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: $('newsletterEmail').value }),
      });
      $('newsletterEmail').value = '';
      showToast(res.message);
    } catch (err) {
      showToast(err.message);
    }
  });

  $('globalSearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $('globalSearchInput').value.trim();
    window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
  });

  $('btnAnalytics')?.addEventListener('click', openAnalyticsModal);
  $('backdrop')?.addEventListener('click', closeModals);

  $('navAuthBtn')?.addEventListener('click', async () => {
    if (SMP.user) {
      await api('/api/auth/logout', { method: 'POST' });
      SMP.token = '';
      SMP.user = null;
      SMP.cart = [];
      SMP.wishlist = [];
      localStorage.removeItem('smp_token');
      updateNavBadges();
      showToast('Logged out.');
      if (window.onAuthChanged) window.onAuthChanged();
    } else {
      openModal('authModal');
    }
  });

  $('fillDemoBtn')?.addEventListener('click', () => {
    setAuthMode('login');
    $('authEmail').value = 'arjun@starmenspark.in';
    $('authPassword').value = 'Demo@123';
  });

  $('authForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = { email: $('authEmail').value, password: $('authPassword').value };
      if (authMode === 'register') {
        payload.name = $('authName').value;
        payload.phone = $('authPhone').value;
      }
      const data = await api(endpoint, { method: 'POST', body: JSON.stringify(payload) });
      SMP.token = data.token;
      localStorage.setItem('smp_token', data.token);
      await syncUserState();
      closeModals();
      showToast(`Welcome, ${data.user.name}!`);
      if (window.onAuthChanged) window.onAuthChanged();
    } catch (err) {
      showToast(err.message);
    }
  });
}
