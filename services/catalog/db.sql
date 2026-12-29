-- Runs every time the service starts; running it again changes nothing.
-- The lock makes a second copy of the service wait its turn.
BEGIN;
SELECT pg_advisory_xact_lock(1001);

CREATE SCHEMA IF NOT EXISTS catalog;

CREATE TABLE IF NOT EXISTS catalog.products (
  slug        text PRIMARY KEY,
  name        text NOT NULL,
  category    text NOT NULL,
  price       integer NOT NULL CHECK (price > 0), -- rupees
  size        text NOT NULL,
  description text NOT NULL,
  stock       integer NOT NULL CHECK (stock >= 0),
  position    integer NOT NULL
);

-- Seed data
INSERT INTO catalog.products (slug, name, category, price, size, description, stock, position) VALUES
  ('coffee-filter',   'Coffee filter',        'Coffee and tea', 649,  '300 ml, steel',        'Two stacked cups that drip a strong decoction while you do something else. Makes enough for four tumblers.', 40, 1),
  ('davara-set',      'Davara and tumbler',   'Coffee and tea', 549,  '150 ml, brass',        'Pour from tumbler to davara and back until it froths. The inside is tinned, so milk coffee is fine in it.', 60, 2),
  ('chai-kettle',     'Chai kettle',          'Coffee and tea', 899,  '1.5 litres, aluminium', 'Goes straight on the flame and pours without dripping. The handle stays upright and out of the heat.', 25, 3),
  ('chai-glasses',    'Cutting chai glasses', 'Coffee and tea', 299,  'Set of 4, 120 ml',     'The ribbed glass from every tea stall. Thick enough to hold by the rim, small enough to have another.', 80, 4),
  ('tiffin-carrier',  'Tiffin carrier',       'Storage',        1199, '3 tiers, steel',       'Rice at the bottom, curry in the middle, something sweet on top. The side clips keep it shut on a bus.', 35, 5),
  ('masala-dabba',    'Masala dabba',         'Storage',        1099, '7 cups, steel',        'Seven spices and one small spoon under one lid, so nothing burns while you hunt for the mustard seeds.', 30, 6),
  ('pickle-jar',      'Pickle jar',           'Storage',        749,  '2 litres, ceramic',    'Glazed inside and out, so salt, oil and lime cannot get into it. Fill it in May and open it in July.', 20, 7),
  ('water-pot',       'Brass water pot',      'Storage',        2899, '8 litres, brass',      'The round pot that sits on the hip and cools water overnight. Rub it with tamarind to bring back the shine.', 8,  8),
  ('iron-kadai',      'Iron kadai',           'Cooking',        1349, '26 cm, cast iron',     'Heavy, slow to heat and slow to cool. Comes seasoned, and gets better every time you fry in it.', 28, 9),
  ('uruli',           'Uruli',                'Cooking',        3499, '30 cm, bronze',        'A wide, thick bowl for payasam and anything else that needs an hour of patient stirring.', 5,  10),
  ('idli-steamer',    'Idli steamer',         'Cooking',        1599, '16 idlis, steel',      'Four plates, sixteen idlis, ten minutes. Lift the plates out and use the pot for sambar.', 22, 11),
  ('stone-mortar',    'Stone mortar',         'Cooking',        1249, '15 cm, granite',       'Too heavy to slide about while you pound. Crushes ginger, garlic and pepper better than a blade does.', 15, 12)
ON CONFLICT (slug) DO NOTHING;

COMMIT;
