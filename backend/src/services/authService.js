'use strict';

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const GENERIC_AUTH_ERROR = 'Credenciales inválidas';

const login = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email);

  // Ejecutar comparación siempre para evitar timing attacks
  const dummyHash = '$2b$12$invalidhashtopreventtimingattacks000000000000000000000';
  const hashToCompare = user ? user.password_hash : dummyHash;
  const isValid = await bcrypt.compare(password, hashToCompare);

  if (!user || !isValid) {
    logger.warn('Intento de login fallido', { email });
    throw new AppError(GENERIC_AUTH_ERROR, 401);
  }

  const payload = { id: user.id, email: user.email, role: user.role };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });

  logger.info('Login exitoso', { userId: user.id });

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  };
};

const refreshAccessToken = (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const payload = { id: decoded.id, email: decoded.email, role: decoded.role };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });

    return { accessToken };
  } catch (_err) {
    throw new AppError('Refresh token inválido o expirado', 401);
  }
};

const getMe = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError('Usuario no encontrado', 404);
  return user;
};

module.exports = { login, refreshAccessToken, getMe };
