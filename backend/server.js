require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDB } = require('./src/db/database');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:4173'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Initialize database
initDB();

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/products', require('./src/routes/products'));
app.use('/api/racks', require('./src/routes/racks'));
app.use('/api/inventory', require('./src/routes/inventory'));
app.use('/api/dispatch', require('./src/routes/dispatch'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 Warehouse API running at http://localhost:${PORT}`);
  console.log(`📦 Database: SQLite (data/warehouse.db)`);
  console.log(`\n🔑 Default Credentials:`);
  console.log(`   Admin  → username: admin   | password: admin123`);
  console.log(`   Worker → username: worker  | password: worker123`);
});

module.exports = app;

