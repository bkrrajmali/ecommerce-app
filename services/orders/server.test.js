import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

// A stand-in for the catalog service
let answer;
const catalog = createServer((_req, res) => {
  res.writeHead(answer.status, { 'content-type': 'application/json' }).end(JSON.stringify(answer.body));
});
await new Promise((ready) => catalog.listen(0, ready));

process.env.PORT = '0';
process.env.CATALOG_URL = `http://localhost:${catalog.address().port}`;
const { server, stop } = await import('./server.js');
if (!server.listening) await new Promise((ready) => server.once('listening', ready));
const url = `http://localhost:${server.address().port}`;
after(async () => {
  await stop();
  catalog.close();
});

const customer = { name: 'Test Buyer', phone: '+91 90000 00000', address: '5 Example Street, Pune', pincode: '411001' };
const order = (body) =>
  fetch(`${url}/orders`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('places an order with the catalog price and shows it without personal details', async () => {
  answer = { status: 200, body: [{ slug: 'coffee-filter', name: 'Coffee filter', price: 649, quantity: 1 }] };
  const res = await order({ customer, items: [{ slug: 'coffee-filter', quantity: 1, price: 1 }] });
  assert.equal(res.status, 201);
  const { id, total } = await res.json();
  assert.equal(total, 649 + 79);

  const saved = await (await fetch(`${url}/orders/${id.toLowerCase()}`)).json();
  assert.equal(saved.items[0].name, 'Coffee filter');
  assert.equal(saved.phone, undefined);
  assert.equal(saved.address, undefined);
});

test('delivery is free from 999 rupees', async () => {
  answer = { status: 200, body: [{ slug: 'uruli', name: 'Uruli', price: 3499, quantity: 1 }] };
  const { delivery, total } = await (await order({ customer, items: [{ slug: 'uruli', quantity: 1 }] })).json();
  assert.deepEqual([delivery, total], [0, 3499]);
});

test('passes on a sold-out message', async () => {
  answer = { status: 409, body: { error: 'Uruli is sold out.' } };
  const res = await order({ customer, items: [{ slug: 'uruli', quantity: 1 }] });
  assert.equal(res.status, 409);
  assert.equal((await res.json()).error, 'Uruli is sold out.');
});

test('refuses bad input', async () => {
  const items = [{ slug: 'uruli', quantity: 1 }];
  assert.equal((await order({ customer: { ...customer, phone: '123' }, items })).status, 400);
  assert.equal((await order({ customer, items: [] })).status, 400);
  assert.equal((await order({ customer, items: [{ slug: 'uruli', quantity: -1 }] })).status, 400);
  assert.equal((await order({})).status, 400);
});

test('an unknown order is not found', async () => {
  assert.equal((await fetch(`${url}/orders/NOTHING`)).status, 404);
});
