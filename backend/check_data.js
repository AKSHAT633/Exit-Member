const { Sequelize } = require('sequelize');
const s = new Sequelize('employee_exit', 'root', '', { host: 'localhost', port: 3306, dialect: 'mysql', logging: false });
s.authenticate()
  .then(() => s.query("SELECT email_id, sangh_code FROM tbl_employee WHERE email_id='amit.tiwari@pakka.com' OR email_id='vivek.mishra@pakka.com'"))
  .then(([r]) => console.log('Data:', r))
  .catch(e => console.error('ERR:', e.message))
  .finally(() => process.exit(0));
