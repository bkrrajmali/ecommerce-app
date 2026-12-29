// Catalog service: the products, their prices and how many are left.
import { readFileSync } from 'node:fs';
import express from 'express';
import pg from 'pg';

// Host, user, password and database come from the PG* environment variables.
const db = new pg.Pool({
  ssl: process.env.DB_CA ? { ca: readFileSync(process.env.DB_CA, 'utf8') } : false,
});
db.on('error', (err) => console.error('Database connection lost:', err.message));

// Create the table and seed data
await db.query(readFileSync(new URL('./db.sql', import.meta.url), 'utf8'));

const app = express();
app.use(express.json());

app.get('/healthz', async (_req, res) => {
  await db.query('SELECT 1');
  res.json({ status: 'ok' });
});

app.get('/products', async (_req, res) => {
  const { rows } = await db.query(
    'SELECT slug, name, category, price, size, description, stock FROM catalog.products ORDER BY position',
  );
  res.json(rows);
});

// The two routes below are only for the orders service. The web server does not expose them.

// Take items out of stock: all of them, or none.
app.post('/internal/reserve', async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const lines = [];
    // Always in the same order, so two orders cannot block each other.
    for (const { slug, quantity } of req.body.items.toSorted((a, b) => (a.slug < b.slug ? -1 : 1))) {
      const { rows } = await client.query(
        'UPDATE catalog.products SET stock = stock - $2 WHERE slug = $1 AND stock >= $2 RETURNING slug, name, price',
        [slug, quantity],
      );
      if (rows.length === 0) {
        const { rows: found } = await client.query('SELECT name, stock FROM catalog.products WHERE slug = $1', [slug]);
        await client.query('ROLLBACK');
        if (found.length === 0) return res.status(400).json({ error: 'That product does not exist.' });
        const { name, stock } = found[0];
        return res.status(409).json({
          error: stock === 0 ? `${name} is sold out. Remove it to continue.` : `Only ${stock} left of ${name}. Lower the quantity to continue.`,
        });
      }
      lines.push({ ...rows[0], quantity });
    }
    await client.query('COMMIT');
    res.json(lines);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
});

// Put items back when an order could not be saved.
app.post('/internal/release', async (req, res) => {
  for (const { slug, quantity } of req.body.items) {
    await db.query('UPDATE catalog.products SET stock = stock + $2 WHERE slug = $1', [slug, quantity]);
  }
  res.json({ status: 'ok' });
});

app.use((err, _req, res, _next) => {
  if (err.status < 500) return res.status(err.status).json({ error: 'The request could not be read.' });
  console.error(err);
  res.status(500).json({ error: 'The catalog is not available right now. Try again in a minute.' });
});

export const server = app.listen(process.env.PORT ?? 3000, () => console.log('catalog is listening'));

// Finish open requests before Kubernetes stops the container
export const stop = () => new Promise((done) => server.close(() => db.end().then(done)));
process.on('SIGTERM', stop);
