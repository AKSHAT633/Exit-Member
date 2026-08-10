const Settlement  = require('../models/Settlement');
const Resignation = require('../models/Resignation');
const User        = require('../models/TblEmployee');
const { generateRelievingLetter } = require('../utils/pdfGenerator');
const nodemailer  = require('nodemailer');

async function sendSettlementEmail(employee, pdfBuffer) {
  try {
    let transporter;
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.EMAIL_USER !== 'your-email@gmail.com') {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      });
    } else {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email', port: 587, secure: false,
        auth: { user: testAccount.user, pass: testAccount.pass }
      });
    }
    const info = await transporter.sendMail({
      from: `"PAKKA EEMS" <${process.env.EMAIL_USER || 'admin@pakka.com'}>`,
      to: employee.email_id,
      subject: `Your Relieving & Experience Letter - PAKKA EEMS`,
      text: `Dear ${employee.name},\n\nPlease find attached your official Relieving & Experience Letter.\nYour Full and Final Settlement has been processed.\n\nWarm regards,\nPAKKA HR Team`,
      attachments: [{
        filename: `Relieving_Letter_${employee.emp_code}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }]
    });
    console.log('✅ Settlement PDF Email dispatched!');
    if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your-email@gmail.com') {
      console.log('👉 View PDF Email: %s', nodemailer.getTestMessageUrl(info));
    }
  } catch (err) {
    console.error('Error sending settlement email:', err);
  }
}

exports.createOrUpdateSettlement = async (req, res) => {
  try {
    const { resignationId, baseSalary, leaveEncashment, bonus, deductions, remarks, status } = req.body;

    const resignation = await Resignation.findById(resignationId);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    // Manually get employee
    const employee = await User.findOne({ emp_code: resignation.employeeId });

    const netAmount = Number(baseSalary) + Number(leaveEncashment) + Number(bonus) - Number(deductions);

    let settlement = await Settlement.findOne({ resignationId });

    if (settlement) {
      settlement.baseSalary = baseSalary;
      settlement.leaveEncashment = leaveEncashment;
      settlement.bonus = bonus;
      settlement.deductions = deductions;
      settlement.netAmount = netAmount;
      settlement.status = status || settlement.status;
      settlement.remarks = remarks;
      await settlement.save();
    } else {
      settlement = await Settlement.create({
        employeeId: resignation.employeeId,
        resignationId,
        baseSalary, leaveEncashment, bonus, deductions, netAmount,
        status: status || 'Pending',
        remarks
      });
    }

    if (status === 'Completed' && settlement.status === 'Completed') {
      resignation.settlementCompleted = true;
      resignation.status = 'Completed';
      await resignation.save();

      // Automatically generate PDF and email it
      try {
        const pdfBuffer = await generateRelievingLetter(employee, resignation);
        await sendSettlementEmail(employee, pdfBuffer);
      } catch (err) {
        console.error('Error generating PDF:', err);
      }
    }

    res.status(200).json(settlement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSettlementByResignationId = async (req, res) => {
  try {
    const settlement = await Settlement.findOne({ resignationId: req.params.resignationId });
    if (!settlement) return res.status(404).json({ message: 'Settlement details not found' });
    res.json(settlement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDocumentData = async (req, res) => {
  try {
    const resignation = await Resignation.findById(req.params.resignationId);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    const employee = await User.findOne({ emp_code: resignation.employeeId });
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
      refNo: `PAKKA/EEMS/2026/${String(resignation._id).slice(-6).toUpperCase()}`,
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
