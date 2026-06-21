const express = require('express');
const QRCode = require('qrcode');
const { db } = require('../db/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// GET /api/racks
router.get('/', (req, res) => {
  const racks = db.prepare(`
    SELECT r.*, COUNT(i.product_id) as product_count
    FROM racks r
    LEFT JOIN (
      SELECT product_id, rack_id FROM inventory
      WHERE (product_id, moved_at) IN (SELECT product_id, MAX(moved_at) FROM inventory GROUP BY product_id)
    ) i ON r.rack_id = i.rack_id
    LEFT JOIN products p ON i.product_id = p.product_id AND p.status != 'DISPATCHED'
    GROUP BY r.id
    ORDER BY r.rack_id
  `).all();
  res.json({ racks });
});

// GET /api/racks/:rack_id
router.get('/:rack_id', (req, res) => {
  const rack = db.prepare('SELECT * FROM racks WHERE rack_id = ?').get(req.params.rack_id);
  if (!rack) return res.status(404).json({ error: 'Rack not found' });
  const products = db.prepare(`
    SELECT p.* FROM products p
    INNER JOIN inventory i ON p.product_id = i.product_id
    WHERE i.rack_id = ? AND p.status = 'MOVED'
    AND i.moved_at = (SELECT MAX(moved_at) FROM inventory WHERE product_id = p.product_id)
  `).all(req.params.rack_id);
  res.json({ rack, products });
});

// POST /api/racks - admin only
router.post('/', requireAdmin, async (req, res) => {
  const { rack_id, rack_name, location, capacity } = req.body;
  if (!rack_id || !rack_name) return res.status(400).json({ error: 'rack_id and rack_name are required' });
  const exists = db.prepare('SELECT id FROM racks WHERE rack_id = ?').get(rack_id);
  if (exists) return res.status(409).json({ error: 'Rack ID already exists' });

  const qrData = JSON.stringify({ rack_id, rack_name, location });
  const qrCode = await QRCode.toDataURL(qrData, { errorCorrectionLevel: 'H', width: 400 });

  db.prepare('INSERT INTO racks (rack_id, rack_name, location, capacity) VALUES (?, ?, ?, ?)').run(rack_id, rack_name, location || '', capacity || 100);
  const rack = db.prepare('SELECT * FROM racks WHERE rack_id = ?').get(rack_id);
  res.status(201).json({ rack, qr_code: qrCode, message: 'Rack created successfully' });
});

// GET /api/racks/:rack_id/qr
router.get('/:rack_id/qr', async (req, res) => {
  const rack = db.prepare('SELECT * FROM racks WHERE rack_id = ?').get(req.params.rack_id);
  if (!rack) return res.status(404).json({ error: 'Rack not found' });
  const qrData = JSON.stringify({ rack_id: rack.rack_id, rack_name: rack.rack_name, location: rack.location });
  const qrCode = await QRCode.toDataURL(qrData, { errorCorrectionLevel: 'H', width: 400 });
  res.json({ qr_code: qrCode, rack_id: rack.rack_id, rack_name: rack.rack_name });
});

module.exports = router;

