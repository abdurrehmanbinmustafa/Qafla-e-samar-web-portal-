DROP TABLE entry_details;
--> statement-breakpoint
DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE packages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  package_type TEXT NOT NULL DEFAULT 'UMRAH',
  destination TEXT NOT NULL DEFAULT 'Makkah & Madinah',
  duration_days INTEGER NOT NULL DEFAULT 15,
  start_date TEXT,
  end_date TEXT,
  days_makkah INTEGER,
  days_madinah INTEGER,
  makkah_hotel TEXT,
  madinah_hotel TEXT,
  description TEXT,
  inclusions TEXT,
  currency TEXT NOT NULL DEFAULT 'PKR',
  b2c_adult REAL,
  b2c_child REAL,
  b2c_infant REAL,
  b2b_adult REAL,
  b2b_child REAL,
  b2b_infant REAL,
  room_sharing REAL,
  room_quint REAL,
  room_quad REAL,
  room_triple REAL,
  room_double REAL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  featured INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE hotels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Saudi Arabia',
  address TEXT,
  stars INTEGER NOT NULL DEFAULT 3,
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
CREATE TABLE tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL DEFAULT 'ONE_WAY_GROUP',
  from_city TEXT NOT NULL,
  to_city TEXT NOT NULL,
  airline TEXT NOT NULL,
  flight_number TEXT,
  travel_date TEXT,
  departure_time TEXT,
  arrival_time TEXT,
  return_flight_number TEXT,
  return_date TEXT,
  baggage TEXT,
  total_seats INTEGER,
  available_seats INTEGER,
  plan_number TEXT,
  currency TEXT NOT NULL DEFAULT 'PKR',
  b2c_price REAL,
  b2b_price REAL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  item_id INTEGER,
  item_title TEXT NOT NULL,
  audience TEXT NOT NULL DEFAULT 'CUSTOMER',
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT,
  city TEXT,
  travel_date TEXT,
  adults INTEGER NOT NULL DEFAULT 1,
  children INTEGER NOT NULL DEFAULT 0,
  infants INTEGER NOT NULL DEFAULT 0,
  room_type TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING',
  admin_note TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE partner_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL DEFAULT 'TRAVEL_AGENCY',
  contact_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  city TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  subject TEXT NOT NULL DEFAULT 'General enquiry',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'NEW',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
