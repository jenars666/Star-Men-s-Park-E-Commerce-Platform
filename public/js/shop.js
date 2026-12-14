/* Star Men's Park — Shop Catalog & Faceted Filtering */

const filters = {
  category: 'All',
  subcategory: '',
  collection: '',
  search: '',
  min_price: '',
  max_price: '',
  size: '',
  min_discount: '',
  sort: 'featured',
};

function readUrlParams() {
  const p = new URLSearchParams(window.location.search);
  if (p.get('category')) filters.category = p.get('category');
  if (p.get('subcategory')) filters.subcategory = p.get('subcategory');
  if (p.get('collection')) filters.collection = p.get('collection');
  if (p.get('search')) filters.search = p.get('search');
  if (p.get('min_discount')) filters.min_discount = p.get('min_discount');
  if (p.get('sort')) filters.sort = p.get('sort');

  // Sync UI controls
  const catRadio = document.querySelector(`input[name="fCat"][value="${filters.category}"]`);
  if (catRadio) catRadio.checked = true;
  const colRadio = document.querySelector(`input[name="fCol"][value="${filters.collection}"]`);
  if (colRadio) colRadio.checked = true;
  const discRadio = document.querySelector(`input[name="fDisc"][value="${filters.min_discount}"]`);
  if (discRadio) discRadio.checked = true;
  if ($('shopSort')) $('shopSort').value = filters.sort;
  if ($('globalSearchInput') && filters.search) $('globalSearchInput').value = filters.search;
}

async function fetchCatalog() {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v && v !== 'All') params.set(k, v);
  });
  const data = await api(`/api/products?${params.toString()}`);
  const titleParts = [];
  if (filters.collection) titleParts.push(filters.collection);
  if (filters.category && filters.category !== 'All') titleParts.push(filters.category);
  if (filters.subcategory) titleParts.push(filters.subcategory);
  if (filters.search) titleParts.push(`"${filters.search}"`);
  const heading = titleParts.length ? titleParts.join(' • ') : 'All Menswear';
  $('shopHeading').textContent = heading;
  $('shopBreadcrumb').textContent = heading;
  $('shopCount').textContent = `${data.products.length} styles found`;

  $('shopGrid').innerHTML = data.products.length
    ? data.products.map(renderProductCard).join('')
    : '<p class="muted">No products match your selected filters. Try clearing some filters.</p>';
}

window.clearAllFilters = () => {
  Object.assign(filters, {
    category: 'All', subcategory: '', collection: '', search: '',
    min_price: '', max_price: '', size: '', min_discount: '', sort: 'featured',
  });
  document.querySelector('input[name="fCat"][value="All"]').checked = true;
  document.querySelector('input[name="fCol"][value=""]').checked = true;
  document.querySelector('input[name="fPrice"][value=""]').checked = true;
  document.querySelector('input[name="fDisc"][value=""]').checked = true;
  document.querySelectorAll('#filterSize .chip').forEach((c) => c.classList.toggle('active', c.dataset.size === ''));
  $('shopSort').value = 'featured';
  if ($('globalSearchInput')) $('globalSearchInput').value = '';
  fetchCatalog();
};

window.onWishChanged = fetchCatalog;
window.onAuthChanged = fetchCatalog;

document.addEventListener('DOMContentLoaded', async () => {
  await initCommon();
  readUrlParams();
  await fetchCatalog();

  $('filterCategory').addEventListener('change', (e) => {
    filters.category = e.target.value;
    filters.subcategory = '';
    fetchCatalog();
  });

  $('filterCollection').addEventListener('change', (e) => {
    filters.collection = e.target.value;
    fetchCatalog();
  });

  $('filterPrice').addEventListener('change', (e) => {
    const val = e.target.value;
    if (!val) {
      filters.min_price = '';
      filters.max_price = '';
    } else {
      const [lo, hi] = val.split('-');
      filters.min_price = lo;
      filters.max_price = hi;
    }
    fetchCatalog();
  });

  $('filterDiscount').addEventListener('change', (e) => {
    filters.min_discount = e.target.value;
    fetchCatalog();
  });

  $('filterSize').addEventListener('click', (e) => {
    if (!e.target.classList.contains('chip')) return;
    document.querySelectorAll('#filterSize .chip').forEach((c) => c.classList.remove('active'));
    e.target.classList.add('active');
    filters.size = e.target.dataset.size;
    fetchCatalog();
  });

  $('shopSort').addEventListener('change', (e) => {
    filters.sort = e.target.value;
    fetchCatalog();
  });
});
