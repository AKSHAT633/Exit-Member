const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Resignation = sequelize.define('Resignation', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.STRING, allowNull: false },
  leaderId: { type: DataTypes.STRING, allowNull: true },
  reason: { type: DataTypes.STRING, allowNull: false },
  detailedReason: { type: DataTypes.TEXT, allowNull: false },
  resignationDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  lastWorkingDay: { type: DataTypes.DATE, allowNull: false },
  exitType: { type: DataTypes.ENUM('Resignation', 'Termination'), defaultValue: 'Resignation' },
  status: {
    type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Revoked', 'Completed', 'Terminated', 'Withdrawn'),
    defaultValue: 'Pending'
  },
  leaderComment: { type: DataTypes.TEXT },
  hrComment: { type: DataTypes.TEXT },
  lastWorkingDayChangeReason: { type: DataTypes.TEXT, defaultValue: '' },
  employeeRevokeReason: { type: DataTypes.TEXT, defaultValue: '' },
  ktDocumentUrl: { type: DataTypes.STRING, defaultValue: '' },
  ktSuccessor: { type: DataTypes.STRING, defaultValue: '' },
  ktSuccessors: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '[]',
    get() {
      const value = this.getDataValue('ktSuccessors');
      if (Array.isArray(value)) return value;
      try {
        const parsed = JSON.parse(value || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    },
    set(value) {
      this.setDataValue(
        'ktSuccessors',
        JSON.stringify(Array.isArray(value) ? value : [])
      );
    }
  },
  ktCompletionPercentage: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  ktNotes: { type: DataTypes.TEXT, defaultValue: '' },
  exitInterviewCompleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  settlementCompleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  personalEmail: { type: DataTypes.STRING, defaultValue: '' },
  personalPhone: { type: DataTypes.STRING, defaultValue: '' },
  communicationAddress: { type: DataTypes.TEXT, defaultValue: '' },
  assetReturnMethod: { type: DataTypes.STRING, defaultValue: 'In-Person' },
  assetReturnDate: { type: DataTypes.STRING, defaultValue: '' },
  assetReturnTimeSlot: { type: DataTypes.STRING, defaultValue: '' },
  revokeResponse: { type: DataTypes.ENUM('AcceptRevoke', 'ResubmitToLeader'), allowNull: true },
  revokeComment: { type: DataTypes.TEXT, defaultValue: '' },
  farewellEmailSent: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  tableName: 'resignations',
  timestamps: true,
});

module.exports = Resignation;
