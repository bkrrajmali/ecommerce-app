import { art, defs } from './art.js';

const $ = (selector) => document.querySelector(selector);
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const money = (amount) => rupees.format(amount);
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const MAX_EACH = 20;
const DELIVERY = 79;
const FREE_DELIVERY_FROM = 999;

document.body.insertAdjacentHTML('afterbegin', defs);

let products = [];
let filter = 'Everything';
let bag = readBag(); // { slug: quantity }
const typed = {}; // keeps the delivery form while the bag is redrawn

const find = (slug) => products.find((p) => p.slug === slug);
const limit = (product) => Math.min(product.stock, MAX_EACH);

async function api(path, options) {
  let res;
  try {
    res = await fetch(`api/${path}`, options);
  } catch {
    throw new Error('You seem to be offline. Check your connection and try again.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Error(body?.error ?? 'The shop is not answering right now. Try again in a minute.');
  return body;
}

// ---------- Bag ----------
function readBag() {
  try {
    const saved = JSON.parse(localStorage.getItem('bag')) ?? {};
    return Object.fromEntries(Object.entries(saved).filter(([, n]) => Number.isInteger(n) && n > 0));
  } catch {
    return {};
  }
}

function setQuantity(slug, quantity) {
  if (quantity > 0) bag[slug] = Math.min(quantity, limit(find(slug)));
  else delete bag[slug];
  bagChanged();
}

function bagChanged() {
  try { localStorage.setItem('bag', JSON.stringify(bag)); } catch { /* private window: the bag lasts until the tab closes */ }
  const count = Object.values(bag).reduce((a, b) => a + b, 0);
  $('#bag-count').textContent = count;
}

function add(slug, quantity) {
  setQuantity(slug, (bag[slug] ?? 0) + quantity);
  const badge = $('#bag-count');
  badge.classList.remove('bump');
  void badge.offsetWidth; // restart the animation
  badge.classList.add('bump');
  drawWall();
}

const stepper = (slug, quantity, max, name) => `
  <div class="stepper" data-slug="${esc(slug)}">
    <button type="button" data-step="-1" aria-label="One less ${esc(name)}" ${quantity <= 1 ? 'disabled' : ''}>−</button>
    <output>${quantity}</output>
    <button type="button" data-step="1" aria-label="One more ${esc(name)}" ${quantity >= max ? 'disabled' : ''}>+</button>
  </div>`;

function sums(items, delivery) {
  const goods = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return `<dl class="sums">
    <dt>Items</dt><dd>${money(goods)}</dd>
    <dt>Delivery</dt><dd>${delivery ? money(delivery) : 'Free'}</dd>
    <dt class="total">Total</dt><dd class="total">${money(goods + delivery)}</dd></dl>`;
}

function drawBag(error = '') {
  const items = Object.entries(bag).filter(([slug]) => find(slug)).map(([slug, quantity]) => ({ ...find(slug), quantity }));
  const head = `<div class="bag-head"><h2 id="bag-title">Your bag</h2><button type="button" class="close">Close</button></div>`;
  if (items.length === 0) {
    $('#bag-body').innerHTML = `${head}<p>There is nothing in it yet. Pick something off the shelf.</p>`;
    return;
  }
  const goods = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const field = (name, label, attributes, half) => `<div class="${half ? 'half' : ''}"><label for="${name}">${label}</label>
    <input id="${name}" name="${name}" required ${attributes} value="${esc(typed[name] ?? '')}"></div>`;
  $('#bag-body').innerHTML = `${head}
    <ul class="lines">${items.map((i) => `<li>
      <div class="thumb">${art(i.slug)}</div>
      <strong>${esc(i.name)}</strong><span>${money(i.price * i.quantity)}</span>
      ${stepper(i.slug, i.quantity, limit(i), i.name)}
      <button type="button" class="remove" data-remove="${esc(i.slug)}" aria-label="Remove ${esc(i.name)}">Remove</button></li>`).join('')}</ul>
    ${sums(items, goods >= FREE_DELIVERY_FROM ? 0 : DELIVERY)}
    <form id="order-form">
      <div class="fields">
        ${field('name', 'Name', 'autocomplete="name" maxlength="100"')}
        ${field('phone', 'Mobile number', 'type="tel" autocomplete="tel" maxlength="16"', true)}
        ${field('pincode', 'PIN code', 'inputmode="numeric" autocomplete="postal-code" pattern="[1-9][0-9]{5}" title="6 digits" maxlength="6"', true)}
        <div><label for="address">Address</label><textarea id="address" name="address" rows="2" required minlength="8" maxlength="300" autocomplete="street-address">${esc(typed.address ?? '')}</textarea></div>
        <div><p class="error" role="alert">${esc(error)}</p></div>
        <div><button class="primary" style="width:100%">Place order</button></div>
      </div>
    </form>`;
}

function drawPlaced({ id, total }) {
  $('#bag-body').innerHTML = `
    <div class="bag-head"><h2 id="bag-title">Order placed</h2><button type="button" class="close">Close</button></div>
    <p>Keep this number. You need it to find your order later.</p>
    <p class="order-number">${esc(id)}</p>
    <p>Have ${money(total)} in cash ready when it arrives.</p>`;
}

async function placeOrder(form) {
  const button = form.querySelector('.primary');
  button.disabled = true;
  button.textContent = 'Placing order…';
  const { name, phone, pincode, address } = Object.fromEntries(new FormData(form));
  try {
    const order = await api('orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        customer: { name, phone, pincode, address },
        items: Object.entries(bag).filter(([slug]) => find(slug)).map(([slug, quantity]) => ({ slug, quantity })),
      }),
    });
    bag = {};
    bagChanged();
    drawPlaced(order);
    await load(); // new stock numbers
  } catch (err) {
    drawBag(err.message);
    $('.bag .error').scrollIntoView({ block: 'center' });
  }
}

