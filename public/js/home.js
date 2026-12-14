/* Star Men's Park — Home Page Carousel, Countdown & Trending Grid */

let slideIdx = 0;
window.goSlide = (idx) => {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('#heroDots .dot');
  if (!slides.length) return;
  slideIdx = idx % slides.length;
  slides.forEach((s, i) => s.classList.toggle('active', i === slideIdx));
  dots.forEach((d, i) => d.classList.toggle('active', i === slideIdx));
};

function startCountdown() {
  let secs = 8 * 3600 + 42 * 60 + 19;
  setInterval(() => {
    secs = secs > 0 ? secs - 1 : 8 * 3600;
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    if ($('cdH')) $('cdH').textContent = h;
    if ($('cdM')) $('cdM').textContent = m;
    if ($('cdS')) $('cdS').textContent = s;
  }, 1000);
}

async function loadTrending() {
  const data = await api('/api/products?sort=rating');
  const top8 = data.products.slice(0, 8);
  $('trendingGrid').innerHTML = top8.map(renderProductCard).join('');
}

function renderRecentlyViewed() {
  const list = getRecentlyViewed();
  if (!list.length || !$('recentSection')) return;
  $('recentSection').classList.remove('hidden');
  $('recentGrid').innerHTML = list.map(renderProductCard).join('');
}

window.onWishChanged = () => { loadTrending(); renderRecentlyViewed(); };
window.onAuthChanged = () => { loadTrending(); renderRecentlyViewed(); };

document.addEventListener('DOMContentLoaded', async () => {
  await initCommon();
  await loadTrending();
  renderRecentlyViewed();
  startCountdown();
  setInterval(() => window.goSlide(slideIdx + 1), 6000);
});
