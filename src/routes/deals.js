const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const { authenticate, requireRole } = require("../middleware/auth");
const {
  listDeals,
  createDeal,
  updateDeal,
  deleteDeal,
} = require("../services/dealService");

const router = express.Router();

router.use(authenticate, requireRole("admin"));

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { isActive } = req.query;
    const deals = await listDeals({
      isActive: typeof isActive !== "undefined" ? isActive === "true" : undefined,
    });
    res.json(deals);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const deal = await createDeal(req.body);
    res.status(201).json(deal);
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const deal = await updateDeal(req.params.id, req.body);
    res.json(deal);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await deleteDeal(req.params.id);
    res.json({ message: "آفر حذف شد" });
  })
);

module.exports = router;

