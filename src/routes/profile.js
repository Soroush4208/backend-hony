const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate } = require('../middleware/auth');
const {
  getUserById,
  updateUser,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  listNotifications,
  createNotification,
  markNotificationRead,
  deleteNotification
} = require('../services/userService');
const { listOrdersByUser } = require('../services/orderService');

const router = express.Router();

router.use(authenticate);

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const user = await getUserById(req.user.id);
    res.json(user);
  })
);

router.put(
  '/me',
  asyncHandler(async (req, res) => {
    const allowedFields = ['address', 'addresses'];
    const payload = {};
    allowedFields.forEach((field) => {
      if (typeof req.body[field] !== 'undefined') {
        payload[field] = req.body[field];
      }
    });
    const user = await updateUser(req.user.id, payload);
    res.json(user);
  })
);

router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const orders = await listOrdersByUser(req.user.id);
    res.json(orders);
  })
);

router.get(
  '/wishlist',
  asyncHandler(async (req, res) => {
    const wishlist = await getWishlist(req.user.id);
    res.json(wishlist);
  })
);

router.post(
  '/wishlist',
  asyncHandler(async (req, res) => {
    const wishlist = await addToWishlist(req.user.id, req.body.productId);
    res.status(201).json(wishlist);
  })
);

router.delete(
  '/wishlist/:productId',
  asyncHandler(async (req, res) => {
    const wishlist = await removeFromWishlist(req.user.id, req.params.productId);
    res.json(wishlist);
  })
);

router.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    const notifications = await listNotifications(req.user.id);
    res.json(notifications);
  })
);

router.post(
  '/notifications',
  asyncHandler(async (req, res) => {
    const notifications = await createNotification(req.user.id, req.body);
    res.status(201).json(notifications);
  })
);

router.patch(
  '/notifications/:notificationId/read',
  asyncHandler(async (req, res) => {
    const notifications = await markNotificationRead(
      req.user.id,
      req.params.notificationId,
      typeof req.body.read === 'boolean' ? req.body.read : true
    );
    res.json(notifications);
  })
);

router.delete(
  '/notifications/:notificationId',
  asyncHandler(async (req, res) => {
    const notifications = await deleteNotification(req.user.id, req.params.notificationId);
    res.json(notifications);
  })
);

module.exports = router;


