const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../services/categoryService');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { active } = req.query;
    const filters = { active: typeof active !== 'undefined' ? active === 'true' : undefined };
    const categories = await listCategories(filters);
    res.json(categories);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const category = await getCategoryById(req.params.id);
    res.json(category);
  })
);

router.post(
  '/',
  authenticate,
  requireRole('admin', 'editor'),
  asyncHandler(async (req, res) => {
    const category = await createCategory(req.body);
    res.status(201).json(category);
  })
);

router.put(
  '/:id',
  authenticate,
  requireRole('admin', 'editor'),
  asyncHandler(async (req, res) => {
    const category = await updateCategory(req.params.id, req.body);
    res.json(category);
  })
);

router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    await deleteCategory(req.params.id);
    res.status(204).send();
  })
);

module.exports = router;

