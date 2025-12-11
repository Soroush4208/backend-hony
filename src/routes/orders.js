const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const { createHttpError } = require('../utils/httpError');
const {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  updateOrderDetails,
  ORDER_STATUSES
} = require('../services/orderService');

const router = express.Router();

router.get(
  '/',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    const orders = await listOrders({ status });
    res.json(orders);
  })
);

router.get(
  '/meta/statuses',
  (req, res) => {
    res.json(ORDER_STATUSES);
  }
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const order = await getOrderById(req.params.id);
    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      throw createHttpError(403, 'شما مجاز به مشاهده این سفارش نیستید');
    }
    res.json(order);
  })
);

router.post(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const payload = {
      ...req.body,
      userId: req.body.userId || req.user.id
    };
    const order = await createOrder(payload);
    res.status(201).json(order);
  })
);

router.patch(
  '/:id/status',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const order = await updateOrderStatus(req.params.id, status);
    res.json(order);
  })
);

router.patch(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const order = await updateOrderDetails(req.params.id, req.body, {
      userId: req.user.id,
      role: req.user.role
    });
    res.json(order);
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const order = await getOrderById(req.params.id);
    const isOwner = order.userId?.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && !isOwner) {
      throw createHttpError(403, 'اجازه حذف این سفارش را ندارید');
    }

    if (!isAdmin && !['pending', 'processing'].includes(order.status)) {
      throw createHttpError(400, 'فقط سفارش‌های در انتظار یا در حال آماده‌سازی قابل حذف هستند');
    }

    const restock = req.query.restock === 'true' || isOwner;
    const removed = await deleteOrder(req.params.id, { restock });
    res.json(removed);
  })
);

module.exports = router;

