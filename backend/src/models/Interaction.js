'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PIPELINE_STATUS = ['nuevo', 'contactado', 'interesado', 'cliente', 'descartado'];

const Interaction = sequelize.define(
  'Interaction',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    prospect_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('whatsapp', 'email', 'llamada', 'visita', 'nota'),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status_before: {
      type: DataTypes.ENUM(...PIPELINE_STATUS),
      allowNull: true,
    },
    status_after: {
      type: DataTypes.ENUM(...PIPELINE_STATUS),
      allowNull: true,
    },
  },
  {
    tableName: 'interactions',
    underscored: true,
    updatedAt: false,
  }
);

module.exports = Interaction;
