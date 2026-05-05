'use strict';

const authService = require('../services/authService');
const asyncWrapper = require('../utils/asyncWrapper');

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const login = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;
  const { accessToken, refreshToken, user } = await authService.login({ email, password });

  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);

  res.status(200).json({ success: true, data: { accessToken, user } });
});

const refresh = asyncWrapper(async (req, res) => {
  const { refreshToken } = req.cookies;
  const { accessToken } = authService.refreshAccessToken(refreshToken);

  res.status(200).json({ success: true, data: { accessToken } });
});

const logout = (_req, res) => {
  res.clearCookie('refreshToken');
  res.status(200).json({ success: true, data: { message: 'Sesión cerrada correctamente' } });
};

const me = asyncWrapper(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  res.status(200).json({ success: true, data: { user } });
});

module.exports = { login, refresh, logout, me };
