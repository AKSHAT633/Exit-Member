const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('employee_exit', 'root', '', {
  host: 'localhost',
  port: 3306,
  dialect: 'mysql',
  logging: false, // set to console.log to see SQL queries
});

module.exports = sequelize;
