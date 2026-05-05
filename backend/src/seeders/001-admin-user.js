'use strict';

const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

const SALT_ROUNDS = 12;

// CAMBIAR EN PRODUCCIÓN
const ADMIN_EMAIL = 'admin@prospector.local';
const ADMIN_PASSWORD = 'Admin1234!';
const ADMIN_NAME = 'Administrador';

module.exports = {
  async up(queryInterface) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);

    await queryInterface.bulkInsert('users', [
      {
        id: uuidv4(),
        email: ADMIN_EMAIL,
        password_hash: passwordHash,
        name: ADMIN_NAME,
        role: 'admin',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { email: ADMIN_EMAIL }, {});
  },
};
