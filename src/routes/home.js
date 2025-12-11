const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const { getHomeData } = require("../services/homeService");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const data = await getHomeData();
    res.json(data);
  })
);

module.exports = router;

