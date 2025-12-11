const { createHttpError } = require('../utils/httpError');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

const ORDER_STATUSES = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

function assertValidStatus(status) {
  if (!ORDER_STATUSES.includes(status)) {
    throw createHttpError(400, `وضعیت باید یکی از موارد زیر باشد: ${ORDER_STATUSES.join(', ')}`);
  }
}

function normalizeItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw createHttpError(400, 'سفارش باید حداقل یک آیتم داشته باشد');
  }
  return items.map((item) => {
    if (!item.productId) {
      throw createHttpError(400, 'هر آیتم سفارش باید شناسه محصول داشته باشد');
    }
    const quantity = Number(item.quantity);
    if (Number.isNaN(quantity) || quantity <= 0) {
      throw createHttpError(400, 'تعداد باید بیشتر از صفر باشد');
    }
    return {
      productId: item.productId,
      quantity
    };
  });
}

async function listOrders(filters = {}) {
  const { status } = filters;
  const query = {};
  if (status) {
    const normalizedStatus = String(status).toLowerCase();
    assertValidStatus(normalizedStatus);
    query.status = normalizedStatus;
  }
  return Order.find(query)
    .sort({ createdAt: -1 })
    .populate('userId', 'name email phone address')
    .lean();
}

async function listOrdersByUser(userId) {
  if (!userId) {
    throw createHttpError(400, 'شناسه کاربر الزامی است');
  }
  return Order.find({ userId }).sort({ createdAt: -1 }).lean();
}

async function getOrderById(id) {
  const order = await Order.findById(id).lean();
  if (!order) {
    throw createHttpError(404, `سفارشی با شناسه ${id} یافت نشد`);
  }
  return order;
}

async function createOrder(payload) {
  const { userId, items, notes = '', shippingAddress = '', status = 'pending' } = payload;
  if (!userId) {
    throw createHttpError(400, 'شناسه کاربر الزامی است');
  }
  const normalizedStatus = String(status).toLowerCase();
  assertValidStatus(normalizedStatus);

  const normalizedItems = normalizeItems(items);

  const userExists = await User.exists({ _id: userId });
  if (!userExists) {
    throw createHttpError(404, `کاربری با شناسه ${userId} یافت نشد`);
  }

  let orderTotal = 0;
  const detailedItems = [];
  // eslint-disable-next-line no-restricted-syntax
  for (const { productId, quantity } of normalizedItems) {
    // eslint-disable-next-line no-await-in-loop
    const product = await Product.findById(productId);
    if (!product) {
      throw createHttpError(404, `محصولی با شناسه ${productId} یافت نشد`);
    }
    if (product.stock < quantity) {
      throw createHttpError(
        400,
        `موجودی محصول ${product.name} کافی نیست. موجود: ${product.stock}`
      );
    }
    product.stock -= quantity;
    orderTotal += product.price * quantity;
    detailedItems.push({
      productId: product._id,
      productName: product.name,
      unitPrice: product.price,
      quantity
    });
    // eslint-disable-next-line no-await-in-loop
    await product.save();
  }

  const order = await Order.create({
    userId,
    items: detailedItems,
    total: Number(orderTotal.toFixed(2)),
    status: normalizedStatus,
    notes,
    shippingAddress
  });

  return order.toJSON();
}

async function updateOrderStatus(id, status) {
  const normalizedStatus = String(status).toLowerCase();
  assertValidStatus(normalizedStatus);

  const order = await Order.findByIdAndUpdate(
    id,
    { status: normalizedStatus },
    { new: true, runValidators: true }
  ).lean();

  if (!order) {
    throw createHttpError(404, `سفارشی با شناسه ${id} یافت نشد`);
  }

  return order;
}

async function updateOrderDetails(id, payload, actor) {
  const order = await Order.findById(id);
  if (!order) {
    throw createHttpError(404, `سفارشی با شناسه ${id} یافت نشد`);
  }

  const isOwner = actor?.userId && order.userId?.toString() === actor.userId;
  const isAdmin = actor?.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw createHttpError(403, 'اجازه ویرایش این سفارش را ندارید');
  }

  if (!isAdmin && !['pending', 'processing'].includes(order.status)) {
    throw createHttpError(400, 'فقط سفارش‌های در انتظار یا در حال آماده‌سازی قابل ویرایش هستند');
  }

  if (typeof payload.shippingAddress !== 'undefined') {
    order.shippingAddress = payload.shippingAddress;
  }
  if (typeof payload.notes !== 'undefined') {
    order.notes = payload.notes;
  }

  await order.save();
  return order.toJSON();
}

async function deleteOrder(id, { restock = false } = {}) {
  const order = await Order.findById(id);
  if (!order) {
    throw createHttpError(404, `سفارشی با شناسه ${id} یافت نشد`);
  }

  await order.deleteOne();

  if (restock) {
    // eslint-disable-next-line no-restricted-syntax
    for (const item of order.items) {
      // eslint-disable-next-line no-await-in-loop
      const product = await Product.findById(item.productId);
      if (product) {
        product.stock += item.quantity;
        // eslint-disable-next-line no-await-in-loop
        await product.save();
      }
    }
  }

  return order.toJSON();
}

module.exports = {
  listOrders,
  listOrdersByUser,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateOrderDetails,
  deleteOrder,
  ORDER_STATUSES
};

