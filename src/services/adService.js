const Ad = require('../models/Ad');
const { createHttpError } = require('../utils/httpError');

function isActive(ad) {
  const now = Date.now();
  if (ad.startAt && new Date(ad.startAt).getTime() > now) return false;
  if (ad.endAt && new Date(ad.endAt).getTime() < now) return false;
  return ad.active;
}

async function listAds(filters = {}) {
  const query = {};
  if (filters.placement) {
    query.placement = filters.placement;
  }
  if (typeof filters.active !== 'undefined') {
    query.active = filters.active === true || filters.active === 'true';
  }
  const ads = await Ad.find(query)
    .sort({ priority: -1, createdAt: -1 })
    .lean({ virtuals: true });
  if (filters.onlyActive) {
    return ads.filter(isActive);
  }
  return ads;
}

async function getAdById(id) {
  const ad = await Ad.findById(id).lean({ virtuals: true });
  if (!ad) {
    throw createHttpError(404, `تبلیغی با شناسه ${id} یافت نشد`);
  }
  return ad;
}

async function createAd(payload) {
  if (!payload.title || !payload.image) {
    throw createHttpError(400, 'عنوان و تصویر الزامی است');
  }
  const ad = await Ad.create(payload);
  return ad.toJSON();
}

async function updateAd(id, payload) {
  const ad = await Ad.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true
  }).lean({ virtuals: true });
  if (!ad) {
    throw createHttpError(404, `تبلیغی با شناسه ${id} یافت نشد`);
  }
  return ad;
}

async function deleteAd(id) {
  const ad = await Ad.findByIdAndDelete(id).lean({ virtuals: true });
  if (!ad) {
    throw createHttpError(404, `تبلیغی با شناسه ${id} یافت نشد`);
  }
  return ad;
}

module.exports = {
  listAds,
  getAdById,
  createAd,
  updateAd,
  deleteAd
};

