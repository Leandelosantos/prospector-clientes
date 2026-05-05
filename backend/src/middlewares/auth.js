const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const authenticateJWT = (req, _res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Token de autenticación requerido', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
    return next();
  } catch (_err) {
    return next(new AppError('Token inválido o expirado', 401));
  }
};

module.exports = { authenticateJWT };
