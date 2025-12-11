const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { login, register } = require('../services/authService');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const authResponse = await login(email, password);
    res.json(authResponse);
  })
);

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const authResponse = await register(req.body);
    res.status(201).json(authResponse);
  })
);

router.get(
  '/me',
  authenticate,
  (req, res) => {
    res.json(req.user);
  }
);

module.exports = router;

