import { after, test } from 'node:test';
import assert from 'node:assert/strict';

process.env.PORT = '0';
const { server, stop } = await import('./server.js');
if (!server.listening) await new Promise((ready) => server.once('listening', ready));
const url = `http://localhost:${server.address().port}`;
after(stop);

const post = (path, items) =>
  fetch(url + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }) });
const stockOf = async (slug) => (await (await fetch(`${url}/products`)).json()).find((p) => p.slug === slug).stock;

test('lists the seeded products', async () => {
  const products = await (await fetch(`${url}/products`)).json();
  assert.equal(products.length, 12);
  assert.equal(products[0].slug, 'coffee-filter');
});

test('reserving takes stock and releasing puts it back', async () => {
  const before = await stockOf('uruli');
  const items = [{ slug: 'uruli', quantity: 2 }];
  const res = await post('/internal/reserve', items);
  assert.deepEqual(await res.json(), [{ slug: 'uruli', name: 'Uruli', price: 3499, quantity: 2 }]);
  assert.equal(await stockOf('uruli'), before - 2);
  await post('/internal/release', items);
  assert.equal(await stockOf('uruli'), before);
});

test('takes nothing when one item is short', async () => {
  const before = await stockOf('coffee-filter');
  const res = await post('/internal/reserve', [{ slug: 'coffee-filter', quantity: 1 }, { slug: 'uruli', quantity: 9999 }]);
  assert.equal(res.status, 409);
  assert.match((await res.json()).error, /left of Uruli/);
  assert.equal(await stockOf('coffee-filter'), before);
});

test('two buyers cannot both get the last one', async () => {
  const stock = await stockOf('water-pot');
  const items = [{ slug: 'water-pot', quantity: stock }];
  const results = await Promise.all([post('/internal/reserve', items), post('/internal/reserve', items)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  await post('/internal/release', items);
});
