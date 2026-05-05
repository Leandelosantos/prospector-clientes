'use strict';

const { Router } = require('express');
const { body } = require('express-validator');
const cookieParser = require('cookie-parser');
const authController = require('../controllers/authController');
const { authenticateJWT } = require('../middlewares/auth');
const { loginLimiter } = require('../middlewares/rateLimiter');
const validateRequest = require('../middlewares/validateRequest');

const router = Router();

router.use(cookieParser());

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
  body('password').notEmpty().withMessage('La contraseña es requerida'),
];

router.post('/login', loginLimiter, loginValidation, validateRequest, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticateJWT, authController.me);

module.exports = router;
