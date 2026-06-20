const Asset = require('../models/Asset');
const User = require('../models/TblEmployee');

exports.getAllAssets = async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'Employee') {
      where.employeeId = req.user.id;
    } else if (req.query.employeeId) {
      where.employeeId = req.query.employeeId;
    }

    const assets = await Asset.findAll({
      where,
      include: [{ model: User, as: 'employee', attributes: ['name', 'email_id'] }]
    });
    res.json(assets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.assignAsset = async (req, res) => {
  try {
    const { employeeId, assetName, assetType, serialNumber } = req.body;
    const asset = await Asset.create({ employeeId, assetName, assetType, serialNumber });
    res.status(201).json(asset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.returnAsset = async (req, res) => {
  try {
    const { remarks, condition } = req.body;
    const asset = await Asset.findByPk(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });

    await asset.update({
      returnStatus: condition === 'Lost' ? 'Lost' : 'Returned',
      remarks,
      condition: condition || 'Good',
      returnedAt: new Date()
    });

    res.json(asset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
