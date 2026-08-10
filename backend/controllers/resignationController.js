const mongoose               = require('mongoose');
const Resignation            = require('../models/Resignation');
const KtTask                 = require('../models/KtTask');
const User                   = require('../models/TblEmployee');
const Clearance              = require('../models/Clearance');
const TblLeader              = require('../models/TblLeader');
const nodemailer             = require('nodemailer');

// ── Email Helper ───────────────────────────────────────────────────────────────
async function simulateEmail({ to, subject, body }) {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`[EMAIL INITIATED]`);
  console.log(`  To      : ${to}`);
  console.log(`  Subject : ${subject}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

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
    const mailOptions = {
      from: `"PAKKA EEMS" <${process.env.EMAIL_USER || 'admin@pakka.com'}>`,
      to, subject, text: body
    };
    if (arguments[0].attachments) {
      mailOptions.attachments = arguments[0].attachments;
    }
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email dispatched!');
    if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your-email@gmail.com') {
      console.log('👉 View: %s', nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.error('Error sending email:', error);
  }
}


// Helper to get full resignation with related data
async function getFullResignation(id) {
  const resignation = await Resignation.findById(id).lean();
  if (!resignation) return null;

  // Manually populate employee, leader, and ktTasks
  const [employee, leaderUser, ktTasks] = await Promise.all([
    User.findOne({ emp_code: resignation.employeeId })
      .select('emp_id name email_id designation department_id joining_date emp_code leader_id')
      .lean(),
    resignation.leaderId
      ? User.findOne({ emp_code: resignation.leaderId }).select('emp_id name email_id').lean()
      : null,
    KtTask.find({ resignationId: resignation._id }).lean()
  ]);

  return {
    ...resignation,
    id: resignation._id,
    employee: employee || null,
    leaderUser: leaderUser || null,
    ktTasks: ktTasks || []
  };
}

function formatResignation(r) {
  return {
    id: r.id || r._id,
    employeeId: r.employeeId,
    employeeName: r.employee ? r.employee.name : 'Unknown',
    employeeEmail: r.employee ? r.employee.email_id : '',
    department: r.employee ? String(r.employee.department_id) : '',
    joiningDate: r.employee ? r.employee.joining_date : '',
    empId: r.employee ? r.employee.emp_code : '',
    leaderId: r.leaderId,
    leaderName: r.leaderUser ? r.leaderUser.name : 'Bob Leader',
    reason: r.reason,
    detailedReason: r.detailedReason || '',
    status: r.status,
    submittedAt: r.resignationDate,
    lastWorkingDate: r.lastWorkingDay,
    leaderComment: r.leaderComment || '',
    hrComment: r.hrComment || '',
    ktTasks: r.ktTasks || [],
    ktDocumentUrl: r.ktDocumentUrl || '',
    ktSuccessor: r.ktSuccessor || '',
    ktSuccessors: Array.isArray(r.ktSuccessors) ? r.ktSuccessors : [],
    ktCompletionPercentage: r.ktCompletionPercentage || 0,
    ktNotes: r.ktNotes || '',
    exitInterviewCompleted: r.exitInterviewCompleted || false,
    settlementCompleted: r.settlementCompleted || false,
    personalEmail: r.personalEmail || '',
    personalPhone: r.personalPhone || '',
    communicationAddress: r.communicationAddress || '',
    assetReturnMethod: r.assetReturnMethod || 'In-Person',
    assetReturnDate: r.assetReturnDate || '',
    assetReturnTimeSlot: r.assetReturnTimeSlot || '',
    revokeResponse: r.revokeResponse || null,
    revokeComment: r.revokeComment || '',
    farewellEmailSent: r.farewellEmailSent || false,
    exitType: r.exitType || 'Resignation',
    lastWorkingDayChangeReason: r.lastWorkingDayChangeReason || '',
    employeeRevokeReason: r.employeeRevokeReason || ''
  };
}

// ── GET AVAILABLE LEADERS (for dropdown on resignation form) ──────────────────
// Returns the list of leaders an employee can send their resignation to.
// SS / SS1  → 1 leader from tbl_employee via leader_id field
// Others    → sanghrakshaks from tbl_leaders (category='sanghrakshak') for their sangh_code
//             If none found in tbl_leaders → fallback to ALL sewaks
exports.getAvailableLeaders = async (req, res) => {
  try {
    const employee = await User.findOne({ emp_id: req.user.id });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const sanghCode = (employee.sangh_code || '').trim().toUpperCase();
    // 1. Use leader_id from tbl_employee (prioritize for everyone)
    if (employee.leader_id && employee.leader_id !== '0' && employee.leader_id !== 'Select Leader' && employee.leader_id !== '') {
      const leaderRecord = await User.findOne({
        emp_code: employee.leader_id, status: 0
      }).select('emp_id name email_id designation emp_code');
      if (leaderRecord) {
        return res.json({
          type: 'single',
          leaders: [{
            emp_id:      leaderRecord.emp_id,
            name:        leaderRecord.name,
            email:       leaderRecord.email_id,
            designation: leaderRecord.designation,
            emp_code:    leaderRecord.emp_code,
            source:      'tbl_employee_leader_id'
          }]
        });
      }
    }

    // 2. For non-SS/SS1, find sanghrakshak in tbl_leaders for their sangh_code
    let leaderEntries = [];
    if (sanghCode && sanghCode !== 'SELECT SANGH CODE') {
      leaderEntries = await TblLeader.find({
        sangh_code: employee.sangh_code, category: 'sanghrakshak', is_active: 0
      });
    }

    // 3. If no sanghrakshak found, fallback to ALL sewaks
    if (leaderEntries.length === 0) {
      leaderEntries = await TblLeader.find({
        category: 'sewak', is_active: 0
      });
    }

    if (leaderEntries.length > 0) {
      const leaders = [];
      for (const entry of leaderEntries) {
        if (!entry.emp_code) continue;
        const empRecord = await User.findOne({
          emp_code: entry.emp_code, status: 0
        }).select('emp_id name email_id designation emp_code');
        
        if (empRecord) {
          if (!leaders.some(l => l.emp_code === empRecord.emp_code)) {
            leaders.push({
              emp_id:      empRecord.emp_id,
              name:        empRecord.name,
              email:       empRecord.email_id,
              designation: empRecord.designation,
              emp_code:    empRecord.emp_code,
              source:      'tbl_leaders'
            });
          }
        } else {
          // Fallback if not found in tbl_employee
          if (!leaders.some(l => l.emp_code === entry.emp_code)) {
            leaders.push({
              emp_id:      null,
              name:        entry.member_name,
              email:       '',
              designation: '',
              emp_code:    entry.emp_code,
              source:      'tbl_leaders'
            });
          }
        }
      }
      
      if (leaders.length > 0) {
        return res.json({
          type: leaders.length === 1 ? 'single' : 'multiple',
          leaders
        });
      }
    }

    return res.json({ type: 'none', leaders: [] });
  } catch (error) {
    console.error('getAvailableLeaders error:', error);
    res.status(500).json({ error: error.message });
  }
};


// ── CREATE ─────────────────────────────────────────────────────────────────────
exports.createResignation = async (req, res) => {
  try {
    const { reason, detailedReason, selectedLeaderId } = req.body;

    const employee = await User.findOne({ emp_id: req.user.id });

    // ── Leader Resolution Logic ────────────────────────────────────────────────
    let leaderId = null;
    const sanghCode = employee ? employee.sangh_code : null;
    const sc = (sanghCode || '').trim().toUpperCase();
    const isSS = sc === 'SS' || sc === 'SS1';

    if (selectedLeaderId) {
      // Employee explicitly chose a leader from the dropdown
      const selectedId = parseInt(selectedLeaderId, 10);
      if (!isNaN(selectedId)) {
        const leaderRecord = await User.findOne({ emp_id: selectedId });
        if (leaderRecord) leaderId = leaderRecord.emp_code;
      } else {
        leaderId = selectedLeaderId; // In case frontend already sends emp_code
      }
    } else if (employee) {
      if (isSS) {
        if (employee.leader_id && employee.leader_id !== '0' && employee.leader_id !== 'Select Leader') {
          leaderId = employee.leader_id;
        }
      } else {
        if (sanghCode) {
          const leaderEntry = await TblLeader.findOne({
            sangh_code: sanghCode, category: 'sanghrakshak', is_active: 0
          });
          if (leaderEntry && leaderEntry.emp_code) {
            leaderId = leaderEntry.emp_code;
          }
        }
      }
    }

    const lastWorkingDay = new Date();
    lastWorkingDay.setMonth(lastWorkingDay.getMonth() + 1);

    const resignation = await Resignation.create({
      employeeId: employee ? employee.emp_code : req.user.id,
      leaderId,
      reason,
      detailedReason: detailedReason || 'No further details provided',
      lastWorkingDay,
    });

    // Create default KT tasks
    const defaultKtTasks = [
      { resignationId: resignation._id, description: 'Handover code repository and local environments', status: 'Pending' },
      { resignationId: resignation._id, description: 'Credentials/access key handoff & documentation', status: 'Pending' },
      { resignationId: resignation._id, description: 'Briefing the successor on ongoing tasks', status: 'Pending' }
    ];
    await KtTask.insertMany(defaultKtTasks);

    // Notify leader
    if (leaderId) {
      const leader = await User.findOne({ emp_code: leaderId });
      if (leader) {
        simulateEmail({
          to: leader.email_id,
          subject: 'New Resignation Request Submitted',
          body: `Dear ${leader.name},\n\n${employee.name} has submitted a resignation request.\nReason: ${reason}\nProposed Last Working Day: ${lastWorkingDay.toDateString()}\n\nPlease log in to review.\n\nRegards,\nPAKKA EEMS`
        });
      }
    }

    const full = await getFullResignation(resignation._id);
    res.status(201).json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── GET ALL ────────────────────────────────────────────────────────────────────
exports.getAllResignations = async (req, res) => {
  try {
    const emp = await User.findOne({ emp_id: req.user.id });
    const empCode = emp ? emp.emp_code : null;

    const where = {};
    if (req.query.type === 'my') {
      where.employeeId = empCode;
    } else if (req.query.type === 'team') {
      where.leaderId = empCode;
    } else {
      if (req.user.role === 'Employee') where.employeeId = empCode;
      else if (req.user.role === 'Leader') where.leaderId = empCode;
    }

    const resignations = await Resignation.find(where).sort({ createdAt: -1 }).lean();

    // Manually populate for each resignation
    const results = await Promise.all(resignations.map(async (r) => {
      const [employee, leaderUser, ktTasks] = await Promise.all([
        User.findOne({ emp_code: r.employeeId })
          .select('emp_id name email_id designation department_id joining_date emp_code leader_id')
          .lean(),
        r.leaderId
          ? User.findOne({ emp_code: r.leaderId }).select('emp_id name email_id').lean()
          : null,
        KtTask.find({ resignationId: r._id }).lean()
      ]);
      return formatResignation({
        ...r,
        id: r._id,
        employee,
        leaderUser,
        ktTasks
      });
    }));

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── GET BY ID ──────────────────────────────────────────────────────────────────
exports.getResignationById = async (req, res) => {
  try {
    const resignation = await getFullResignation(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Not found' });
    res.json(formatResignation(resignation));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── APPROVE ────────────────────────────────────────────────────────────────────
exports.approveResignation = async (req, res) => {
  try {
    const resignation = await Resignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Not found' });

    const update = { status: 'Approved' };
    if (req.user.role === 'Leader') { update.leaderComment = req.body.comment; update.revokeResponse = null; }
    else if (req.user.role === 'HR') update.hrComment = req.body.comment;

    Object.assign(resignation, update);
    await resignation.save();

    // Auto-create clearances
    const departments = ['IT', 'HR'];
    for (const dept of departments) {
      const exists = await Clearance.findOne({ resignationId: resignation._id, department: dept });
      if (!exists) await Clearance.create({ resignationId: resignation._id, department: dept, status: 'Pending' });
    }

    const employee = await User.findOne({ emp_code: resignation.employeeId });
    if (employee) {
      simulateEmail({
        to: employee.email_id,
        subject: 'Your Resignation Has Been Approved',
        body: `Dear ${employee.name},\n\nYour resignation has been APPROVED.\nComment: ${update.leaderComment || update.hrComment || 'No comment provided.'}\n\nPlease complete your offboarding checklist.\n\nRegards,\nPAKKA EEMS`
      });
    }

    const full = await getFullResignation(resignation._id);
    res.json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── REJECT ─────────────────────────────────────────────────────────────────────
exports.rejectResignation = async (req, res) => {
  try {
    const resignation = await Resignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Not found' });

    const update = { status: 'Rejected' };
    if (req.user.role === 'Leader') update.leaderComment = req.body.comment;
    else if (req.user.role === 'HR') update.hrComment = req.body.comment;

    Object.assign(resignation, update);
    await resignation.save();

    const employee = await User.findOne({ emp_code: resignation.employeeId });
    if (employee) {
      simulateEmail({
        to: employee.email_id,
        subject: 'Your Resignation Has Been Rejected',
        body: `Dear ${employee.name},\n\nYour resignation has been REJECTED.\nComment: ${update.leaderComment || 'No comment provided.'}\n\nRegards,\nPAKKA EEMS`
      });
    }

    const full = await getFullResignation(resignation._id);
    res.json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── REVOKE ─────────────────────────────────────────────────────────────────────
exports.revokeResignation = async (req, res) => {
  try {
    const resignation = await Resignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Not found' });

    const update = { status: 'Revoked', revokeResponse: null, revokeComment: '' };
    if (req.user.role === 'Leader') update.leaderComment = req.body.comment;
    else if (req.user.role === 'HR') update.hrComment = req.body.comment;

    Object.assign(resignation, update);
    await resignation.save();

    const employee = await User.findOne({ emp_code: resignation.employeeId });
    if (employee) {
      simulateEmail({
        to: employee.email_id,
        subject: '⚠️ Your Resignation Has Been Revoked by Your Leader',
        body: `Dear ${employee.name},\n\nYour resignation has been REVOKED by your Leader.\nLeader's Comment: "${update.leaderComment || 'No comment provided.'}"\n\nOptions:\n✅ Option 1 — Accept the revocation and CONTINUE working.\n🔄 Option 2 — Re-submit your resignation back to your Leader.\n\nPlease log in to respond.\n\nRegards,\nPAKKA EEMS`
      });
    }

    const full = await getFullResignation(resignation._id);
    res.json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── RESPOND TO REVOKE ──────────────────────────────────────────────────────────
