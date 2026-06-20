// authController.js — Login using tbl_employee (emp_code + plane_password)
const TblEmployee  = require('../models/TblEmployee');
const TblLeader    = require('../models/TblLeader');
const jwt          = require('jsonwebtoken');
const { Op }       = require('sequelize');

// ── JWT token generator ───────────────────────────────────────────────────────
const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });

// ── Role mapper from tbl_employee fields ──────────────────────────────────────
// user_type=1 → HR/Admin
// SS / SS1 sangh_code wale → ALWAYS Employee (chahe role_id kuch bhi ho)
//   unka leader tbl_employee.leader_id se milta hai
// Other sangh_code + role_id=1 or 2 → Leader
//   unke team members tbl_leaders (sanghrakshaks table) se milte hain
function mapRole(emp) {
  if (emp.user_type === 1) return 'HR';
  // SS / SS1 sangh members are always Employees — they submit resignation to
  // the leader mapped in their leader_id field (tbl_employee)
  const sanghCode = (emp.sangh_code || '').trim().toUpperCase();
  if (sanghCode === 'SS' || sanghCode === 'SS1') return 'Employee';
  
 
}

// ── Resolve Reporting Leader ──────────────────────────────────────────────────
// SS / SS1 → returns emp.leader_id (from tbl_employee)
// Others → returns emp_code of the sanghrakshak from tbl_leaders for their sangh_code
async function resolveReportingLeaderId(emp) {
  const sc = (emp.sangh_code || '').trim().toUpperCase();
  if (sc === 'SS' || sc === 'SS1') {
    return emp.leader_id;
  }
  if (emp.sangh_code) {
    const leaderEntry = await TblLeader.findOne({
      where: { sangh_code: emp.sangh_code, category: 'sanghrakshak', is_active: 0 }
    });
    if (leaderEntry && leaderEntry.emp_code) {
      return leaderEntry.emp_code;
    }
  }
  return null; // no fallback for non-SS/SS1
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────
// Login using emp_code and plane_password from tbl_employee
exports.login = async (req, res) => {
  try {
    const { emp_code, password } = req.body;

    if (!emp_code || !password) {
      return res.status(400).json({ message: 'Employee Code aur password dono required hain' });
    }

    // Find employee by emp_code
    const emp = await TblEmployee.findOne({ where: { emp_code: emp_code.trim() } });

    if (!emp) {
      return res.status(404).json({ message: 'Employee not found. Please check your Employee Code.' });
    }

    // Compare plain password directly with plane_password
    if (emp.plane_password !== password) {
      return res.status(400).json({ message: 'Incorrect password. Please try again.' });
    }

    // ── Async Role Resolution ──────────────────────────────────────────────────
    // user_type=1 → HR
    // Others → check tbl_leaders: if emp_code is a sanghrakshak → Leader
    // Also check tbl_employee: if emp_code is someone's leader_id → Leader
    // else Employee
    let role = 'Employee';
    if (emp.user_type === 1) {
      role = 'HR';
    } else {
      const empSangh = (emp.sangh_code || '').trim().toUpperCase();
      const isSSEmp = empSangh === 'SS' || empSangh === 'SS1';

      if (isSSEmp) {
        // SS/SS1 employees: Leader if they have ANY subordinates mapped to them (any sangh_code)
        const reports = await TblEmployee.findAll({ where: { leader_id: emp.emp_code } });
        if (reports.length > 0) role = 'Leader';
      } else {
        // Non-SS/SS1 employees: Leader if they are sanghrakshak OR sewak in tbl_leaders
        const leaderEntry = await TblLeader.findOne({
          where: { 
            emp_code: emp.emp_code, 
            category: { [Op.in]: ['sanghrakshak', 'sewak'] }, 
            is_active: 0
          }
        });
        if (leaderEntry) role = 'Leader';
      }
    }

    const token = generateToken(emp.emp_id, role);
    const actualLeaderId = await resolveReportingLeaderId(emp);

    return res.json({
      user: {
        id: emp.emp_id,
        name: emp.name,
        email: emp.email_id,
        role,
        employeeId: emp.emp_code,      // emp_code = Employee ID (e.g. M00151)
        roleId: emp.role_id,
        userType: emp.user_type,
        mobile: emp.phone,
        designation: emp.designation,
        leaderId: actualLeaderId,      // Correctly resolved reporting leader
        sanghCode: emp.sangh_code,
        profilePic: emp.profile_pic || '',
      },
      token,
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message });
  }
};


// ── POST /api/auth/register (disabled) ────────────────────────────────────────
exports.register = async (req, res) => {
  return res.status(403).json({
    message: 'Registration disabled. Employees are managed via tbl_employee.'
  });
};

// ── POST /api/auth/forgot-password ────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    const { emp_code } = req.body;

    if (!emp_code) {
      return res.status(400).json({ message: 'Employee Code required' });
    }

    const emp = await TblEmployee.findOne({ where: { emp_code: emp_code.trim() } });

    if (!emp) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    // Simulate sending an email with the existing plain password
    console.log('\n[EMAIL SIMULATED]');
    console.log(`To: ${emp.email_id || 'employee@pakka.com'}`);
    console.log('Subject: Password Reset Request');
    console.log(`Body: Hello ${emp.name},\n\nYour current password is: ${emp.plane_password}\n\nPlease use this to log in to PAKKA EEMS.\n`);

    return res.json({ message: `Password instructions have been sent to ${emp.email_id || 'your email'} (Simulated).` });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: error.message });
  }
};

