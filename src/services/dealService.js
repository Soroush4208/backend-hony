const Deal = require("../models/Deal");
const Product = require("../models/Product");
const { createHttpError } = require("../utils/httpError");

function validateDealPayload(payload) {
  if (!payload.productId) {
    throw createHttpError(400, "شناسه محصول الزامی است");
  }
  if (payload.discountPercent && (payload.discountPercent < 0 || payload.discountPercent > 100)) {
    throw createHttpError(400, "درصد تخفیف باید بین 0 تا 100 باشد");
  }
}

async function listDeals(filters = {}) {
  const query = {};
  if (typeof filters.isActive !== "undefined") query.isActive = filters.isActive;
  if (filters.activeOnly) {
    query.isActive = true;
    query.expiresAt = { $gte: new Date() };
  }
  return Deal.find(query).sort({ createdAt: -1 }).lean();
}

async function createDeal(payload) {
  validateDealPayload(payload);
  const product = await Product.findById(payload.productId);
  if (!product) {
    throw createHttpError(404, "محصول یافت نشد");
  }
  const deal = await Deal.create({
    productId: payload.productId,
    title: payload.title || "",
    discountPercent: payload.discountPercent || 0,
    dealPrice: payload.dealPrice,
    expiresAt: payload.expiresAt || null,
    isActive: typeof payload.isActive === "boolean" ? payload.isActive : true,
  });
  return deal.toJSON();
}

async function updateDeal(id, payload) {
  validateDealPayload({ ...payload, productId: payload.productId || "dummy" });
  const deal = await Deal.findById(id);
  if (!deal) {
    throw createHttpError(404, "آفر یافت نشد");
  }
  if (payload.productId) {
    const product = await Product.findById(payload.productId);
    if (!product) throw createHttpError(404, "محصول یافت نشد");
    deal.productId = payload.productId;
  }
  ["title", "discountPercent", "dealPrice", "expiresAt", "isActive"].forEach((field) => {
    if (typeof payload[field] !== "undefined") {
      deal[field] = payload[field];
    }
  });
  await deal.save();
  return deal.toJSON();
}

async function deleteDeal(id) {
  const result = await Deal.findByIdAndDelete(id);
  if (!result) {
    throw createHttpError(404, "آفر یافت نشد");
  }
  return true;
}

module.exports = {
  listDeals,
  createDeal,
  updateDeal,
  deleteDeal,
};

