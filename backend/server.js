console.log("SERVER FILE LOADED");
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');

// ── Import Models (ensures schemas are registered with Mongoose) ───────────────
require('./models/TblEmployee');
require('./models/TblLeader');
require('./models/Resignation');
require('./models/KtTask');
require('./models/Asset');
require('./models/Clearance');
require('./models/ExitInterview');
require('./models/Settlement');

// ── Connect to MongoDB Atlas ──────────────────────────────────────────────────
connectDB().then(() => {
  console.log('   Login credentials are read from tbl_employees collection.');
}).catch(err => {
  console.error('❌ MongoDB connection failed:', err.message);
  process.exit(1);
});

// ── Express App ────────────────────────────────────────────────────────────────
const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Pakka API is running with MongoDB Atlas ✅');
});

// ── Routes ─────────────────────────────────────────────────────────────────────
console.log("LOADING AUTH ROUTES...");
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/exit-requests', require('./routes/resignationRoutes'));
app.use('/api/assets',       require('./routes/assetRoutes'));
app.use('/api/clearance',    require('./routes/clearanceRoutes'));
app.use('/api/exit-interviews', require('./routes/exitInterviewRoutes'));
app.use('/api/settlements',  require('./routes/settlementRoutes'));
app.use('/api/demo',         require('./routes/demoRoutes'));  // 🔄 Demo Reset Route

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;