exports.respondToRevoke = async (req, res) => {
  try {
    const { response, comment } = req.body;
    if (!['AcceptRevoke', 'ResubmitToLeader'].includes(response)) {
      return res.status(400).json({ message: 'Invalid response.' });
    }

    const resignation = await Resignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found.' });
    if (resignation.status !== 'Revoked') return res.status(400).json({ message: 'Can only respond to a Revoked resignation.' });

    const employee = await User.findOne({ emp_code: resignation.employeeId });
    const leader   = resignation.leaderId ? await User.findOne({ emp_code: resignation.leaderId }) : null;

    const update = { revokeResponse: response, revokeComment: comment || '' };

    if (response === 'AcceptRevoke') {
      update.status = 'Rejected';
      simulateEmail({
        to: leader?.email_id || 'leader@pakka.com',
        subject: `${employee?.name} Accepted the Revocation`,
        body: `${employee?.name} has ACCEPTED the revocation. They will continue working.\n\nRegards,\nPAKKA EEMS`
      });
    } else {
      update.status = 'Pending';
      update.leaderComment = '';
      simulateEmail({
        to: leader?.email_id || 'leader@pakka.com',
        subject: `⚠️ ${employee?.name} Re-submitted Their Resignation`,
        body: `${employee?.name} has DECLINED the revocation and RE-SUBMITTED their resignation.\nNote: "${comment || 'No additional note.'}"\n\nRegards,\nPAKKA EEMS`
      });
    }

    Object.assign(resignation, update);
    await resignation.save();
    const full = await getFullResignation(resignation._id);
    res.json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── KT UPDATE ──────────────────────────────────────────────────────────────────
exports.updateKT = async (req, res) => {
  try {
    const { ktSuccessor, ktDocumentUrl, ktTasks } = req.body;
    const resignation = await Resignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    if (ktSuccessor !== undefined) resignation.ktSuccessor = ktSuccessor;
    if (ktDocumentUrl !== undefined) resignation.ktDocumentUrl = ktDocumentUrl;
    await resignation.save();

    // Update KT tasks if provided
    if (ktTasks !== undefined) {
      await KtTask.deleteMany({ resignationId: resignation._id });
      const newTasks = ktTasks.map(t => ({ resignationId: resignation._id, description: t.description, status: t.status || 'Pending' }));
      await KtTask.insertMany(newTasks);
    }

    const full = await getFullResignation(resignation._id);
    res.json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── CONTACT DETAILS UPDATE ─────────────────────────────────────────────────────
exports.updateContactDetails = async (req, res) => {
  try {
    const { personalEmail, personalPhone, communicationAddress, assetReturnMethod, assetReturnDate, assetReturnTimeSlot } = req.body;
    const resignation = await Resignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    if (assetReturnDate) {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(assetReturnDate) ||
        Number.isNaN(new Date(`${assetReturnDate}T00:00:00Z`).getTime())
      ) {
        return res.status(400).json({ message: 'Enter a valid asset return date.' });
      }

      const lastWorkingDate = new Date(resignation.lastWorkingDay).toISOString().slice(0, 10);
      if (assetReturnDate > lastWorkingDate) {
        return res.status(400).json({
          message: 'Asset return date cannot exceed last working day.'
        });
      }
    }

    if (personalEmail !== undefined) resignation.personalEmail = personalEmail;
    if (personalPhone !== undefined) resignation.personalPhone = personalPhone;
    if (communicationAddress !== undefined) resignation.communicationAddress = communicationAddress;
    if (assetReturnMethod !== undefined) resignation.assetReturnMethod = assetReturnMethod;
    if (assetReturnDate !== undefined) resignation.assetReturnDate = assetReturnDate;
    if (assetReturnTimeSlot !== undefined) resignation.assetReturnTimeSlot = assetReturnTimeSlot;

    await resignation.save();
    const full = await getFullResignation(resignation._id);
    res.json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── EXIT COMPLETION ───────────────────────────────────────────────────────────
exports.submitExitCompletion = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      successorEmployeeIds,
      ktCompletionPercentage,
      ktNotes,
      ktTasks,
      personalEmail,
      personalPhone,
      communicationAddress,
      assetReturnMethod,
      assetReturnDate,
      assetReturnTimeSlot
    } = req.body;

    let parsedSuccessors = [];
    if (typeof successorEmployeeIds === 'string') {
      try { parsedSuccessors = JSON.parse(successorEmployeeIds); } catch { parsedSuccessors = []; }
    } else if (Array.isArray(successorEmployeeIds)) {
      parsedSuccessors = successorEmployeeIds;
    }

    let parsedTasks = [];
    if (typeof ktTasks === 'string') {
      try { parsedTasks = JSON.parse(ktTasks); } catch { parsedTasks = []; }
    } else if (Array.isArray(ktTasks)) {
      parsedTasks = ktTasks;
    }

    const resignation = await Resignation.findById(req.params.id).session(session);
    if (!resignation) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Resignation not found' });
    }

    const employee = await User.findOne({ emp_id: req.user.id }).session(session);
    if (!employee) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (req.user.role !== 'HR' && resignation.employeeId !== employee.emp_code) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({ message: 'You cannot update this exit request.' });
    }

    const selectedSuccessors = [...new Set(
      parsedSuccessors.map(String).map(value => value.trim()).filter(Boolean)
    )];

    if (selectedSuccessors.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Select at least one successor.' });
    }

    if (selectedSuccessors.includes(employee.emp_code)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'You cannot select yourself as a successor.' });
    }

    const successorRecords = await User.find({
      emp_code: { $in: selectedSuccessors }
    }).select('emp_code sangh_code').session(session);

    const employeeSangh = (employee.sangh_code || '').trim().toUpperCase();
    const validSuccessorCodes = new Set(
      successorRecords
        .filter(record => (record.sangh_code || '').trim().toUpperCase() === employeeSangh)
        .map(record => record.emp_code)
    );

    if (selectedSuccessors.some(code => !validSuccessorCodes.has(code))) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        message: 'All successors must be employees from your sangh.'
      });
    }

    let finalDocumentUrl = resignation.ktDocumentUrl;
    if (req.file) {
      finalDocumentUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    } else if (req.body.ktDocumentUrl) {
      try {
        const parsed = new URL(String(req.body.ktDocumentUrl).trim());
        if (['http:', 'https:'].includes(parsed.protocol)) {
          finalDocumentUrl = parsed.toString();
        }
      } catch (e) {
        // Not a valid URL, ignore
      }
    }

    const completionPercentage = Number(ktCompletionPercentage);
    if (
      !Number.isInteger(completionPercentage) ||
      completionPercentage < 0 ||
      completionPercentage > 100
    ) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        message: 'KT completion percentage must be between 0 and 100.'
      });
    }

    if (!String(ktNotes || '').trim()) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'KT notes are required.' });
    }

    if (parsedTasks.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'KT handover checklist is required.' });
    }

    if (parsedTasks.some(task => task.status !== 'Completed')) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        message: 'Complete all KT handover checklist items before submitting.'
      });
    }

    if (!assetReturnDate) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Asset return date is required.' });
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(assetReturnDate) ||
      Number.isNaN(new Date(`${assetReturnDate}T00:00:00Z`).getTime())
    ) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Enter a valid asset return date.' });
    }

    const lastWorkingDate = new Date(resignation.lastWorkingDay).toISOString().slice(0, 10);
    if (assetReturnDate > lastWorkingDate) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        message: 'Asset return date cannot exceed last working day.'
      });
    }

    resignation.ktSuccessor = selectedSuccessors.join(',');
    resignation.ktSuccessors = selectedSuccessors;
    resignation.ktDocumentUrl = finalDocumentUrl || '';
    resignation.ktCompletionPercentage = completionPercentage;
    resignation.ktNotes = String(ktNotes).trim();
    resignation.personalEmail = String(personalEmail || '').trim();
    resignation.personalPhone = String(personalPhone || '').trim();
    resignation.communicationAddress = String(communicationAddress || '').trim();
    resignation.assetReturnMethod = assetReturnMethod || 'In-Person';
    resignation.assetReturnDate = assetReturnDate;
    resignation.assetReturnTimeSlot = assetReturnTimeSlot || '';
    await resignation.save({ session });

    await KtTask.deleteMany({ resignationId: resignation._id }, { session });

    await KtTask.insertMany(
      parsedTasks.map(task => ({
        resignationId: resignation._id,
        description: String(task.description || '').trim(),
        status: 'Completed'
      })),
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    const full = await getFullResignation(resignation._id);
    return res.json({
      message: 'Exit completion details submitted successfully.',
      exit: formatResignation(full)
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    return res.status(500).json({ error: error.message });
  }
};

// ── SEND FAREWELL EMAIL ────────────────────────────────────────────────────────
exports.sendFarewellEmail = async (req, res) => {
  try {
    const resignation = await getFullResignation(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    if (resignation.farewellEmailSent) {
      return res.status(400).json({ message: 'Farewell email has already been sent.' });
    }

    const clearances = await Clearance.find({
      resignationId: resignation._id || resignation.id, department: { $in: ['IT', 'HR'] }
    });
    const allCleared = clearances.length >= 2 && clearances.every(c => c.status === 'Approved');
    if (!allCleared) {
      return res.status(400).json({ message: 'Cannot send farewell email — IT and HR clearances must be approved first.' });
    }

    const employee = resignation.employee;
    const leader   = resignation.leaderUser;
    const lastDay  = resignation.lastWorkingDay ? new Date(resignation.lastWorkingDay).toDateString() : 'N/A';
    const joiningDate = employee?.joining_date ? new Date(employee.joining_date).toDateString() : 'N/A';

    let tenureText = '';
    if (employee?.joining_date && resignation.lastWorkingDay) {
      const months = Math.round((new Date(resignation.lastWorkingDay) - new Date(employee.joining_date)) / (1000 * 60 * 60 * 24 * 30));
      tenureText = months >= 12
        ? `${Math.floor(months / 12)} year${Math.floor(months / 12) > 1 ? 's' : ''} ${months % 12 > 0 ? `and ${months % 12} month${months % 12 > 1 ? 's' : ''}` : ''}`
        : `${months} month${months !== 1 ? 's' : ''}`;
    }

    const farewellBody =
      `Dear ${employee.name},\n\n` +
      `On behalf of the entire PAKKA family, we write to you today with a heart full of gratitude.\n\n` +
      `════════════════════════════════════════════════\n` +
      `  🏅  OFFICIAL EXIT CLEARANCE CONFIRMATION\n` +
      `════════════════════════════════════════════════\n` +
      `  Employee Name   : ${employee.name}\n` +
      `  Employee ID     : ${employee.emp_code || 'N/A'}\n` +
      `  Department      : ${employee.department_id || 'N/A'}\n` +
      `  Date of Joining : ${joiningDate}\n` +
      `  Last Working Day: ${lastDay}\n` +
      (tenureText ? `  Total Tenure    : ${tenureText}\n` : '') +
      `────────────────────────────────────────────────\n` +
      `  IT Clearance    : ✅ Approved\n` +
      `  HR Clearance    : ✅ Approved\n` +
      `════════════════════════════════════════════════\n\n` +
      `Wishing you all the best!\n\n` +
      `Warm regards,\n${leader ? leader.name + ' (Your Team Leader)' : 'Your Leadership Team'}\n& The PAKKA HR Team`;

    simulateEmail({ to: employee.email_id, subject: `🌟 Farewell & Best Wishes, ${employee.name}! — PAKKA EEMS`, body: farewellBody });

    if (resignation.personalEmail) {
      simulateEmail({
        to: resignation.personalEmail,
        subject: `🌟 Farewell & Best Wishes, ${employee.name}! — PAKKA EEMS (Personal Copy)`,
        body: `Dear ${employee.name},\n\nThis is your personal copy of the official farewell notice. Your offboarding is complete ✅\n\nWarm regards,\nPAKKA HR Team`
      });
    }

    await Resignation.findByIdAndUpdate(resignation._id || resignation.id, { farewellEmailSent: true });

    res.json({
      message: 'Farewell email sent successfully!',
      sentTo: employee.email_id,
      personalEmail: resignation.personalEmail || null,
      farewellEmailSent: true,
      sentBy: 'HR Department'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── EDIT LAST WORKING DAY ──────────────────────────────────────────────────────
exports.editLastWorkingDay = async (req, res) => {
  try {
    const { newDate, reason } = req.body;
    if (!reason) return res.status(400).json({ message: 'Reason is required.' });

    const resignation = await Resignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    resignation.lastWorkingDay = new Date(newDate);
    resignation.lastWorkingDayChangeReason = reason;
    await resignation.save();

    const full = await getFullResignation(resignation._id);
    res.json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── WITHDRAW RESIGNATION ───────────────────────────────────────────────────────
exports.withdrawResignation = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ message: 'Reason is required to withdraw resignation.' });

    const resignation = await Resignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    if (resignation.exitType === 'Termination') return res.status(400).json({ message: 'Cannot withdraw a termination.' });
    if (resignation.status === 'Completed') return res.status(400).json({ message: 'Cannot withdraw a completed exit request.' });

    resignation.status = 'Withdrawn';
    resignation.employeeRevokeReason = reason;
    await resignation.save();

    if (resignation.leaderId) {
      const leader = await User.findOne({ emp_code: resignation.leaderId });
      if (leader) {
        simulateEmail({
          to: leader.email_id,
          subject: 'An Employee Withdrew Their Resignation',
          body: `An employee has withdrawn their resignation.\nReason: ${reason}\n\nRegards,\nPAKKA EEMS`
        });
      }
    }

    const full = await getFullResignation(resignation._id);
    res.json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── TERMINATE EMPLOYEE ─────────────────────────────────────────────────────────
exports.terminateEmployee = async (req, res) => {
  try {
    const { employeeId, reason, lastWorkingDay } = req.body;
    if (!employeeId || !reason || !lastWorkingDay) {
      return res.status(400).json({ message: 'employeeId, reason, and lastWorkingDay are required.' });
    }

    const employee = await User.findOne({ emp_id: employeeId });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const hr = await User.findOne({ emp_id: req.user.id });

    const resignation = await Resignation.create({
      employeeId: employee.emp_code,
      leaderId: hr ? hr.emp_code : req.user.id,
      reason: 'Involuntary Termination',
      detailedReason: reason,
      lastWorkingDay: new Date(lastWorkingDay),
      exitType: 'Termination',
      status: 'Approved'
    });

    await KtTask.create({ resignationId: resignation._id, description: 'Handover company assets', status: 'Pending' });

    const departments = ['IT', 'HR'];
    for (const dept of departments) {
      await Clearance.create({ resignationId: resignation._id, department: dept, status: 'Pending' });
    }

    simulateEmail({
      to: employee.email_id,
      subject: 'IMPORTANT: Employment Termination Notice',
      body: `Dear ${employee.name},\n\nWe regret to inform you that your employment with PAKKA is being terminated.\nYour last working day is ${new Date(lastWorkingDay).toDateString()}.\nReason: ${reason}\n\nPlease contact HR.\n\nRegards,\nPAKKA EEMS`
    });

    const full = await getFullResignation(resignation._id);
    res.status(201).json(formatResignation(full));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
