// Orders service: takes an order, asks the catalog for the items, saves it.
import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import express from 'express';
import pg from 'pg';

const CATALOG_URL = process.env.CATALOG_URL ?? 'http://catalog:3000';
const DELIVERY = 79; // rupees
const FREE_DELIVERY_FROM = 999;

// Host, user, password and database come from the PG* environment variables.
const db = new pg.Pool({
  ssl: process.env.DB_CA ? { ca: readFileSync(process.env.DB_CA, 'utf8') } : false,
});
db.on('error', (err) => console.error('Database connection lost:', err.message));

// Create the tables and seed data
await db.query(readFileSync(new URL('./db.sql', import.meta.url), 'utf8'));

const catalog = (path, items) =>
  fetch(`${CATALOG_URL}/internal/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ items }),
    signal: AbortSignal.timeout(5000),
  });

// Random, so nobody can find other people's orders by counting up.
// Leaves out 0, O, 1 and I, which are easy to mix up.
const newId = () => Array.from({ length: 10 }, () => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[randomInt(32)]).join('');

function check({ customer, items } = {}) {
  const text = (value) => (typeof value === 'string' ? value.trim() : '');
  const c = {
    name: text(customer?.name),
    phone: text(customer?.phone).replace(/[\s-]/g, '').replace(/^\+91/, ''),
    address: text(customer?.address),
    pincode: text(customer?.pincode),
  };
  if (!c.name || c.name.length > 100) return { error: 'Enter your name.' };
  if (!/^[6-9]\d{9}$/.test(c.phone)) return { error: 'Enter a 10-digit mobile number.' };
  if (c.address.length < 8 || c.address.length > 300) return { error: 'Enter your full address.' };
  if (!/^[1-9]\d{5}$/.test(c.pincode)) return { error: 'Enter a 6-digit PIN code.' };

  const valid =
    Array.isArray(items) &&
    items.length > 0 &&
    items.length <= 50 &&
    items.every((i) => typeof i?.slug === 'string' && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 20) &&
    new Set(items.map((i) => i.slug)).size === items.length;
  if (!valid) return { error: 'Your bag is empty or has an item that cannot be ordered.' };

  return { customer: c, items: items.map(({ slug, quantity }) => ({ slug, quantity })) };
}

async function save(customer, lines) {
  const goods = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const delivery = goods >= FREE_DELIVERY_FROM ? 0 : DELIVERY;
  const order = { id: newId(), delivery, total: goods + delivery };
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'INSERT INTO orders.orders (id, name, phone, address, pincode, delivery, total) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [order.id, customer.name, customer.phone, customer.address, customer.pincode, order.delivery, order.total],
    );
    for (const l of lines) {
      await client.query('INSERT INTO orders.order_items VALUES ($1, $2, $3, $4, $5)', [order.id, l.slug, l.name, l.price, l.quantity]);
    }
    await client.query('COMMIT');
    return order;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

const app = express();
app.use(express.json());

app.get('/healthz', async (_req, res) => {
  await db.query('SELECT 1');
  res.json({ status: 'ok' });
});

app.post('/orders', async (req, res) => {
  const { error, customer, items } = check(req.body);
  if (error) return res.status(400).json({ error });

  // Prices come from the catalog, never from the browser.
  const reserved = await catalog('reserve', items);
  if (!reserved.ok) return res.status(reserved.status).json(await reserved.json());
  const lines = await reserved.json();

  try {
    res.status(201).json(await save(customer, lines));
  } catch (err) {
    await catalog('release', items).catch((e) => console.error('Stock was not put back:', items, e.message));
    throw err;
  }
});

// Anyone with the order number can see this, so it leaves out the name, phone and address.
app.get('/orders/:id', async (req, res) => {
  const id = req.params.id.trim().toUpperCase();
  const { rows } = await db.query('SELECT id, status, delivery, total, created_at FROM orders.orders WHERE id = $1', [id]);
  if (rows.length === 0) return res.status(404).json({ error: 'No order has that number. Check it and try again.' });
  const { rows: items } = await db.query(
    'SELECT slug, name, price, quantity FROM orders.order_items WHERE order_id = $1 ORDER BY name',
    [id],
  );
  res.json({ ...rows[0], items });
});

app.use((err, _req, res, _next) => {
  if (err.status < 500) return res.status(err.status).json({ error: 'The request could not be read.' });
  console.error(err);
  res.status(500).json({ error: 'The order was not placed. Try again in a minute.' });
});

export const server = app.listen(process.env.PORT ?? 3000, () => console.log('orders is listening'));

// Finish open requests before Kubernetes stops the container
export const stop = () => new Promise((done) => server.close(() => db.end().then(done)));
process.on('SIGTERM', stop);
