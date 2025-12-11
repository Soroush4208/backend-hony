const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const { listProducts, adjustInventory } = require('../services/productService');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const products = await listProducts();
    const payload = products.map((product) => ({
      id: product.id || product._id,
      name: product.name,
      stock: product.stock,
      unit: product.unit
    }));
    res.json(payload);
  })
);

router.patch(
  '/:productId',
  asyncHandler(async (req, res) => {
    const { quantity, operation } = req.body;
    const product = await adjustInventory(req.params.productId, quantity, operation);
    res.json({
      id: product.id,
      stock: product.stock,
      updatedAt: product.updatedAt
    });
  })
);

module.exports = router;

