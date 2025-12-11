const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { listAds } = require('../services/adService');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const placement = req.query.placement;
    const ads = await listAds({ placement, onlyActive: true });
    res.json(ads);
  })
);

module.exports = router;

