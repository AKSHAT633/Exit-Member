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
    const clearances = await Clearance.findAll({
      where: { resignationId: req.params.resignationId },
      include: [{ model: User, as: 'approver', foreignKey: 'approvedBy', attributes: ['name'] }]
    });
    res.json(clearances);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateClearanceStatus = async (req, res) => {
  try {
    const { status, comment, details } = req.body;
    const clearance = await Clearance.findByPk(req.params.id);
    if (!clearance) return res.status(404).json({ message: 'Clearance not found' });

    const updateData = { status, comment, approvedBy: req.user.id };
    if (details !== undefined) updateData.details = details;

    await clearance.update(updateData);
    res.json(clearance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
