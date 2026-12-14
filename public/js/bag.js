/* Star Men's Park — Shopping Bag & Razorpay Checkout Page */

let appliedCoupon = '';
let couponDiscount = 0;
let pendingOrder = null;

function renderBag() {
  const items = SMP.cart;
  $('bagTitleCount').textContent = items.reduce((s, i) => s + i.quantity, 0);

  if (!SMP.user) {
    $('bagItemsList').innerHTML = `<p class="muted">Please <a href="#" onclick="openModal('authModal');return false;" style="color:#1d4ed8;font-weight:700;">login</a> to view your shopping bag.</p>`;
    updateSummary(0, 0);
    return;
  }

  if (!items.length) {
    $('bagItemsList').innerHTML = `<p class="muted">Your shopping bag is empty. <a href="shop.html" style="color:#1d4ed8;font-weight:700;">Explore menswear →</a></p>`;
    updateSummary(0, 0);
    return;
  }

  $('bagItemsList').innerHTML = items
    .map(
      (i) => `
      <div class="bag-item">
        <a href="product.html?id=${i.product_id}"><img src="${i.image_url}" alt="${i.name}" /></a>
        <div style="flex:1;">
          <a href="product.html?id=${i.product_id}" style="font-weight:700;">${i.name}</a>
          <div class="muted">Size: <strong>${i.size}</strong> • ₹${i.price.toLocaleString('en-IN')} <span style="text-decoration:line-through;font-size:0.8rem;">₹${i.original_price.toLocaleString('en-IN')}</span></div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:10px;">
            <button class="chip" onclick="setQty(${i.product_id}, '${i.size}', ${i.quantity - 1})">-</button>
            <strong>${i.quantity}</strong>
            <button class="chip" onclick="setQty(${i.product_id}, '${i.size}', ${i.quantity + 1})">+</button>
            <button class="btn-outline" style="margin-left:auto;padding:5px 10px;font-size:0.78rem;" onclick="removeBagItem(${i.id})">Remove</button>
          </div>
        </div>
      </div>`
    )
    .join('');

  const mrp = items.reduce((s, i) => s + i.original_price * i.quantity, 0);
  const sub = items.reduce((s, i) => s + i.price * i.quantity, 0);
  updateSummary(mrp, sub);
}

function updateSummary(mrp, sub) {
  $('sumMrp').textContent = `₹${mrp.toLocaleString('en-IN')}`;
  $('sumMrpDisc').textContent = `-₹${Math.max(0, mrp - sub).toLocaleString('en-IN')}`;
  if (couponDiscount > 0) {
    $('sumCouponRow').classList.remove('hidden');
    $('sumCouponDisc').textContent = `-₹${couponDiscount.toLocaleString('en-IN')} (${appliedCoupon})`;
  } else {
    $('sumCouponRow').classList.add('hidden');
  }
  $('sumPayable').textContent = `₹${Math.max(0, sub - couponDiscount).toLocaleString('en-IN')}`;
}

window.setQty = async (pid, size, qty) => {
  const res = await api('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ product_id: pid, size, quantity: qty, mode: 'set' }),
  });
  SMP.cart = res.items;
  updateNavBadges();
  renderBag();
};

window.removeBagItem = async (id) => {
  const res = await api(`/api/cart/${id}`, { method: 'DELETE' });
  SMP.cart = res.items;
  updateNavBadges();
  renderBag();
};

window.clearWholeBag = async () => {
  if (!SMP.user || !SMP.cart.length) return;
  const res = await api('/api/cart', { method: 'DELETE' });
  SMP.cart = res.items;
  updateNavBadges();
  renderBag();
  showToast('Shopping bag cleared.');
};

window.applyBagCoupon = async () => {
  const code = $('couponInput').value.trim();
  const sub = SMP.cart.reduce((s, i) => s + i.price * i.quantity, 0);
  if (!code) {
    appliedCoupon = '';
    couponDiscount = 0;
    $('couponStatus').textContent = '';
    renderBag();
    return;
  }
  try {
    const res = await api('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ coupon_code: code, subtotal: sub }),
    });
    appliedCoupon = res.coupon_code;
    couponDiscount = res.discount_amount;
    $('couponStatus').textContent = `Applied ${res.coupon_code}: Saved ₹${res.discount_amount}!`;
    $('couponStatus').style.color = 'var(--success)';
    renderBag();
  } catch (err) {
    appliedCoupon = '';
    couponDiscount = 0;
    $('couponStatus').textContent = err.message;
    $('couponStatus').style.color = 'var(--danger)';
    renderBag();
  }
};

