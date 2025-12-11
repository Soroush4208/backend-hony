const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');
const { createHttpError } = require('../utils/httpError');
const { getUserRecordById, sanitizeUser } = require('../services/userService');

function extractToken(header = '') {
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  return header.replace('Bearer ', '').trim();
}

async function authenticate(req, res, next) {
  try {
    const token = extractToken(req.headers.authorization || '');
    if (!token) {
      throw createHttpError(401, 'توکن احراز هویت الزامی است');
    }

    const payload = jwt.verify(token, authConfig.jwtSecret);
    const user = await getUserRecordById(payload.sub);
    req.user = sanitizeUser(user);
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      next(createHttpError(401, 'توکن منقضی شده است. لطفاً دوباره وارد شوید'));
    } else if (error.name === 'JsonWebTokenError') {
      next(createHttpError(401, 'توکن نامعتبر است'));
    } else {
      next(error);
    }
  }
}

const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      return next(createHttpError(401, 'احراز هویت الزامی است'));
    }
    if (!roles.includes(req.user.role)) {
      return next(createHttpError(403, 'شما مجاز به انجام این عملیات نیستید'));
    }
    return next();
  };

module.exports = {
  authenticate,
  requireRole
};

