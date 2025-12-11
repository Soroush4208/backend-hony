const Category = require('../models/Category');
const { createHttpError } = require('../utils/httpError');

const toSlug = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'category';

async function generateUniqueSlug(name, excludeId) {
  if (!name || !name.trim()) return `category-${Date.now()}`;
  const baseSlug = toSlug(name);
  let slug = baseSlug;
  let suffix = 1;
  while (true) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    // eslint-disable-next-line no-await-in-loop
    const exists = await Category.exists(query);
    if (!exists) return slug;
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

async function listCategories(filters = {}) {
  const query = {};
  if (typeof filters.active !== 'undefined') {
    query.isActive = Boolean(filters.active);
  }
  return Category.find(query).sort({ order: 1, createdAt: -1 }).lean();
}

async function getCategoryById(id) {
  const category = await Category.findById(id).lean();
  if (!category) throw createHttpError(404, `دسته‌ای با شناسه ${id} یافت نشد`);
  return category;
}

async function createCategory(payload) {
  if (!payload.name || !payload.name.trim()) {
    throw createHttpError(400, 'نام دسته‌بندی الزامی است');
  }
  const slug = await generateUniqueSlug(payload.name);
  const category = await Category.create({
    name: payload.name.trim(),
    slug,
    parentId: payload.parentId || null,
    order: Number(payload.order) || 0,
    isActive: typeof payload.isActive === 'boolean' ? payload.isActive : true
  });
  return category.toJSON();
}

async function updateCategory(id, payload) {
  const category = await Category.findById(id);
  if (!category) throw createHttpError(404, `دسته‌ای با شناسه ${id} یافت نشد`);

  if (payload.name) {
    category.name = payload.name.trim();
    category.slug = await generateUniqueSlug(payload.name, id);
  }
  if (typeof payload.parentId !== 'undefined') category.parentId = payload.parentId || null;
  if (typeof payload.order !== 'undefined') category.order = Number(payload.order) || 0;
  if (typeof payload.isActive !== 'undefined') category.isActive = Boolean(payload.isActive);

  await category.save();
  return category.toJSON();
}

async function deleteCategory(id) {
  const result = await Category.findByIdAndDelete(id);
  if (!result) throw createHttpError(404, `دسته‌ای با شناسه ${id} یافت نشد`);
  return true;
}

module.exports = {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};

