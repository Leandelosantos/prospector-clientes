'use strict';

const { DataTypes } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable('prospects', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      google_place_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      lat: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true,
      },
      lng: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      website: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      google_rating: {
        type: DataTypes.DECIMAL(2, 1),
        allowNull: true,
      },
      google_types: {
        type: DataTypes.ARRAY(DataTypes.TEXT),
        allowNull: true,
      },
      business_hours: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      distance_meters: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      origin_branch_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'branches', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      status: {
        type: DataTypes.ENUM('nuevo', 'contactado', 'interesado', 'cliente', 'descartado'),
        allowNull: false,
        defaultValue: 'nuevo',
      },
      assigned_to: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      tags: {
        type: DataTypes.ARRAY(DataTypes.TEXT),
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      last_contact_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      next_followup_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });

    await queryInterface.addIndex('prospects', ['status']);
    await queryInterface.addIndex('prospects', ['origin_branch_id']);
    await queryInterface.addIndex('prospects', ['assigned_to']);
    await queryInterface.addIndex('prospects', ['is_active']);
    await queryInterface.addIndex('prospects', ['google_place_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('prospects');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_prospects_status";');
  },
};
