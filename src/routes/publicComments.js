const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const {
  listComments,
  createComment
} = require('../services/commentService');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const comments = await listComments({
      productId: req.query.productId,
      approved: true
    });
    res.json(comments);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const comment = await createComment({
      productId: req.body.productId,
      name: req.body.name,
      email: req.body.email,
      rating: req.body.rating,
      message: req.body.message,
      approved: false
    });
    res.status(201).json(comment);
  })
);

module.exports = router;

