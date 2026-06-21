const express = require('express');
const { db } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// POST /api/inventory/move - Move product to rack
router.post('/move', (req, res) => {
  const { product_id, rack_id } = req.body;
  if (!product_id || !rack_id)
    return res.status(400).json({ error: 'product_id and rack_id are required' });

  const product = db.prepare('SELECT * FROM products WHERE product_id = ?').get(product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.status === 'DISPATCHED') return res.status(400).json({ error: 'Product has already been dispatched' });

  const rack = db.prepare('SELECT * FROM racks WHERE rack_id = ?').get(rack_id);
  if (!rack) return res.status(404).json({ error: 'Rack not found' });

  db.prepare('INSERT INTO inventory (product_id, rack_id, moved_by) VALUES (?, ?, ?)').run(product_id, rack_id, req.user.username);
  db.prepare("UPDATE products SET status = 'MOVED' WHERE product_id = ?").run(product_id);

  res.json({
    success: true,
    message: `Product ${product_id} is placed in ${rack_id}`,
    product_id,
    rack_id,
    rack_name: rack.rack_name,
    product_name: product.product_name,
  });
});

// GET /api/inventory - full inventory view
router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT p.product_id, p.product_name, p.company_name, p.status,
           i.rack_id, r.rack_name, r.location, i.moved_at, i.moved_by
    FROM products p
    LEFT JOIN inventory i ON p.product_id = i.product_id
      AND i.moved_at = (SELECT MAX(moved_at) FROM inventory WHERE product_id = p.product_id)
    LEFT JOIN racks r ON i.rack_id = r.rack_id
    ORDER BY p.created_at DESC
  `).all();
  res.json({ inventory: rows });
});

// GET /api/inventory/movements - movement history
router.get('/movements', (req, res) => {
  const { product_id, rack_id, limit = 50 } = req.query;
  let query = `
    SELECT i.*, p.product_name, r.rack_name
    FROM inventory i
    JOIN products p ON i.product_id = p.product_id
    JOIN racks r ON i.rack_id = r.rack_id
    WHERE 1=1
  `;
  const params = [];
  if (product_id) { query += ' AND i.product_id = ?'; params.push(product_id); }
  if (rack_id) { query += ' AND i.rack_id = ?'; params.push(rack_id); }
  query += ' ORDER BY i.moved_at DESC LIMIT ?';
  params.push(parseInt(limit));
  const movements = db.prepare(query).all(...params);
  res.json({ movements });
});

// GET /api/inventory/stats
router.get('/stats', (req, res) => {
  const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  const inStock = db.prepare("SELECT COUNT(*) as count FROM products WHERE status = 'IN_STOCK'").get().count;
  const moved = db.prepare("SELECT COUNT(*) as count FROM products WHERE status = 'MOVED'").get().count;
  const dispatched = db.prepare("SELECT COUNT(*) as count FROM products WHERE status = 'DISPATCHED'").get().count;
  const totalRacks = db.prepare('SELECT COUNT(*) as count FROM racks').get().count;
  const totalDispatches = db.prepare('SELECT COUNT(*) as count FROM dispatch_logs').get().count;
  res.json({ totalProducts, inStock, moved, dispatched, totalRacks, totalDispatches });
});

module.exports = router;

