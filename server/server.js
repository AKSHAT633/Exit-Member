console.log("SERVER FILE LOADED");
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const sequelize = require('./config/db');

// ── Import Models ──────────────────────────────────────────────────────────────
const TblEmployee = require('./models/TblEmployee');  // tbl_employee — source of truth for login
const Resignation = require('./models/Resignation');
const KtTask      = require('./models/KtTask');
const Asset       = require('./models/Asset');
const Clearance   = require('./models/Clearance');
const ExitInterview = require('./models/ExitInterview');
const Settlement  = require('./models/Settlement');

// ── Associations ───────────────────────────────────────────────────────────────
// Resignation associations
Resignation.belongsTo(TblEmployee, { as: 'employee', foreignKey: 'employeeId', targetKey: 'emp_code', constraints: false });
Resignation.belongsTo(TblEmployee, { as: 'leaderUser', foreignKey: 'leaderId', targetKey: 'emp_code', constraints: false });
Resignation.hasMany(KtTask, { foreignKey: 'resignationId', as: 'ktTasks' });
KtTask.belongsTo(Resignation, { foreignKey: 'resignationId' });

Resignation.hasMany(Clearance, { foreignKey: 'resignationId', as: 'clearances' });
Clearance.belongsTo(Resignation, { foreignKey: 'resignationId' });
Clearance.belongsTo(TblEmployee, { as: 'approver', foreignKey: 'approvedBy', constraints: false });

Resignation.hasOne(Settlement, { foreignKey: 'resignationId', as: 'settlement' });
Settlement.belongsTo(Resignation, { foreignKey: 'resignationId' });

Resignation.hasOne(ExitInterview, { foreignKey: 'resignationId', as: 'exitInterview' });
ExitInterview.belongsTo(Resignation, { foreignKey: 'resignationId' });

Asset.belongsTo(TblEmployee, { as: 'employee', foreignKey: 'employeeId', constraints: false });

// ── Sync DB ─────────────────────────────────────────────────────────────────────
// NOTE: tbl_employee is NOT synced/altered here — it is managed by the SQL dump.
// Only application-specific tables (resignation, assets, etc.) are synced.
sequelize.sync({ alter: true }).then(async () => {
  console.log('✅ MySQL Connected & App Tables Synced!');
  console.log('   Login credentials are read from tbl_employee (SQL dump).');
}).catch(err => {
  console.error('❌ MySQL connection failed:', err.message);
  process.exit(1);
});

// ── Express App ────────────────────────────────────────────────────────────────
const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Pakka API is running with MySQL ✅');
});

// ── Routes ─────────────────────────────────────────────────────────────────────
console.log("LOADING AUTH ROUTES...");
app.use('/api/auth', require('./routes/authRoutes'));app.use('/api/exit-requests',require('./routes/resignationRoutes'));
app.use('/api/assets',       require('./routes/assetRoutes'));
app.use('/api/clearance',    require('./routes/clearanceRoutes'));
app.use('/api/exit-interviews', require('./routes/exitInterviewRoutes'));
app.use('/api/settlements',  require('./routes/settlementRoutes'));
app.use('/api/demo',         require('./routes/demoRoutes'));  // 🔄 Demo Reset Route

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
