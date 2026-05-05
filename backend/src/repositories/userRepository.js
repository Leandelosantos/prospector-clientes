'use strict';

const { User } = require('../models');

const findByEmail = (email) =>
  User.scope('withPassword').findOne({ where: { email, is_active: true } });

const findById = (id) => User.findByPk(id);

module.exports = { findByEmail, findById };
