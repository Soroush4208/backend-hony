const Brand = require("../models/Brand");
const { createHttpError } = require("../utils/httpError");

function normalizeOrder(order) {
  const parsed = Number(order);
  return Number.isNaN(parsed) ? 0 : parsed;
}

async function listBrands(filters = {}) {
  const query = {};
  if (typeof filters.isActive !== "undefined") query.isActive = filters.isActive;
  return Brand.find(query).sort({ order: 1, createdAt: -1 }).lean();
}

async function createBrand(payload) {
  if (!payload.name) {
    throw createHttpError(400, "نام برند الزامی است");
  }
  if (!payload.logo) {
    throw createHttpError(400, "لوگوی برند الزامی است");
  }
  const brand = await Brand.create({
    name: payload.name.trim(),
    logo: payload.logo,
    link: payload.link || "",
    order: normalizeOrder(payload.order),
    isActive: typeof payload.isActive === "boolean" ? payload.isActive : true,
  });
  return brand.toJSON();
}

async function updateBrand(id, payload) {
  const brand = await Brand.findById(id);
  if (!brand) {
    throw createHttpError(404, "برند یافت نشد");
  }
  ["name", "logo", "link", "isActive"].forEach((field) => {
    if (typeof payload[field] !== "undefined") {
      brand[field] = payload[field];
    }
  });
  if (typeof payload.order !== "undefined") {
    brand.order = normalizeOrder(payload.order);
  }
  await brand.save();
  return brand.toJSON();
}

async function deleteBrand(id) {
  const result = await Brand.findByIdAndDelete(id);
  if (!result) {
    throw createHttpError(404, "برند یافت نشد");
  }
  return true;
}

module.exports = {
  listBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};