// ── GET /api/auth/profile (protected) ────────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const emp = await TblEmployee.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'plane_password'] }
    });
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    
    const actualLeaderId = await resolveReportingLeaderId(emp);
    
    // Convert to plain object so we can add the computed leader_id safely
    const empData = emp.toJSON();
    empData.leader_id = actualLeaderId;
    empData.leaderId = actualLeaderId;

    res.json(empData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── GET /api/auth/users (protected) ───────────────────────────────────────────
exports.getAllUsers = async (req, res) => {
  try {
    const employees = await TblEmployee.findAll({
      attributes: ['emp_id', 'name', 'email_id', 'role_id', 'user_type', 'designation', 'emp_code', 'leader_id', 'phone', 'department_id', 'sangh_code']
    });

    // Fetch sanghrakshaks to resolve leader IDs efficiently (for auto-assignment)
    const leaderMap = {};
    const leaders = await TblLeader.findAll({ where: { category: 'sanghrakshak', is_active: 0} });
    leaders.forEach(l => {
      if (l.sangh_code && l.emp_code) {
        leaderMap[l.sangh_code.trim().toUpperCase()] = l.emp_code;
      }
    });

    // Also fetch sewaks because they should also get the Leader role
    const sewaks = await TblLeader.findAll({ where: { category: 'sewak', is_active: 0 } });
    const sewakEmpCodes = sewaks.map(s => s.emp_code).filter(Boolean);

    // Find all leaders by extracting unique leader_ids from ALL employees
    const allLeaderIds = new Set(
      employees
        .map(e => e.leader_id)
        .filter(id => id && id !== 'Select Leader')
    );

    // Map to a format that frontend expects (with role field)
    const sanghrakshakEmpCodes = Object.values(leaderMap);
    const mapped = employees.map(emp => {
      let role = 'Employee';
      const empSangh = (emp.sangh_code || '').trim().toUpperCase();
      const isSSEmp = empSangh === 'SS' || empSangh === 'SS1';

      if (emp.user_type === 1) {
        role = 'HR';
      } else if (isSSEmp) {
        if (allLeaderIds.has(emp.emp_code)) role = 'Leader';
      } else {
        if (sanghrakshakEmpCodes.includes(emp.emp_code) || sewakEmpCodes.includes(emp.emp_code)) {
          role = 'Leader';
        }
      }

      // Resolve Reporting Leader ID
      const sc = (emp.sangh_code || '').trim().toUpperCase();
      let actualLeaderId = emp.leader_id;
      if (sc !== 'SS' && sc !== 'SS1') {
        actualLeaderId = (sc && leaderMap[sc]) ? leaderMap[sc] : null;
      }

      return {
        id: emp.emp_id,
        emp_id: emp.emp_id,
        name: emp.name,
        email: emp.email_id,
        email_id: emp.email_id,
        role,
        role_id: emp.role_id,
        user_type: emp.user_type,
        designation: emp.designation,
        employeeId: emp.emp_code,
        emp_code: emp.emp_code,
        leaderId: actualLeaderId,
        leader_id: actualLeaderId,
        phone: emp.phone,
        department_id: emp.department_id,
      };
    });
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── GET /api/auth/team-members (Leader only) ────────────────────────────────
// SS/SS1 sangh leaders → team members via leader_id in tbl_employee
// Other sangh leaders (sanghrakshaks) → team members whose sangh_code matches
//   the leader's sangh_code in tbl_leaders
exports.getTeamMembers = async (req, res) => {
  try {
    // Step 1: Login kiye hue user ka emp record lo
    const empRecord = await TblEmployee.findByPk(req.user.id, {
      attributes: ['emp_id', 'emp_code', 'name', 'sangh_code', 'role_id', 'user_type']
    });
    if (!empRecord) return res.status(404).json({ message: 'Employee not found' });

    const sanghCode = (empRecord.sangh_code || '').trim().toUpperCase();
    const isSS = sanghCode === 'SS' || sanghCode === 'SS1';

    let members = [];
    let leaderInfo = {
      id:         empRecord.emp_id,
      name:       empRecord.name,
      emp_code:   empRecord.emp_code,
      sangh_code: empRecord.sangh_code,
      sangh_name: '',
      designation: '',
    };

    const { Op } = require('sequelize');

    if (isSS) {
      // For SS/SS1 leaders: fetch employees where leader_id = emp_code AND status = 0 (active)
      members = await TblEmployee.findAll({
        where: { 
          leader_id: empRecord.emp_code,
          status : 0,
        },
        attributes: [
          'emp_id', 'name', 'email_id', 'role_id', 'user_type',
          'designation', 'emp_code', 'leader_id', 'phone',
          'department_id', 'joining_date', 'status', 'sangh_code', 'sangh_name'
        ]
      });
    } else {
      // For non-SS/SS1 leaders: Fetch from tbl_leaders (Sanghrakshak role)
      const sanghrakshakEntries = await TblLeader.findAll({
        where: { emp_code: empRecord.emp_code, category: 'sanghrakshak', is_active: 0 }
      });

      const leaderSanghCodes = sanghrakshakEntries.map(e => e.sangh_code).filter(Boolean);

      if (sanghrakshakEntries.length > 0) {
        leaderInfo.sangh_code = sanghrakshakEntries[0].sangh_code || empRecord.sangh_code;
        leaderInfo.sangh_name = sanghrakshakEntries[0].sangh_name || '';
      }

      // Collect emp_codes of active sanghrakshaks in these sanghs (is_active=1 in tbl_leaders)
      // so they are always included even if their tbl_employee status != 0
      const activeSanghrakshakRows = leaderSanghCodes.length > 0
        ? await TblLeader.findAll({
            where: {
              sangh_code: { [Op.in]: leaderSanghCodes },
              category: 'sanghrakshak',
              is_active: 0
            },
            attributes: ['emp_code']
          })
        : [];
      const activeSanghrakshakEmpCodes = activeSanghrakshakRows
        .map(r => r.emp_code)
        .filter(Boolean);

      if (leaderSanghCodes.length > 0) {
        // Fetch members who are either:
        //   a) Active employees (status=0) in this sangh, OR
        //   b) Active sanghrakshaks (is_active=1 in tbl_leaders) in this sangh
        members = await TblEmployee.findAll({
          where: {
            sangh_code: { [Op.in]: leaderSanghCodes },
            [Op.or]: [
              { status: 0 },  // active tbl_employee
              ...(activeSanghrakshakEmpCodes.length > 0
                ? [{ emp_code: { [Op.in]: activeSanghrakshakEmpCodes } }]
                : [])
            ]
          },
          attributes: [
            'emp_id', 'name', 'email_id', 'role_id', 'user_type',
            'designation', 'emp_code', 'leader_id', 'phone',
            'department_id', 'joining_date', 'status', 'sangh_code', 'sangh_name'
          ]
        });
      }
    }

    // ── Role Resolution for team members ──────────────────────────────────────
    // SS/SS1 members are always Employee (even if role_id=1/2)
    // For others: sanghrakshak entry in tbl_leaders with their emp_code → Leader
    // HR (user_type=1) → HR
    const sanghrakshakRows = await TblLeader.findAll({
      where: { category: 'sanghrakshak' },
      attributes: ['emp_code']
    });
    const sanghrakshakCodes = new Set(
      sanghrakshakRows.map(r => r.emp_code).filter(Boolean)
    );

    const mapped = members.map(emp => {
      let role = 'Employee';
      const sc = (emp.sangh_code || '').trim().toUpperCase();
      if (emp.user_type === 1) {
        role = 'HR';
      } else if (sc !== 'SS' && sc !== 'SS1' && sanghrakshakCodes.has(emp.emp_code)) {
        // Only non-SS/SS1 employees can be Leaders (sanghrakshaks)
        role = 'Leader';
      }

      return {
        id:            emp.emp_id,
        name:          emp.name,
        email:         emp.email_id,
        role,
        designation:   emp.designation,
        employeeId:    emp.emp_code,
        leaderId:      emp.leader_id,
        phone:         emp.phone,
        department_id: emp.department_id,
        joining_date:  emp.joining_date,
        status:        emp.status,
        sanghCode:     emp.sangh_code,
        sanghName:     emp.sangh_name,
      };
    });

    res.json({
      leader: leaderInfo,
      teamMembers: mapped,
      total:       mapped.length,
    });
  } catch (error) {
    console.error('getTeamMembers error:', error);
    res.status(500).json({ error: error.message });
  }
};
exports.getSameSanghMembers = async (req, res) => {
  console.log('🔥 getSameSanghMembers HIT');
  try {
    const empRecord = await TblEmployee.findByPk(req.user.id);

    if (!empRecord) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    const { Op } = require('sequelize');

const members = await TblEmployee.findAll({
  where: {
    sangh_code: empRecord.sangh_code,
    status: 0,  

    name: {
      [Op.notIn]: ['member', 'leader', 'Text']
    },

    emp_code: {
      [Op.notIn]: ['member', 'leader', 'Z00001']
    }
  },

  attributes: [
    'emp_id',
    'emp_code',
    'name',
    'designation',
    'email_id'
  ]
});

    const result = members
      .filter(m => m.emp_code !== empRecord.emp_code)
      .map(m => ({
        id: m.emp_id,
        employeeId: m.emp_code,
        name: m.name,
        designation: m.designation,
        email: m.email_id
      }));

    res.json(result);

  } catch (error) {
    console.error('getSameSanghMembers error:', error);
    res.status(500).json({
      error: error.message
    });
  }
};
