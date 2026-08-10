/**
 * seedMongo.js — Parse SQL dump files and seed data into MongoDB Atlas
 * 
 * Usage: node seedMongo.js
 * 
 * This script:
 * 1. Reads tbl_employee.sql and tbl_leaders.sql
 * 2. Parses all INSERT INTO statements
 * 3. Inserts data into MongoDB Atlas collections
 */

const mongoose = require('mongoose');
const fs       = require('fs');
const path     = require('path');
const dotenv   = require('dotenv');

dotenv.config();

// Import models
const TblEmployee = require('./models/TblEmployee');
const TblLeader   = require('./models/TblLeader');

// ── SQL INSERT Parser ──────────────────────────────────────────────────────────
function parseSQLInserts(sqlContent, columnNames) {
  const rows = [];
  
  // Match all value tuples: (...), (...), ...
  // The INSERT statement may span multiple lines
  const insertRegex = /INSERT\s+INTO\s+[^\(]+\([^)]+\)\s+VALUES\s*/gi;
  const insertMatch = insertRegex.exec(sqlContent);
  if (!insertMatch) return rows;

  // Get everything after VALUES
  const valuesStr = sqlContent.slice(insertMatch.index + insertMatch[0].length);
  
  // Parse individual row tuples
  let i = 0;
  while (i < valuesStr.length) {
    // Find opening paren
    const openParen = valuesStr.indexOf('(', i);
    if (openParen === -1) break;
    
    // Find matching closing paren (handle nested quotes)
    let depth = 1;
    let j = openParen + 1;
    let inString = false;
    let stringChar = null;
    
    while (j < valuesStr.length && depth > 0) {
      const ch = valuesStr[j];
      
      if (inString) {
        if (ch === stringChar) {
          // Check for escaped quote
          if (j + 1 < valuesStr.length && valuesStr[j + 1] === stringChar) {
            j++; // skip escaped quote
          } else {
            inString = false;
          }
        } else if (ch === '\\') {
          j++; // skip escaped character
        }
      } else {
        if (ch === '\'' || ch === '"') {
          inString = true;
          stringChar = ch;
        } else if (ch === '(') {
          depth++;
        } else if (ch === ')') {
          depth--;
        }
      }
      j++;
    }
    
    if (depth === 0) {
      const tupleStr = valuesStr.slice(openParen + 1, j - 1);
      const values = parseTupleValues(tupleStr);
      
      if (values.length === columnNames.length) {
        const row = {};
        columnNames.forEach((col, idx) => {
          row[col] = values[idx];
        });
        rows.push(row);
      }
    }
    
    i = j;
  }
  
  return rows;
}

function parseTupleValues(tupleStr) {
  const values = [];
  let i = 0;
  let current = '';
  let inString = false;
  let stringChar = null;
  
  while (i < tupleStr.length) {
    const ch = tupleStr[i];
    
    if (inString) {
      if (ch === stringChar) {
        if (i + 1 < tupleStr.length && tupleStr[i + 1] === stringChar) {
          current += ch;
          i++;
        } else {
          inString = false;
        }
      } else if (ch === '\\') {
        i++;
        if (i < tupleStr.length) {
          const nextCh = tupleStr[i];
          if (nextCh === 'n') current += '\n';
          else if (nextCh === 'r') current += '\r';
          else if (nextCh === 't') current += '\t';
          else current += nextCh;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '\'' || ch === '"') {
        inString = true;
        stringChar = ch;
      } else if (ch === ',') {
        values.push(cleanValue(current.trim()));
        current = '';
        i++;
        continue;
      } else {
        current += ch;
      }
    }
    i++;
  }
  
  values.push(cleanValue(current.trim()));
  return values;
}

function cleanValue(val) {
  if (val === 'NULL' || val === 'null') return null;
  // Remove surrounding quotes if any remain
  if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
    return val.slice(1, -1);
  }
  // Try to parse as number
  if (/^-?\d+$/.test(val)) return parseInt(val, 10);
  if (/^-?\d+\.\d+$/.test(val)) return parseFloat(val);
  return val;
}

// ── Employee columns from SQL (matching the INSERT statement order) ────────────
const employeeColumns = [
  'emp_id', 'emp_code', 'name', 'birth_date', 'address', 'phone',
  'email_id', 'password', 'plane_password', 'father_name', 'company_id',
  'profile_pic', 'joining_date', 'department_id', 'designation', 'role_id',
  'leader_id', 'reportto', 'alp_format_id', 'sangh_name', 'sangh_code',
  'sangh2', 'emp_cat', 'vpn_number', 'user_type', 'status', 'lp_post',
  'sess_id', 'login_status', 'task_user', 'crm_user', 'added_date',
  'last_login_date'
];

