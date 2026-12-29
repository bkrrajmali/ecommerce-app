-- Runs every time the service starts; running it again changes nothing.
-- The lock makes a second copy of the service wait its turn.
BEGIN;
SELECT pg_advisory_xact_lock(1002);

CREATE SCHEMA IF NOT EXISTS orders;

CREATE TABLE IF NOT EXISTS orders.orders (
  id         text PRIMARY KEY,
  name       text NOT NULL,
  phone      text NOT NULL,
  address    text NOT NULL,
  pincode    text NOT NULL,
  delivery   integer NOT NULL, -- rupees
  total      integer NOT NULL, -- rupees, delivery included
  status     text NOT NULL DEFAULT 'Placed',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Name and price are copied, so an old order stays correct when the catalog changes.
CREATE TABLE IF NOT EXISTS orders.order_items (
  order_id text NOT NULL REFERENCES orders.orders (id) ON DELETE CASCADE,
  slug     text NOT NULL,
  name     text NOT NULL,
  price    integer NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, slug)
);

-- Seed data: two made-up orders
INSERT INTO orders.orders (id, name, phone, address, pincode, delivery, total, status, created_at) VALUES
  ('SAMPLE01', 'Sample Customer One', '9000000001', '1 Example Street, Hyderabad', '500001', 0,  1748, 'Delivered', now() - interval '9 days'),
  ('SAMPLE02', 'Sample Customer Two', '9000000002', '2 Example Street, Chennai',   '600001', 79, 728,  'On the way', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders.order_items (order_id, slug, name, price, quantity) VALUES
  ('SAMPLE01', 'tiffin-carrier', 'Tiffin carrier',     1199, 1),
  ('SAMPLE01', 'davara-set',     'Davara and tumbler', 549,  1),
  ('SAMPLE02', 'coffee-filter',  'Coffee filter',      649,  1)
ON CONFLICT DO NOTHING;

COMMIT;
