'use strict';

const { DataTypes } = require('sequelize');

const PIPELINE_STATUS = ['nuevo', 'contactado', 'interesado', 'cliente', 'descartado'];

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable('interactions', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      prospect_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'prospects', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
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
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });

    await queryInterface.addIndex('interactions', ['prospect_id']);
    await queryInterface.addIndex('interactions', ['user_id']);
    await queryInterface.addIndex('interactions', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('interactions');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_interactions_type";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_interactions_status_before";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_interactions_status_after";');
  },
};
