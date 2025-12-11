const mongoose = require('mongoose');
const Review = require('../models/Review');
const { createHttpError } = require('../utils/httpError');

function ensureObjectId(id, fieldName = 'id') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, `${fieldName} نامعتبر است`);
  }
  return id;
}

const toLean = (query) => query.lean({ virtuals: true });

const normalizeReview = (review) => {
  if (!review) return review;
  const normalized = { ...review };
  if (normalized._id && !normalized.id) {
    normalized.id = normalized._id.toString();
  }
  if (normalized.productId && normalized.productId._id) {
    normalized.productId = normalized.productId._id.toString();
  } else if (normalized.productId && typeof normalized.productId === 'object') {
    normalized.productId = normalized.productId.toString();
  }
  return normalized;
};

const normalizeReviews = (reviews) => {
  if (Array.isArray(reviews)) {
    return reviews.map(normalizeReview);
  }
  return normalizeReview(reviews);
};

async function listReviews(filters = {}) {
  const query = {};
  if (filters.productId) {
    ensureObjectId(filters.productId, 'productId');
    query.productId = filters.productId;
  }
  if (filters.status) {
    query.status = filters.status;
  }
  const reviews = await toLean(
    Review.find(query).sort({ createdAt: -1 })
  );
  return normalizeReviews(reviews);
}

async function listApprovedReviews(productId) {
  ensureObjectId(productId, 'productId');
  const reviews = await toLean(
    Review.find({ productId, status: 'approved' }).sort({ createdAt: -1 })
  );
  return normalizeReviews(reviews);
}

async function createReview(payload) {
  const { productId, name, email, rating, comment } = payload;
  if (!productId || !name || !rating || !comment) {
    throw createHttpError(400, 'productId، نام، امتیاز و متن نظر الزامی است');
  }
  ensureObjectId(productId, 'productId');
  const parsedRating = Number(rating);
  if (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw createHttpError(400, 'امتیاز باید بین ۱ تا ۵ باشد');
  }
  const review = await Review.create({
    productId,
    name,
    email,
    rating: parsedRating,
    comment,
    status: 'pending'
  });
  return review.toJSON();
}

async function updateReview(id, payload) {
  ensureObjectId(id);
  const review = await toLean(
    Review.findByIdAndUpdate(id, payload, { new: true, runValidators: true })
  );
  if (!review) {
    throw createHttpError(404, `نظری با شناسه ${id} یافت نشد`);
  }
  return normalizeReview(review);
}

async function deleteReview(id) {
  ensureObjectId(id);
  const review = await Review.findByIdAndDelete(id);
  if (!review) {
    throw createHttpError(404, `نظری با شناسه ${id} یافت نشد`);
  }
  return true;
}

module.exports = {
  listReviews,
  listApprovedReviews,
  createReview,
  updateReview,
  deleteReview
};