// ---------- Shelves ----------
const canAdd = (p) => (bag[p.slug] ?? 0) < limit(p);

function drawWall() {
  const categories = ['Everything', ...new Set(products.map((p) => p.category))];
  $('#filters').innerHTML = categories
    .map((c) => `<button type="button" data-filter="${esc(c)}" aria-pressed="${c === filter}">${esc(c)}</button>`).join('');
  $('#wall').innerHTML = products.filter((p) => filter === 'Everything' || p.category === filter).map((p) => `
    <li class="item ${p.stock ? '' : 'sold-out'}">
      <button type="button" class="stand" data-open="${esc(p.slug)}" aria-label="See ${esc(p.name)}">${art(p.slug)}</button>
      <div class="label"><h2>${esc(p.name)}</h2><p>${esc(p.size)}</p></div>
      <div class="buy"><span class="price">${money(p.price)}</span>
        <button type="button" class="add" data-add="${esc(p.slug)}" aria-label="Add ${esc(p.name)} to bag" ${canAdd(p) ? '' : 'disabled'}>${p.stock ? 'Add to bag' : 'Sold out'}</button></div>
    </li>`).join('');
}

let chosen = 1;
function drawProduct(p) {
  const left = limit(p) - (bag[p.slug] ?? 0);
  const stock = p.stock === 0 ? 'Sold out' : p.stock <= 10 ? `Only ${p.stock} left` : 'In stock';
  $('#product').innerHTML = `
    <div class="stand">${art(p.slug)}</div>
    <div class="about">
      <button type="button" class="close">Close</button>
      <h2 id="product-name">${esc(p.name)}</h2>
      <p>${esc(p.description)}</p>
      <p>${esc(p.size)}</p>
      <p class="price">${money(p.price)}</p>
      <p class="stock">${stock}</p>
      ${left > 0 ? stepper(p.slug, chosen, left, p.name) : ''}
      <button type="button" class="primary" data-add="${esc(p.slug)}" ${left > 0 ? '' : 'disabled'}>${p.stock === 0 ? 'Sold out' : left > 0 ? 'Add to bag' : 'All of them are in your bag'}</button>
    </div>`;
}

