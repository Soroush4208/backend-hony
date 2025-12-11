const express = require("express");
const path = require("path");
const fs = require("fs/promises");
const asyncHandler = require("../middleware/asyncHandler");
const { authenticate, requireRole } = require("../middleware/auth");
const { createUpload } = require("../middleware/upload");
const {
  listBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} = require("../services/bannerService");

const router = express.Router();
const upload = createUpload("banners");

router.use(authenticate, requireRole("admin"));

async function deleteImage(imagePath) {
  if (!imagePath || !imagePath.startsWith("/uploads/banners/")) return;
  const absolute = path.join(__dirname, "../..", imagePath);
  try {
    await fs.unlink(absolute);
  } catch (error) {
    if (error.code !== "ENOENT") {
      // eslint-disable-next-line no-console
      console.warn("Failed to remove old banner image", error.message);
    }
  }
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { placement, isActive } = req.query;
    const banners = await listBanners({
      placement,
      isActive: typeof isActive !== "undefined" ? isActive === "true" : undefined,
    });
    res.json(banners);
  })
);

router.post(
  "/",
  upload.single("imageFile"),
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (req.file) {
      payload.image = `/uploads/banners/${req.file.filename}`;
    }
    if (payload.order) payload.order = Number(payload.order) || 0;
    if (typeof payload.isActive !== "undefined") {
      payload.isActive = payload.isActive === "true" || payload.isActive === true || payload.isActive === "1" || payload.isActive === 1;
    }
    const banner = await createBanner(payload);
    res.status(201).json(banner);
  })
);

router.put(
  "/:id",
  upload.single("imageFile"),
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (req.file) {
      const Banner = require("../models/Banner");
      const oldBanner = await Banner.findById(req.params.id).lean();
      if (oldBanner && oldBanner.image) {
        await deleteImage(oldBanner.image);
      }
      payload.image = `/uploads/banners/${req.file.filename}`;
    }
    if (payload.order) payload.order = Number(payload.order) || 0;
    if (typeof payload.isActive !== "undefined") {
      payload.isActive = payload.isActive === "true" || payload.isActive === true || payload.isActive === "1" || payload.isActive === 1;
    }
    const banner = await updateBanner(req.params.id, payload);
    res.json(banner);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await deleteBanner(req.params.id);
    res.json({ message: "بنر حذف شد" });
  })
);

module.exports = router;

