const Banner = require("../models/Banner");
const Brand = require("../models/Brand");
const Deal = require("../models/Deal");
const Product = require("../models/Product");

async function getHomeData() {
  const [heroBanners, promoBanners, gridBanners, brands, deals] = await Promise.all([
    Banner.find({ placement: "hero", isActive: true }).sort({ order: 1 }).lean(),
    Banner.find({ placement: "promo", isActive: true }).sort({ order: 1 }).lean(),
    Banner.find({ placement: "grid", isActive: true }).sort({ order: 1 }).lean(),
    Brand.find({ isActive: true }).sort({ order: 1 }).lean(),
    Deal.find({
      isActive: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gte: new Date() } }],
    })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const bestSellers = await Product.find().sort({ salesCount: -1 }).limit(12).lean();
  const newArrivals = await Product.find().sort({ createdAt: -1 }).limit(12).lean();
  const featured = await Product.find({ isFeatured: true }).sort({ createdAt: -1 }).limit(12).lean();

  // Attach product data to deals
  const productIds = deals.map((d) => d.productId);
  const dealProducts = await Product.find({ _id: { $in: productIds } }).lean();
  const dealProductMap = dealProducts.reduce((acc, p) => {
    acc[p._id.toString()] = p;
    return acc;
  }, {});

  const flashDeals = deals
    .map((d) => ({
      ...d,
      product: dealProductMap[d.productId?.toString()],
    }))
    .filter((d) => d.product);

  return {
    heroBanners,
    promoBanners,
    gridBanners,
    brands,
    flashDeals,
    bestSellers,
    newArrivals,
    featured,
  };
}

module.exports = {
  getHomeData,
};