async function loadAddresses() {
  if (!SMP.user) return;
  $('shipName').value = SMP.user.name;
  $('shipPhone').value = SMP.user.phone || '';
  const data = await api('/api/addresses');
  const box = $('savedAddresses');
  if (!data.addresses.length) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = data.addresses
    .map(
      (a, idx) => `
      <label style="display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid var(--border);border-radius:10px;cursor:pointer;font-size:0.88rem;">
        <input type="radio" name="savedAddr" ${idx === 0 ? 'checked' : ''} onchange="fillAddr('${a.full_name.replace(/'/g, "\\'")}', '${a.phone}', '${a.street.replace(/'/g, "\\'")}, ${a.city} - ${a.pincode}')" />
        <div><strong>${a.label} — ${a.full_name}</strong> (${a.phone})<div class="muted">${a.street}, ${a.city} - ${a.pincode}</div></div>
      </label>`
    )
    .join('');
  const first = data.addresses[0];
  fillAddr(first.full_name, first.phone, `${first.street}, ${first.city} - ${first.pincode}`);
}

window.fillAddr = (name, phone, addr) => {
  $('shipName').value = name;
  $('shipPhone').value = phone;
  $('shipAddress').value = addr;
};

window.placeRazorpayOrder = async () => {
  if (!SMP.user) {
    openModal('authModal');
    showToast('Please login to place your order.');
    return;
  }
  if (!SMP.cart.length) {
    showToast('Your shopping bag is empty.');
    return;
  }
  if (!$('shipName').value.trim() || !$('shipPhone').value.trim() || !$('shipAddress').value.trim()) {
    showToast('Please complete your delivery address.');
    return;
  }
  const method = document.querySelector('input[name="payMethod"]:checked').value;
  try {
    const orderData = await api('/api/orders/create', {
      method: 'POST',
      body: JSON.stringify({
        shipping_name: $('shipName').value,
        shipping_phone: $('shipPhone').value,
        shipping_address: $('shipAddress').value,
        coupon_code: appliedCoupon,
        method,
      }),
    });
    pendingOrder = { ...orderData, method };
    if (orderData.live_mode && typeof window.Razorpay !== 'undefined') {
      const rzp = new window.Razorpay({
        key: orderData.key_id,
        amount: orderData.amount_paise,
        currency: 'INR',
        name: "Star Men's Park",
        description: `Order #${orderData.order_id}`,
        order_id: orderData.razorpay_order_id,
        handler: async (resp) => {
          await finalizePayment({
            order_id: orderData.order_id,
            razorpay_order_id: resp.razorpay_order_id,
            razorpay_payment_id: resp.razorpay_payment_id,
            razorpay_signature: resp.razorpay_signature,
            method,
            live_mode: true,
          });
        },
      });
      rzp.open();
    } else {
      $('rzpSimAmount').textContent = `₹${orderData.amount.toLocaleString('en-IN')}`;
      $('rzpSimMeta').textContent = `Order #${orderData.order_id} • Razorpay ID: ${orderData.razorpay_order_id}`;
      const desc = {
        UPI: '<strong>UPI Instant Pay</strong><br/>Test VPA: <code>starmenspark@okicici</code>',
        CARD: '<strong>Credit / Debit Card</strong><br/>Test Visa: <code>4111 •••• •••• 1111</code>',
        NETBANKING: '<strong>NetBanking Sandbox</strong><br/>HDFC / ICICI / SBI Test Bank',
      };
      $('rzpSimMethodBox').innerHTML = desc[method] || desc.UPI;
      openModal('rzpSimModal');
    }
  } catch (err) {
    showToast(err.message);
  }
};

async function finalizePayment(payload) {
  const res = await api('/api/orders/verify', { method: 'POST', body: JSON.stringify(payload) });
  closeModals();
  showToast(`Order #${res.order_id} Confirmed! Redirecting to Orders...`);
  setTimeout(() => (window.location.href = 'orders.html'), 1200);
}

window.onAuthChanged = async () => {
  renderBag();
  await loadAddresses();
};

document.addEventListener('DOMContentLoaded', async () => {
  await initCommon();
  renderBag();
  await loadAddresses();

  $('rzpSimPayBtn')?.addEventListener('click', () => {
    if (!pendingOrder) return;
    finalizePayment({
      order_id: pendingOrder.order_id,
      razorpay_order_id: pendingOrder.razorpay_order_id,
      method: pendingOrder.method,
      live_mode: false,
    });
  });
});
