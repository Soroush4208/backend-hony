const Comment = require('../models/Comment');
const Product = require('../models/Product');
const { createHttpError } = require('../utils/httpError');

async function listComments(filters = {}) {
  const query = {};
  if (filters.productId) {
    query.productId = filters.productId;
  }
  if (typeof filters.approved !== 'undefined') {
    query.approved = filters.approved === true || filters.approved === 'true';
  }
  const comments = await Comment.find(query)
    .sort({ createdAt: -1 })
    .populate('productId', 'name')
    .lean({ virtuals: true });
  return comments;
}

async function getCommentById(id) {
  const comment = await Comment.findById(id)
    .populate('productId', 'name')
    .lean({ virtuals: true });
  if (!comment) {
    throw createHttpError(404, `Comment with id ${id} not found`);
  }
  return comment;
}

async function createComment(payload) {
  const { productId, name, message } = payload;
  if (!productId || !name || !message) {
    throw createHttpError(400, 'productId, name, and message are required');
  }

  const productExists = await Product.exists({ _id: productId });
  if (!productExists) {
    throw createHttpError(404, 'Product not found for comment');
  }

  const comment = await Comment.create(payload);
  return comment.toJSON();
}

async function updateComment(id, payload) {
  const comment = await Comment.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true
  })
    .populate('productId', 'name')
    .lean({ virtuals: true });
  if (!comment) {
    throw createHttpError(404, `Comment with id ${id} not found`);
  }
  return comment;
}

async function deleteComment(id) {
  const result = await Comment.findByIdAndDelete(id);
  if (!result) {
    throw createHttpError(404, `Comment with id ${id} not found`);
  }
  return true;
}

module.exports = {
  listComments,
  getCommentById,
  createComment,
  updateComment,
  deleteComment
};

