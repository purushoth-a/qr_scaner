const express = require('express');
const { db } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// POST /api/dispatch - dispatch a product
router.post('/', (req, res) => {
  const { product_id, rack_id, vehicle_number, notes } = req.body;
  if (!product_id || !rack_id || !vehicle_number)
    return res.status(400).json({ error: 'product_id, rack_id and vehicle_number are required' });

  const product = db.prepare('SELECT * FROM products WHERE product_id = ?').get(product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.status === 'DISPATCHED') return res.status(400).json({ error: 'Product has already been dispatched' });

  const rack = db.prepare('SELECT * FROM racks WHERE rack_id = ?').get(rack_id);
  if (!rack) return res.status(404).json({ error: 'Rack not found' });

  // Verify product is currently in this rack
  const currentLocation = db.prepare(
    'SELECT rack_id FROM inventory WHERE product_id = ? ORDER BY moved_at DESC LIMIT 1'
  ).get(product_id);

  db.prepare('INSERT INTO dispatch_logs (product_id, rack_id, vehicle_number, dispatched_by, notes) VALUES (?, ?, ?, ?, ?)').run(
    product_id, rack_id, vehicle_number, req.user.username, notes || ''
  );
  db.prepare("UPDATE products SET status = 'DISPATCHED' WHERE product_id = ?").run(product_id);

  res.json({
    success: true,
    message: `Product ${product_id} taken from ${rack_id} and loaded into vehicle ${vehicle_number}`,
    product_id,
    product_name: product.product_name,
    rack_id,
    rack_name: rack.rack_name,
    vehicle_number,
    dispatched_by: req.user.username,
    dispatched_at: new Date().toISOString(),
  });
});

// GET /api/dispatch - dispatch history
router.get('/', (req, res) => {
  const { product_id, vehicle_number, limit = 50 } = req.query;
  let query = `
    SELECT d.*, p.product_name, p.company_name, r.rack_name
    FROM dispatch_logs d
    JOIN products p ON d.product_id = p.product_id
    JOIN racks r ON d.rack_id = r.rack_id
    WHERE 1=1
  `;
  const params = [];
  if (product_id) { query += ' AND d.product_id = ?'; params.push(product_id); }
  if (vehicle_number) { query += ' AND d.vehicle_number LIKE ?'; params.push(`%${vehicle_number}%`); }
  query += ' ORDER BY d.dispatched_at DESC LIMIT ?';
  params.push(parseInt(limit));
  const logs = db.prepare(query).all(...params);
  res.json({ dispatch_logs: logs });
});

module.exports = router;

