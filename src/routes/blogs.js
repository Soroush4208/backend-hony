const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const { createUpload } = require('../middleware/upload');
const {
  listBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  incrementViews
} = require('../services/blogService');

const router = express.Router();
const upload = createUpload('blogs');

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, published } = req.query;
    const filters = {
      search,
      published: typeof published !== 'undefined' ? published === 'true' : undefined
    };
    const blogs = await listBlogs(filters);
    res.json(blogs);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const blog = await getBlogById(req.params.id);
    res.json(blog);
  })
);

router.post(
  '/',
  authenticate,
  requireRole('admin', 'editor'),
  upload.single('coverImageFile'),
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (req.file) {
      payload.coverImage = `/uploads/blogs/${req.file.filename}`;
    }
    // Parse tags if it's a JSON string
    if (payload.tags && typeof payload.tags === 'string') {
      try {
        payload.tags = JSON.parse(payload.tags);
      } catch (e) {
        // If parsing fails, treat as comma-separated string
        payload.tags = payload.tags.split(',').map(t => t.trim()).filter(Boolean);
      }
    }
    // Parse published if it's a string
    if (typeof payload.published === 'string') {
      payload.published = payload.published === 'true' || payload.published === '1';
    }
    const blog = await createBlog(payload);
    res.status(201).json(blog);
  })
);

router.put(
  '/:id',
  authenticate,
  requireRole('admin', 'editor'),
  upload.single('coverImageFile'),
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (req.file) {
      payload.coverImage = `/uploads/blogs/${req.file.filename}`;
    }
    // Parse tags if it's a JSON string
    if (payload.tags && typeof payload.tags === 'string') {
      try {
        payload.tags = JSON.parse(payload.tags);
      } catch (e) {
        // If parsing fails, treat as comma-separated string
        payload.tags = payload.tags.split(',').map(t => t.trim()).filter(Boolean);
      }
    }
    // Parse published if it's a string
    if (typeof payload.published === 'string') {
      payload.published = payload.published === 'true' || payload.published === '1';
    }
    const blog = await updateBlog(req.params.id, payload);
    res.json(blog);
  })
);

router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    await deleteBlog(req.params.id);
    res.status(204).send();
  })
);

router.post(
  '/:id/views',
  asyncHandler(async (req, res) => {
    const blog = await incrementViews(req.params.id);
    res.json({ views: blog.views });
  })
);

module.exports = router;

