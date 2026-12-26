CREATE TABLE hotels_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Saudi Arabia',
  address TEXT,
  stars INTEGER,
  description TEXT,
  distance_note TEXT,
  currency TEXT NOT NULL DEFAULT 'SAR',
  nightly_price REAL,
  partner_price REAL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  featured INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
INSERT INTO hotels_new (id, name, city, country, address, stars, description, distance_note, currency, nightly_price, partner_price, status, featured, created_at, updated_at)
SELECT id, name, city, country, address, stars, description, distance_note, currency, nightly_price, partner_price, status, featured, created_at, updated_at FROM hotels;
--> statement-breakpoint
DROP TABLE hotels;
--> statement-breakpoint
ALTER TABLE hotels_new RENAME TO hotels;
