/* Star Men's Park — Product Detail Page */

const pid = Number(new URLSearchParams(window.location.search).get('id') || '1');
let selectedSize = '';

async function loadProductDetail() {
  const data = await api(`/api/products/${pid}`);
  const p = data.product;
  trackRecentlyViewed(p);
  const discount = Math.round(((p.original_price - p.price) / p.original_price) * 100);
  const sizes = p.sizes.split(',');
  if (!selectedSize) selectedSize = sizes[0];
  const wished = SMP.wishlist.some((w) => w.id === p.id);

  document.title = `${p.name} — Star Men's Park`;
  $('pdpBreadcrumb').innerHTML = `
    <a href="index.html">Home</a> /
    <a href="shop.html?category=${encodeURIComponent(p.category)}">${p.category}</a> /
    <strong style="color:var(--obsidian);">${p.name}</strong>`;

  $('pdpContainer').innerHTML = `
    <div class="pdp-gallery">
      <img src="${p.image_url}" alt="${p.name}" />
    </div>
    <div>
      <span class="product-brand">${p.brand} • ${p.collection}</span>
      <h1 class="pdp-title">${p.name}</h1>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
        <span class="rating-pill" style="position:static;">${p.rating} ★ | ${p.review_count} Ratings</span>
        ${p.stock <= 15 ? `<span class="urgency-tag">Only ${p.stock} left in stock!</span>` : `<span class="muted">${p.stock} units in stock</span>`}
        <button class="btn-outline" style="margin-left:auto;padding:4px 10px;font-size:0.78rem;" onclick="shareProduct()">Share</button>
      </div>
      <div class="price-row" style="margin-bottom:16px;">
        <span class="price-now" style="font-size:1.75rem;">₹${p.price.toLocaleString('en-IN')}</span>
        <span class="price-old" style="font-size:1.05rem;">MRP ₹${p.original_price.toLocaleString('en-IN')}</span>
        <span class="discount" style="font-size:1rem;">(${discount}% OFF)</span>
      </div>
      <p style="color:var(--navy-soft);margin-bottom:18px;">${p.description}</p>

      <div style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:0.88rem;letter-spacing:0.6px;">SELECT SIZE</strong>
          <button class="btn-outline" style="padding:4px 10px;font-size:0.78rem;" onclick="openModal('sizeGuideModal')">Size Guide</button>
        </div>
        <div class="chip-wrap" id="pdpSizes">
          ${sizes.map((s) => `<button class="chip ${s === selectedSize ? 'active' : ''}" onclick="pickSize('${s}', this)">${s}</button>`).join('')}
        </div>
      </div>

      <div style="display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap;">
        <button class="btn-gold" style="flex:1;padding:13px;" onclick="quickAddBag(${p.id}, selectedSize)">Add to Bag</button>
        <button class="btn-dark" style="flex:1;padding:13px;" onclick="buyNow(${p.id})">Buy Now</button>
        <button class="btn-outline" style="padding:13px 18px;" onclick="toggleWish(${p.id}, loadProductDetail)">${wished ? '♥ Saved' : '♡'}</button>
      </div>

      <div style="border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:16px;">
        <strong style="font-size:0.85rem;display:block;margin-bottom:8px;">CHECK DELIVERY AVAILABILITY</strong>
        <div style="display:flex;gap:8px;">
          <input type="text" id="pinInput" maxlength="6" placeholder="Enter 6-digit PIN (e.g. 560038)" style="flex:1;padding:8px 12px;border:1px solid var(--border);border-radius:8px;" />
          <button class="btn-dark" onclick="checkPin()">Check</button>
        </div>
        <small id="pinResult" class="muted" style="display:block;margin-top:6px;"></small>
      </div>

      <div class="specs-grid">
        <div><span class="muted">Category</span><br/><strong>${p.category} (${p.subcategory})</strong></div>
        <div><span class="muted">Fabric</span><br/><strong>${p.fabric}</strong></div>
        <div><span class="muted">Color</span><br/><strong>${p.color}</strong></div>
        <div><span class="muted">Collection</span><br/><strong>${p.collection}</strong></div>
      </div>
    </div>`;

  $('reviewsList').innerHTML = data.reviews.length
    ? data.reviews.map((r) => `
        <div class="review-card">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <strong>${r.title}</strong>
            <span style="color:var(--gold-hover);font-weight:700;">${'★'.repeat(r.rating)}</span>
          </div>
          <p style="font-size:0.9rem;color:var(--navy-soft);margin-bottom:6px;">${r.comment}</p>
          <small class="muted">By ${r.user_name} • Verified Buyer</small>
        </div>`).join('')
    : '<p class="muted">No reviews yet. Be the first to review this piece!</p>';

  $('similarGrid').innerHTML = data.similar.map(renderProductCard).join('');
}

window.pickSize = (s, btn) => {
  selectedSize = s;
  document.querySelectorAll('#pdpSizes .chip').forEach((c) => c.classList.remove('active'));
  btn.classList.add('active');
};

window.buyNow = async (productId) => {
  if (!SMP.user) {
    openModal('authModal');
    showToast('Please login first to continue to checkout.');
    return;
  }
  await quickAddBag(productId, selectedSize);
  window.location.href = 'bag.html';
};

window.shareProduct = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast('Product link copied to clipboard!');
  } catch {
    showToast('Copy URL from address bar to share.');
  }
};

window.checkPin = () => {
  const pin = $('pinInput').value.trim();
  const res = $('pinResult');
  if (!/^\d{6}$/.test(pin)) {
    res.textContent = 'Please enter a valid 6-digit Indian PIN code.';
    res.style.color = 'var(--danger)';
    return;
  }
  res.textContent = `Express Delivery available to ${pin} in 2–3 business days • Free above ₹1,999.`;
  res.style.color = 'var(--success)';
};

window.onWishChanged = loadProductDetail;
window.onAuthChanged = loadProductDetail;

document.addEventListener('DOMContentLoaded', async () => {
  await initCommon();
  await loadProductDetail();

  $('reviewForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!SMP.user) {
      openModal('authModal');
      showToast('Please login to submit a review.');
      return;
    }
    try {
      await api(`/api/products/${pid}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: Number($('revRating').value),
          title: $('revTitle').value,
          comment: $('revComment').value,
        }),
      });
      $('revTitle').value = '';
      $('revComment').value = '';
      showToast('Thank you! Your review has been published.');
      await loadProductDetail();
    } catch (err) {
      showToast(err.message);
    }
  });
});
