const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  listComments,
  getCommentById,
  updateComment,
  deleteComment
} = require('../services/commentService');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const comments = await listComments(req.query);
    res.json(comments);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const comment = await getCommentById(req.params.id);
    res.json(comment);
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const comment = await updateComment(req.params.id, req.body);
    res.json(comment);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await deleteComment(req.params.id);
    res.status(204).send();
  })
);

module.exports = router;

