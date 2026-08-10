const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');
const TblEmployee = require('../models/TblEmployee');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function migratePasswords() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected.');

    const employees = await TblEmployee.find({});
    console.log(`Found ${employees.length} employees to migrate.`);

    let count = 0;
    for (const emp of employees) {
      if (emp.plane_password) {
        // Only hash if it's not already a bcrypt hash (bcrypt hashes start with $2)
        if (!emp.password || !emp.password.startsWith('$2')) {
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(emp.plane_password, salt);
          
          emp.password = hashedPassword;
          emp.plane_password = ''; // Clear plain text password for security
          
          await emp.save();
          count++;
        }
      }
    }

    console.log(`🎉 Successfully hashed passwords for ${count} employees.`);
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

migratePasswords();
