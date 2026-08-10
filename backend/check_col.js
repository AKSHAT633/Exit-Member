const { Sequelize } = require('sequelize');
const s = new Sequelize('employee_exit', 'root', '', { host: 'localhost', port: 3306, dialect: 'mysql', logging: false });
s.authenticate()
  .then(() => s.query("SHOW COLUMNS FROM tbl_employee LIKE '%sang%'"))
  .then(([r]) => console.log('Columns:', r))
  .catch(e => console.error('ERR:', e.message))
  .finally(() => process.exit(0));
