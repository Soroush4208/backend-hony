const express = require("express");
const path = require("path");
const fs = require("fs/promises");
const asyncHandler = require("../middleware/asyncHandler");
const { authenticate, requireRole } = require("../middleware/auth");
const { createUpload } = require("../middleware/upload");
const {
  listBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} = require("../services/brandService");

const router = express.Router();
const upload = createUpload("brands");

router.use(authenticate, requireRole("admin"));

async function deleteImage(imagePath) {
  if (!imagePath || !imagePath.startsWith("/uploads/brands/")) return;
  const absolute = path.join(__dirname, "../..", imagePath);
  try {
    await fs.unlink(absolute);
  } catch (error) {
    if (error.code !== "ENOENT") {
      // eslint-disable-next-line no-console
      console.warn("Failed to remove old brand logo", error.message);
    }
  }
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { isActive } = req.query;
    const brands = await listBrands({
      isActive: typeof isActive !== "undefined" ? isActive === "true" : undefined,
    });
    res.json(brands);
  })
);

router.post(
  "/",
  upload.single("logoFile"),
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (req.file) {
      payload.logo = `/uploads/brands/${req.file.filename}`;
    }
    if (payload.order) payload.order = Number(payload.order) || 0;
    if (typeof payload.isActive !== "undefined") {
      payload.isActive = payload.isActive === "true" || payload.isActive === true || payload.isActive === "1" || payload.isActive === 1;
    }
    const brand = await createBrand(payload);
    res.status(201).json(brand);
  })
);

router.put(
  "/:id",
  upload.single("logoFile"),
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (req.file) {
      const Brand = require("../models/Brand");
      const oldBrand = await Brand.findById(req.params.id).lean();
      if (oldBrand && oldBrand.logo) {
        await deleteImage(oldBrand.logo);
      }
      payload.logo = `/uploads/brands/${req.file.filename}`;
    }
    if (payload.order) payload.order = Number(payload.order) || 0;
    if (typeof payload.isActive !== "undefined") {
      payload.isActive = payload.isActive === "true" || payload.isActive === true || payload.isActive === "1" || payload.isActive === 1;
    }
    const brand = await updateBrand(req.params.id, payload);
    res.json(brand);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await deleteBrand(req.params.id);
    res.json({ message: "برند حذف شد" });
  })
);

module.exports = router;

