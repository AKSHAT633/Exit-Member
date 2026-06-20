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

    // Delete app-specific tables in dependency order
    await Settlement.destroy({ where: {}, truncate: false });
    await ExitInterview.destroy({ where: {}, truncate: false });
    await Clearance.destroy({ where: {}, truncate: false });
    await KtTask.destroy({ where: {}, truncate: false });
    await Asset.destroy({ where: {}, truncate: false });
    await Resignation.destroy({ where: {}, truncate: false });

    console.log('🗑️  App tables cleared! (tbl_employee untouched)');

    res.json({
      success: true,
      message: '✅ Demo reset successful! All exit/clearance data cleared. Login credentials from tbl_employee remain intact.',
      note: 'Use your Pakka email & password (from tbl_employee) to log in.'
    });

  } catch (error) {
    console.error('❌ Demo reset failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ── GET /api/demo/status ───────────────────────────────────────────────────────
router.get('/status', async (req, res) => {
  try {
    const employeeCount    = await TblEmployee.count();
    const resignationCount = await Resignation.count();
    const ktTaskCount      = await KtTask.count();
    const clearanceCount   = await Clearance.count();

    const resignations = await Resignation.findAll({
      include: [{ model: TblEmployee, as: 'employee', attributes: ['name', 'email_id'] }],
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    res.json({
      database: 'employee_exit',
      tables: {
        tbl_employee: employeeCount,
        resignations: resignationCount,
        kt_tasks:    ktTaskCount,
        clearances:  clearanceCount,
      },
      latest_resignations: resignations.map(r => ({
        id:       r.id,
        employee: r.employee ? r.employee.name : 'Unknown',
        email:    r.employee ? r.employee.email_id : '',
        reason:   r.reason,
        status:   r.status,
        createdAt: r.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