async function load() {
  try {
    products = await api('products');
    for (const [slug, quantity] of Object.entries(bag)) {
      if (!find(slug)?.stock) delete bag[slug];
      else bag[slug] = Math.min(quantity, limit(find(slug)));
    }
    $('#notice').textContent = '';
    drawWall();
  } catch (err) {
    if (products.length === 0) $('#notice').innerHTML = `${esc(err.message)} <button type="button" class="add" id="retry">Try again</button>`;
  }
  bagChanged();
}

// ---------- Clicks ----------
document.addEventListener('click', (event) => {
  // A click on the dark area outside a dialog closes it
  if (event.target.matches('dialog')) {
    const box = event.target.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) event.target.close();
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  const { filter: category, open, add: slug, remove, step } = button.dataset;

  if (category) {
    filter = category;
    drawWall();
    $(`[data-filter="${CSS.escape(category)}"]`).focus();
  } else if (open) {
    chosen = 1;
    drawProduct(find(open));
    $('#product').showModal();
  } else if (slug) {
    const fromDialog = button.closest('#product');
    add(slug, fromDialog ? chosen : 1);
    if (fromDialog) $('#product').close();
    else $(`.add[data-add="${CSS.escape(slug)}"]`)?.focus();
  } else if (remove) {
    setQuantity(remove, 0);
    drawBag();
    drawWall();
    $('.bag .close').focus();
  } else if (step) {
    const item = button.closest('.stepper').dataset.slug;
    const where = button.closest('#product') ? '#product' : '#bag';
    if (where === '#product') {
      chosen += Number(step);
      drawProduct(find(item));
    } else {
      setQuantity(item, bag[item] + Number(step));
      drawBag();
      drawWall();
    }
    const again = $(`${where} .stepper[data-slug="${CSS.escape(item)}"] [data-step="${step}"]`);
    (again.disabled ? again.parentElement.querySelector('button:enabled') : again)?.focus();
  } else if (button.id === 'open-bag') {
    drawBag();
    $('#bag').showModal();
  } else if (button.id === 'open-track') {
    $('#track-result').innerHTML = '';
    $('#track').showModal();
    $('#track-id').focus();
  } else if (button.id === 'retry') {
    load();
  } else if (button.matches('.close') && button.type === 'button') {
    button.closest('dialog').close();
  }
});

$('#bag').addEventListener('input', ({ target }) => { typed[target.name] = target.value; });
$('#bag').addEventListener('submit', (event) => {
  event.preventDefault();
  placeOrder(event.target);
});

$('#track-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = $('#track-result');
  result.textContent = 'Looking…';
  try {
    const order = await api(`orders/${encodeURIComponent($('#track-id').value.trim())}`);
    const placed = new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    result.innerHTML = `<p class="status">${esc(order.status)}</p><p>Ordered on ${placed}</p>
      <ul class="lines">${order.items.map((i) => `<li><div class="thumb">${art(i.slug)}</div><strong>${esc(i.name)}</strong><span>${money(i.price * i.quantity)}</span><span>Quantity ${i.quantity}</span></li>`).join('')}</ul>
      ${sums(order.items, order.delivery)}`;
  } catch (err) {
    result.innerHTML = `<p class="error">${esc(err.message)}</p>`;
  }
});

// The long shelf at the top
$('#hero-shelf').innerHTML = [['water-pot', 21], ['tiffin-carrier', 18], ['coffee-filter', 13], ['pickle-jar', 15], ['davara-set', 10], ['stone-mortar', 14]]
  .map(([slug, width]) => `<div style="--w:${width}vw">${art(slug)}</div>`).join('');

load();
