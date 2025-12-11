const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const authConfig = require('../config/auth');
const { createHttpError } = require('../utils/httpError');
const { findUserByEmail, sanitizeUser, createUser } = require('./userService');

function generateToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role
    },
    authConfig.jwtSecret,
    {
      expiresIn: authConfig.jwtExpiresIn
    }
  );
}

async function login(email, password) {
  if (!email || !password) {
    throw createHttpError(400, 'ایمیل و رمز عبور الزامی است');
  }

  const user = await findUserByEmail(email);
  if (!user) {
    throw createHttpError(401, 'ایمیل یا رمز عبور اشتباه است');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw createHttpError(401, 'ایمیل یا رمز عبور اشتباه است');
  }

  const token = generateToken(user);
  return {
    token,
    user: sanitizeUser(user)
  };
}

async function register(payload) {
  const { name, email, password, phone = '', address = '' } = payload;
  
  if (!name || !email || !password) {
    throw createHttpError(400, 'نام، ایمیل و رمز عبور الزامی است');
  }

  // بررسی اینکه کاربر قبلاً ثبت‌نام نکرده باشد
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw createHttpError(409, 'کاربری با این ایمیل قبلاً ثبت شده است');
  }

  // ایجاد کاربر جدید
  const user = await createUser({
    name,
    email,
    password,
    phone,
    address,
    role: 'customer'
  });

  // تولید توکن و بازگرداندن
  const token = generateToken(user);
  return {
    token,
    user: sanitizeUser(user)
  };
}

module.exports = {
  login,
  register,
  generateToken
};