const leaderColumns = [
  'id', 'category', 'emp_code', 'member_name', 'sangh_name', 'sangh_code',
  'sort_order', 'is_active', 'added_by', 'added_on', 'updated_by', 'updated_on',
  'version', 'effective_date', 'esign_by', 'esign_on', 'esign_name', 'esign_designation'
];

// ── Main Seed Function ────────────────────────────────────────────────────────
async function seed() {
  try {
    console.log('🔌 Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB Atlas!\n');

    // ── Seed tbl_employees ──────────────────────────────────────────────────
    const empSqlPath = path.join(__dirname, 'sql_dumps', 'tbl_employee.sql');
    console.log(`📄 Reading: ${empSqlPath}`);
    const empSql = fs.readFileSync(empSqlPath, 'utf-8');
    
    const empRows = parseSQLInserts(empSql, employeeColumns);
    console.log(`   Parsed ${empRows.length} employee rows from SQL`);
    
    if (empRows.length > 0) {
      // Only keep fields that our Mongoose model uses
      const empDocs = empRows.map(row => ({
        emp_id:        row.emp_id,
        emp_code:      row.emp_code || '',
        name:          row.name || '',
        birth_date:    row.birth_date || '',
        address:       row.address || '',
        phone:         row.phone || '',
        email_id:      row.email_id || '',
        password:      row.password || '',
        plane_password:row.plane_password || '',
        father_name:   row.father_name || '',
        company_id:    row.company_id || 0,
        profile_pic:   row.profile_pic || '',
        joining_date:  row.joining_date || '',
        department_id: row.department_id || 0,
        designation:   row.designation || '',
        role_id:       row.role_id || 0,
        leader_id:     row.leader_id || '',
        reportto:      row.reportto || null,
        user_type:     row.user_type || 0,
        status:        row.status || 0,
        sess_id:       row.sess_id || null,
        login_status:  row.login_status || 0,
        sangh_code:    row.sangh_code || null,
        sangh_name:    row.sangh_name || null,
      }));

      // Clear existing and insert
      await TblEmployee.deleteMany({});
      console.log('   🗑️  Cleared existing tbl_employees');
      
      // Insert in batches of 100 to avoid memory issues
      const batchSize = 100;
      for (let i = 0; i < empDocs.length; i += batchSize) {
        const batch = empDocs.slice(i, i + batchSize);
        await TblEmployee.insertMany(batch, { ordered: false });
        process.stdout.write(`   ✅ Inserted ${Math.min(i + batchSize, empDocs.length)}/${empDocs.length} employees\r`);
      }
      console.log(`\n   ✅ Total employees seeded: ${empDocs.length}`);
    }

    // ── Seed tbl_leaders ──────────────────────────────────────────────────
    const leaderSqlPath = path.join(__dirname, 'sql_dumps', 'tbl_leaders.sql');
    console.log(`\n📄 Reading: ${leaderSqlPath}`);
    const leaderSql = fs.readFileSync(leaderSqlPath, 'utf-8');
    
    const leaderRows = parseSQLInserts(leaderSql, leaderColumns);
    console.log(`   Parsed ${leaderRows.length} leader rows from SQL`);
    
    if (leaderRows.length > 0) {
      const leaderDocs = leaderRows.map(row => ({
        id:                row.id,
        category:          row.category,
        emp_code:          row.emp_code || '',
        member_name:       row.member_name || null,
        sangh_name:        row.sangh_name || null,
        sangh_code:        row.sangh_code || '',
        sort_order:        row.sort_order || 0,
        is_active:         row.is_active ?? 1,
        added_by:          row.added_by || null,
        added_on:          row.added_on ? new Date(row.added_on) : null,
        updated_by:        row.updated_by || null,
        updated_on:        row.updated_on ? new Date(row.updated_on) : null,
        version:           row.version || 1,
        effective_date:    row.effective_date ? new Date(row.effective_date) : null,
        esign_by:          row.esign_by || null,
        esign_on:          row.esign_on ? new Date(row.esign_on) : null,
        esign_name:        row.esign_name || null,
        esign_designation: row.esign_designation || null,
      }));

      await TblLeader.deleteMany({});
      console.log('   🗑️  Cleared existing tbl_leaders');
      
      await TblLeader.insertMany(leaderDocs, { ordered: false });
      console.log(`   ✅ Total leaders seeded: ${leaderDocs.length}`);
    }

    console.log('\n🎉 Seeding completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('You can now start the server with: npm run dev');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
