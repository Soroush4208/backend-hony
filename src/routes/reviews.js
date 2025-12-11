const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  listReviews,
  updateReview,
  deleteReview
} = require('../services/reviewService');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { productId, status } = req.query;
    const reviews = await listReviews({ productId, status });
    res.json(reviews);
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const review = await updateReview(req.params.id, req.body);
    res.json(review);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await deleteReview(req.params.id);
    res.status(204).send();
  })
);

module.exports = router;

