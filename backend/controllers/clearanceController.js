const Clearance = require('../models/Clearance');
const User = require('../models/TblEmployee');

exports.initializeClearances = async (req, res) => {
  try {
    const { resignationId } = req.body;
    const departments = ['IT', 'HR'];
    const clearances = await Promise.all(
      departments.map(dept =>
        Clearance.create({ resignationId, department: dept, status: 'Pending' })
      )
    );
    res.status(201).json(clearances);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getClearancesForResignation = async (req, res) => {
  try {
    const clearances = await Clearance.find({ resignationId: req.params.resignationId }).lean();

    // Manually populate approver name
    const results = await Promise.all(clearances.map(async (c) => {
      let approverName = null;
      if (c.approvedBy) {
        const approver = await User.findOne({ emp_id: c.approvedBy }).select('name').lean();
        approverName = approver ? approver.name : null;
      }
      return {
        ...c,
        id: c._id,
        approver: approverName ? { name: approverName } : null
      };
    }));

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateClearanceStatus = async (req, res) => {
  try {
    const { status, comment, details } = req.body;
    const clearance = await Clearance.findById(req.params.id);
    if (!clearance) return res.status(404).json({ message: 'Clearance not found' });

    clearance.status = status;
    clearance.comment = comment;
    clearance.approvedBy = req.user.id;
    if (details !== undefined) clearance.details = details;

    await clearance.save();
    res.json(clearance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
