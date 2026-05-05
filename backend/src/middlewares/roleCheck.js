const AppError = require('../utils/AppError');

const requireRole = (roles) => (req, _res, next) => {
  if (!roles.includes(req.user?.role)) {
    return next(new AppError('No tenés permisos para realizar esta acción', 403));
  }
  return next();
};

module.exports = { requireRole };
