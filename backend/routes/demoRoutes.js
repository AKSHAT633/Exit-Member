const express = require('express');
const router  = express.Router();

const TblEmployee  = require('../models/TblEmployee');
const Resignation  = require('../models/Resignation');
const KtTask       = require('../models/KtTask');
const Asset        = require('../models/Asset');
const Clearance    = require('../models/Clearance');
const ExitInterview = require('../models/ExitInterview');
const Settlement   = require('../models/Settlement');

// ── POST /api/demo/reset ───────────────────────────────────────────────────────
// App-specific tables clear karo (tbl_employee ko TOUCH nahi karo)
router.post('/reset', async (req, res) => {
  try {
    console.log('\n🔄 Demo Reset Starting...');

    // Delete app-specific collections in dependency order
    await Settlement.deleteMany({});
    await ExitInterview.deleteMany({});
    await Clearance.deleteMany({});
    await KtTask.deleteMany({});
    await Asset.deleteMany({});
    await Resignation.deleteMany({});

    console.log('🗑️  App collections cleared! (tbl_employees untouched)');

    res.json({
      success: true,
      message: '✅ Demo reset successful! All exit/clearance data cleared. Login credentials from tbl_employees remain intact.',
      note: 'Use your Pakka emp_code & password to log in.'
    });

  } catch (error) {
    console.error('❌ Demo reset failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ── GET /api/demo/status ───────────────────────────────────────────────────────
router.get('/status', async (req, res) => {
  try {
    const employeeCount    = await TblEmployee.countDocuments();
    const resignationCount = await Resignation.countDocuments();
    const ktTaskCount      = await KtTask.countDocuments();
    const clearanceCount   = await Clearance.countDocuments();

    const resignations = await Resignation.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Manually populate employee info
    const enriched = await Promise.all(resignations.map(async (r) => {
      const emp = await TblEmployee.findOne({ emp_code: r.employeeId }).select('name email_id').lean();
      return {
        id:       r._id,
        employee: emp ? emp.name : 'Unknown',
        email:    emp ? emp.email_id : '',
        reason:   r.reason,
        status:   r.status,
        createdAt: r.createdAt
      };
    }));

    res.json({
      database: 'pakka_eems (MongoDB Atlas)',
      collections: {
        tbl_employees: employeeCount,
        resignations: resignationCount,
        kt_tasks:    ktTaskCount,
        clearances:  clearanceCount,
      },
      latest_resignations: enriched
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
