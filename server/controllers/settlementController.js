const Settlement  = require('../models/Settlement');
const Resignation = require('../models/Resignation');
const User        = require('../models/TblEmployee');

exports.createOrUpdateSettlement = async (req, res) => {
  try {
    const { resignationId, baseSalary, leaveEncashment, bonus, deductions, remarks, status } = req.body;

    const resignation = await Resignation.findByPk(resignationId, {
      include: [{ model: User, as: 'employee' }]
    });
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    const netAmount = Number(baseSalary) + Number(leaveEncashment) + Number(bonus) - Number(deductions);

    let settlement = await Settlement.findOne({ where: { resignationId } });

    if (settlement) {
      await settlement.update({ baseSalary, leaveEncashment, bonus, deductions, netAmount, status: status || settlement.status, remarks });
    } else {
      settlement = await Settlement.create({
        employeeId: resignation.employeeId,
        resignationId,
        baseSalary, leaveEncashment, bonus, deductions, netAmount,
        status: status || 'Pending',
        remarks
      });
    }

    if (status === 'Completed') {
      await resignation.update({ settlementCompleted: true, status: 'Completed' });
    }

    res.status(200).json(settlement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSettlementByResignationId = async (req, res) => {
  try {
    const settlement = await Settlement.findOne({ where: { resignationId: req.params.resignationId } });
    if (!settlement) return res.status(404).json({ message: 'Settlement details not found' });
    res.json(settlement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDocumentData = async (req, res) => {
  try {
    const resignation = await Resignation.findByPk(req.params.resignationId, {
      include: [{ model: User, as: 'employee' }]
    });

    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    const employee = resignation.employee;
    if (!employee) return res.status(404).json({ message: 'Employee user details not found' });

    const joining = employee.joining_date ? new Date(employee.joining_date) : new Date('2023-01-01');
    const exitDate = resignation.lastWorkingDay ? new Date(resignation.lastWorkingDay) : new Date();

    const formattedJoining = joining.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const formattedExit = exitDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const diffTime = Math.abs(exitDate - joining);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const durationYears = (diffDays / 365).toFixed(1);

    res.json({
      companyName: 'Pakka Limited',
      refNo: `PAKKA/EEMS/2026/${String(resignation.id).padStart(6, '0')}`,
      issueDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      employee: {
        name: employee.name,
        employeeId: employee.emp_code || 'N/A',
        department: employee.designation || 'Engineering',
        email: employee.email_id
      },
      duration: `${durationYears} Years`,
      joiningDate: formattedJoining,
      exitDate: formattedExit,
      status: resignation.status,
      resignationDate: new Date(resignation.resignationDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      managerName: 'Bob Manager',
      authorizedSignatory: 'Carol HR (Head of HR & Talent Acquisition)',
      statusTimeline: {
        submitted: resignation.resignationDate,
        managerApproved: resignation.updatedAt,
        clearanceCompleted: resignation.updatedAt,
        settled: resignation.settlementCompleted
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
