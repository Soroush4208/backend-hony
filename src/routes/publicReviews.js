const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate } = require('../middleware/auth');
const {
  listApprovedReviews,
  createReview
} = require('../services/reviewService');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { productId } = req.query;
    if (!productId) {
      return res.status(400).json({ message: 'productId الزامی است' });
    }
    const reviews = await listApprovedReviews(productId);
    return res.json(reviews);
  })
);

router.post(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const payload = {
      ...req.body,
      userId: req.user.id,
      name: req.body.name || req.user.name,
      email: req.body.email || req.user.email
    };
    const review = await createReview(payload);
    res.status(201).json(review);
  })
);

module.exports = router;

