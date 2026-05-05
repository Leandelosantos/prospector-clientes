'use strict';

const sequelize = require('../config/database');
const User = require('./User');
const Branch = require('./Branch');
const Prospect = require('./Prospect');
const Interaction = require('./Interaction');
const Setting = require('./Setting');
const AuditLog = require('./AuditLog');

// User associations
User.hasMany(Prospect, { foreignKey: 'assigned_to', as: 'assignedProspects' });
User.hasMany(Interaction, { foreignKey: 'user_id', as: 'interactions' });
User.hasMany(AuditLog, { foreignKey: 'user_id', as: 'auditLogs' });

// Branch associations
Branch.hasMany(Prospect, { foreignKey: 'origin_branch_id', as: 'prospects' });

// Prospect associations
Prospect.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignedUser' });
Prospect.belongsTo(Branch, { foreignKey: 'origin_branch_id', as: 'originBranch' });
Prospect.hasMany(Interaction, { foreignKey: 'prospect_id', as: 'interactions' });

// Interaction associations
Interaction.belongsTo(Prospect, { foreignKey: 'prospect_id', as: 'prospect' });
Interaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// AuditLog associations
AuditLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = { sequelize, User, Branch, Prospect, Interaction, Setting, AuditLog };
