const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { findUserByEmail, createUser } = require('../services/userService');
const { createOrder } = require('../services/orderService');
const { createHttpError } = require('../utils/httpError');

const router = express.Router();

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { customer, items, notes = '', shippingAddress = '' } = req.body;
    if (!customer?.email || !customer?.name) {
      throw createHttpError(400, 'نام و ایمیل مشتری الزامی است');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw createHttpError(400, 'حداقل یک محصول در سبد خرید باید انتخاب شود');
    }

    let user = await findUserByEmail(customer.email).catch(() => null);
    if (!user) {
      user = await createUser({
        name: customer.name,
        email: customer.email,
        phone: customer.phone || '',
        address: customer.address || shippingAddress,
        role: 'customer',
        password: Math.random().toString(36).slice(-10)
      });
    }

    const order = await createOrder({
      userId: user.id || user._id,
      items,
      notes,
      shippingAddress: shippingAddress || customer.address || '',
      status: 'pending'
    });

    res.status(201).json(order);
  })
);

module.exports = router;

