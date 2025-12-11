const Banner = require("../models/Banner");
const { createHttpError } = require("../utils/httpError");

function normalizeOrder(order) {
  const parsed = Number(order);
  return Number.isNaN(parsed) ? 0 : parsed;
}

async function listBanners(filters = {}) {
  const query = {};
  if (filters.placement) query.placement = filters.placement;
  if (typeof filters.isActive !== "undefined") query.isActive = filters.isActive;
  return Banner.find(query).sort({ order: 1, createdAt: -1 }).lean();
}

async function createBanner(payload) {
  if (!payload.image) {
    throw createHttpError(400, "تصویر بنر الزامی است");
  }
  const banner = await Banner.create({
    title: payload.title || "",
    subtitle: payload.subtitle || "",
    image: payload.image,
    link: payload.link || "",
    placement: payload.placement || "hero",
    order: normalizeOrder(payload.order),
    isActive: typeof payload.isActive === "boolean" ? payload.isActive : true,
  });
  return banner.toJSON();
}

async function updateBanner(id, payload) {
  const banner = await Banner.findById(id);
  if (!banner) {
    throw createHttpError(404, "بنر یافت نشد");
  }
  [
    "title",
    "subtitle",
    "image",
    "link",
    "placement",
    "isActive",
  ].forEach((field) => {
    if (typeof payload[field] !== "undefined") {
      banner[field] = payload[field];
    }
  });
  if (typeof payload.order !== "undefined") {
    banner.order = normalizeOrder(payload.order);
  }
  await banner.save();
  return banner.toJSON();
}

async function deleteBanner(id) {
  const result = await Banner.findByIdAndDelete(id);
  if (!result) {
    throw createHttpError(404, "بنر یافت نشد");
  }
  return true;
}

module.exports = {
  listBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};

