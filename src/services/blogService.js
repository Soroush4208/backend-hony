const Blog = require('../models/Blog');
const { createHttpError } = require('../utils/httpError');

const toSlug = (value) => {
  if (!value || typeof value !== 'string') {
    return '';
  }
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'blog';
};

const normalizeTags = (tags = []) =>
  Array.isArray(tags) ? tags.map((tag) => String(tag).trim()).filter(Boolean) : [];

async function generateUniqueSlug(title, excludeId) {
  if (!title || typeof title !== 'string' || !title.trim()) {
    // Fallback to timestamp-based slug if title is invalid
    return `blog-${Date.now()}`;
  }

  const baseSlug = toSlug(title);
  
  // If slug is empty after processing, use fallback
  if (!baseSlug || !baseSlug.trim()) {
    return `blog-${Date.now()}`;
  }

  let slug = baseSlug;
  let suffix = 1;
  let attempts = 0;
  const maxAttempts = 100; // Prevent infinite loop

  // eslint-disable-next-line no-constant-condition
  while (attempts < maxAttempts) {
    const query = { slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    // eslint-disable-next-line no-await-in-loop
    const exists = await Blog.exists(query);
    if (!exists) {
      return slug;
    }
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
    attempts += 1;
  }

  // If we've exhausted attempts, use timestamp-based slug
  return `blog-${Date.now()}-${suffix}`;
}

function buildBlogFilters(filters = {}) {
  const { search, published } = filters;
  const query = {};

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } }
    ];
  }

  if (typeof published !== 'undefined') {
    query.published = Boolean(published);
  }

  return query;
}

async function listBlogs(filters = {}) {
  const query = buildBlogFilters(filters);
  return Blog.find(query).sort({ createdAt: -1 }).lean();
}

async function getBlogById(id) {
  const blog = await Blog.findById(id).lean();
  if (!blog) {
    throw createHttpError(404, `مقاله‌ای با شناسه ${id} یافت نشد`);
  }
  return blog;
}

async function createBlog(payload) {
  const { title, content, coverImage = '', tags = [], published = false } = payload;
  
  // Validate required fields
  if (!title || typeof title !== 'string' || !title.trim()) {
    throw createHttpError(400, 'عنوان الزامی است و باید یک رشته معتبر باشد');
  }
  if (!content || typeof content !== 'string' || !content.trim()) {
    throw createHttpError(400, 'محتوا الزامی است و باید یک رشته معتبر باشد');
  }

  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();

  // Generate slug from title
  let slug;
  try {
    slug = await generateUniqueSlug(trimmedTitle);
    // Ensure slug is not empty
    if (!slug || !slug.trim()) {
      slug = `blog-${Date.now()}`;
    }
  } catch (error) {
    // Fallback slug if generation fails
    slug = `blog-${Date.now()}`;
  }

  const blog = await Blog.create({
    title: trimmedTitle,
    slug,
    content: trimmedContent,
    coverImage: typeof coverImage === 'string' ? coverImage.trim() : '',
    tags: normalizeTags(tags),
    published: Boolean(published)
  });

  return blog.toJSON();
}

async function updateBlog(id, payload) {
  const blog = await Blog.findById(id);
  if (!blog) {
    throw createHttpError(404, `مقاله‌ای با شناسه ${id} یافت نشد`);
  }

  if (payload.title) {
    blog.title = payload.title.trim();
    blog.slug = await generateUniqueSlug(payload.title, id);
  }

  if (typeof payload.content !== 'undefined') {
    blog.content = payload.content;
  }
  if (typeof payload.coverImage !== 'undefined') {
    blog.coverImage = payload.coverImage;
  }
  if (typeof payload.tags !== 'undefined') {
    blog.tags = normalizeTags(payload.tags);
  }
  if (typeof payload.published !== 'undefined') {
    blog.published = Boolean(payload.published);
  }

  await blog.save();
  return blog.toJSON();
}

async function deleteBlog(id) {
  const result = await Blog.findByIdAndDelete(id);
  if (!result) {
    throw createHttpError(404, `مقاله‌ای با شناسه ${id} یافت نشد`);
  }
  return true;
}

async function incrementViews(id) {
  const blog = await Blog.findByIdAndUpdate(
    id,
    { $inc: { views: 1 } },
    { new: true }
  );
  if (!blog) {
    throw createHttpError(404, `مقاله‌ای با شناسه ${id} یافت نشد`);
  }
  return blog.toJSON();
}

module.exports = {
  listBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  incrementViews
};

