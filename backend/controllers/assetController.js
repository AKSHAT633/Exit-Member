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

    const assets = await Asset.find(where).lean();

    // Manually populate employee name and email
    const results = await Promise.all(assets.map(async (asset) => {
      const employee = await User.findOne({ emp_id: asset.employeeId }).select('name email_id').lean();
      return {
        ...asset,
        id: asset._id,
        employee: employee ? { name: employee.name, email_id: employee.email_id } : null
      };
    }));

    res.json(results);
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
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });

    asset.returnStatus = condition === 'Lost' ? 'Lost' : 'Returned';
    asset.remarks = remarks;
    asset.condition = condition || 'Good';
    asset.returnedAt = new Date();
    await asset.save();

    res.json(asset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
