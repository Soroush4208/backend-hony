const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const { createUpload } = require('../middleware/upload');
const { listAds, getAdById, createAd, updateAd, deleteAd } = require('../services/adService');
const { createHttpError } = require('../utils/httpError');

const router = express.Router();
const upload = createUpload('ads');

router.use(authenticate, requireRole('admin'));

function normalizePayload(body = {}) {
  const payload = { ...body };
  if (typeof payload.priority !== 'undefined') {
    payload.priority = Number(payload.priority) || 1;
  }
  if (typeof payload.active !== 'undefined') {
    payload.active =
      payload.active === true ||
      payload.active === 'true' ||
      payload.active === 'on' ||
      payload.active === 1 ||
      payload.active === '1';
  }
  ['startAt', 'endAt'].forEach((field) => {
    if (payload[field]) {
      const date = new Date(payload[field]);
      payload[field] = Number.isNaN(date.getTime()) ? undefined : date;
    } else {
      delete payload[field];
    }
  });
  return payload;
}

async function deleteImage(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/ads/')) return;
  const absolute = path.join(__dirname, '../..', imagePath);
  try {
    await fs.unlink(absolute);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      // eslint-disable-next-line no-console
      console.warn('Failed to remove old ad image', error.message);
    }
  }
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const ads = await listAds(req.query);
    res.json(ads);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const ad = await getAdById(req.params.id);
    res.json(ad);
  })
);

router.post(
  '/',
  upload.single('imageFile'),
  asyncHandler(async (req, res) => {
    const payload = normalizePayload(req.body);
    if (req.file) {
      payload.image = `/uploads/ads/${req.file.filename}`;
    }
    if (!payload.image) {
      throw createHttpError(400, 'تصویر تبلیغ الزامی است');
    }
    const ad = await createAd(payload);
    res.status(201).json(ad);
  })
);

router.put(
  '/:id',
  upload.single('imageFile'),
  asyncHandler(async (req, res) => {
    const payload = normalizePayload(req.body);
    let previous;
    if (req.file) {
      payload.image = `/uploads/ads/${req.file.filename}`;
      previous = await getAdById(req.params.id);
    }
    const ad = await updateAd(req.params.id, payload);
    if (payload.image && previous?.image && previous.image !== payload.image) {
      await deleteImage(previous.image);
    }
    res.json(ad);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const ad = await deleteAd(req.params.id);
    if (ad?.image) {
      await deleteImage(ad.image);
    }
    res.status(204).send();
  })
);

module.exports = router;

