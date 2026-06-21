const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../../data/warehouse.db');
const dataDir = path.join(__dirname, '../../data');

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin','worker')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT UNIQUE NOT NULL,
      product_name TEXT NOT NULL,
      manufacturer_details TEXT,
      company_name TEXT NOT NULL,
      company_location TEXT,
      date_of_manufacture DATE,
      manufacturing_place TEXT,
      qr_code TEXT,
      status TEXT DEFAULT 'IN_STOCK' CHECK(status IN ('IN_STOCK','DISPATCHED','MOVED')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS racks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rack_id TEXT UNIQUE NOT NULL,
      rack_name TEXT NOT NULL,
      location TEXT,
      capacity INTEGER DEFAULT 100,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL,
      rack_id TEXT NOT NULL,
      moved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      moved_by TEXT,
      FOREIGN KEY(product_id) REFERENCES products(product_id),
      FOREIGN KEY(rack_id) REFERENCES racks(rack_id)
    );

    CREATE TABLE IF NOT EXISTS dispatch_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL,
      rack_id TEXT NOT NULL,
      vehicle_number TEXT NOT NULL,
      dispatched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      dispatched_by TEXT,
      notes TEXT,
      FOREIGN KEY(product_id) REFERENCES products(product_id)
    );
  `);

  // Seed default users
  const bcrypt = require('bcryptjs');
  const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
  if (!adminExists) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, 'admin')").run('admin', hash);
  }
  const workerExists = db.prepare('SELECT id FROM users WHERE username = ?').get('worker');
  if (!workerExists) {
    const hash = bcrypt.hashSync('worker123', 10);
    db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, 'worker')").run('worker', hash);
  }

  // Seed default racks
  const rackExists = db.prepare('SELECT id FROM racks LIMIT 1').get();
  if (!rackExists) {
    const racks = [
      { rack_id: 'RACK-A1', rack_name: 'Rack A1', location: 'Zone A - Row 1' },
      { rack_id: 'RACK-A2', rack_name: 'Rack A2', location: 'Zone A - Row 2' },
      { rack_id: 'RACK-B1', rack_name: 'Rack B1', location: 'Zone B - Row 1' },
      { rack_id: 'RACK-B2', rack_name: 'Rack B2', location: 'Zone B - Row 2' },
      { rack_id: 'RACK-C1', rack_name: 'Rack C1', location: 'Zone C - Row 1' },
    ];
    const stmt = db.prepare('INSERT INTO racks (rack_id, rack_name, location) VALUES (?, ?, ?)');
    racks.forEach(r => stmt.run(r.rack_id, r.rack_name, r.location));
  }

  console.log('✅ Database initialized');
}

module.exports = { db, initDB };

