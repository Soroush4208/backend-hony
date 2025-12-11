const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  createNotification
} = require('../services/userService');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const users = await listUsers();
    res.json(users);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const user = await getUserById(req.params.id);
    res.json(user);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const user = await createUser(req.body);
    res.status(201).json(user);
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const user = await updateUser(req.params.id, req.body);
    res.json(user);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await deleteUser(req.params.id);
    res.status(204).send();
  })
);

router.post(
  '/:id/notifications',
  asyncHandler(async (req, res) => {
    const notifications = await createNotification(req.params.id, req.body);
    res.status(201).json(notifications);
  })
);

module.exports = router;

