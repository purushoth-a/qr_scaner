const express = require('express');
const QRCode = require('qrcode');
const { db } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// GET /api/products - list all products
router.get('/', (req, res) => {
  const { search, status } = req.query;
  let query = 'SELECT p.*, i.rack_id as current_rack FROM products p LEFT JOIN (SELECT product_id, rack_id, MAX(moved_at) as moved_at FROM inventory GROUP BY product_id) i ON p.product_id = i.product_id WHERE 1=1';
  const params = [];
  if (search) { query += ' AND (p.product_id LIKE ? OR p.product_name LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  if (status) { query += ' AND p.status = ?'; params.push(status); }
  query += ' ORDER BY p.created_at DESC';
  const products = db.prepare(query).all(...params);
  res.json({ products });
});

// GET /api/products/:product_id
router.get('/:product_id', (req, res) => {
  const product = db.prepare('SELECT p.*, i.rack_id as current_rack FROM products p LEFT JOIN (SELECT product_id, rack_id FROM inventory GROUP BY product_id HAVING MAX(moved_at)) i ON p.product_id = i.product_id WHERE p.product_id = ?').get(req.params.product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const movements = db.prepare('SELECT * FROM inventory WHERE product_id = ? ORDER BY moved_at DESC').all(req.params.product_id);
  const dispatches = db.prepare('SELECT * FROM dispatch_logs WHERE product_id = ? ORDER BY dispatched_at DESC').all(req.params.product_id);
  res.json({ product, movements, dispatches });
});

// POST /api/products - create product
router.post('/', async (req, res) => {
  const { product_id, product_name, manufacturer_details, company_name, company_location, date_of_manufacture, manufacturing_place } = req.body;
  if (!product_id || !product_name || !company_name)
    return res.status(400).json({ error: 'product_id, product_name and company_name are required' });

  const exists = db.prepare('SELECT id FROM products WHERE product_id = ?').get(product_id);
  if (exists) return res.status(409).json({ error: 'Product ID already exists' });

  const qrData = JSON.stringify({ product_id, product_name, company_name });
  const qrCode = await QRCode.toDataURL(qrData, { errorCorrectionLevel: 'H', width: 400 });

  db.prepare(`INSERT INTO products (product_id, product_name, manufacturer_details, company_name, company_location, date_of_manufacture, manufacturing_place, qr_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(product_id, product_name, manufacturer_details, company_name, company_location, date_of_manufacture, manufacturing_place, qrCode);

  const product = db.prepare('SELECT * FROM products WHERE product_id = ?').get(product_id);
  res.status(201).json({ product, message: 'Product created successfully' });
});

// GET /api/products/:product_id/qr - regenerate QR
router.get('/:product_id/qr', async (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE product_id = ?').get(req.params.product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const qrData = JSON.stringify({ product_id: product.product_id, product_name: product.product_name, company_name: product.company_name });
  const qrCode = await QRCode.toDataURL(qrData, { errorCorrectionLevel: 'H', width: 400 });
  res.json({ qr_code: qrCode, product_id: product.product_id });
});

module.exports = router;

