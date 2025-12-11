const Product = require('../models/Product');
const { createHttpError } = require('../utils/httpError');

const normalizeImages = (images = []) =>
  Array.isArray(images) ? images.map((img) => String(img).trim()).filter(Boolean) : [];

const normalizeTags = (tags = []) =>
  Array.isArray(tags) ? tags.map((tag) => String(tag).trim()).filter(Boolean) : [];

function normalizePrice(price) {
  const parsed = Number(price);
  if (Number.isNaN(parsed) || parsed < 0) {
    throw createHttpError(400, 'قیمت باید یک عدد مثبت باشد');
  }
  return parsed;
}

function normalizeStock(stock = 0) {
  const parsed = Number(stock);
  if (Number.isNaN(parsed) || parsed < 0) {
    throw createHttpError(400, 'موجودی باید صفر یا بیشتر باشد');
  }
  return parsed;
}

function buildProductFilters(filters = {}) {
  const query = {};
  const { search, minPrice, maxPrice } = filters;

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  if (typeof minPrice !== 'undefined' || typeof maxPrice !== 'undefined') {
    query.price = {};
    if (typeof minPrice !== 'undefined') {
      query.price.$gte = Number(minPrice);
    }
    if (typeof maxPrice !== 'undefined') {
      query.price.$lte = Number(maxPrice);
    }
  }

  return query;
}

async function listProducts(filters = {}) {
  const query = buildProductFilters(filters);
  return Product.find(query).sort({ createdAt: -1 }).lean();
}

async function getProductById(id) {
  const product = await Product.findById(id).lean();
  if (!product) {
    throw createHttpError(404, `محصولی با شناسه ${id} یافت نشد`);
  }
  return product;
}

async function createProduct(payload) {
  const {
    name,
    price,
    description = '',
    shortDescription = '',
    images = [],
    stock = 0,
    tags = [],
    unit = 'jar',
    originalPrice,
    discount = 0,
    specifications = {},
    features = [],
    warranty = '',
    shippingInfo = '',
    returnPolicy = '',
    category = '',
    brand = '',
    sku = '',
    weight = '',
    dimensions = '',
    material = '',
    countryOfOrigin = '',
    model = '',
    color = '',
    size = '',
    variants = [],
    relatedProducts = [],
    isAvailable = true,
    isFeatured = false,
    rating = 0,
    reviewCount = 0,
    salesCount = 0,
    metaTitle = '',
    metaDescription = ''
  } = payload;
  if (!name) {
    throw createHttpError(400, 'نام محصول الزامی است');
  }

  const product = await Product.create({
    name: name.trim(),
    description: description.trim(),
    price: normalizePrice(price),
    originalPrice: originalPrice ? normalizePrice(originalPrice) : undefined,
    discount: Math.max(0, Math.min(100, Number(discount) || 0)),
    images: normalizeImages(images),
    stock: normalizeStock(stock),
    tags: normalizeTags(tags),
    unit,
    specifications: specifications && typeof specifications === 'object' ? specifications : {},
    features: Array.isArray(features) ? features.map(f => String(f).trim()).filter(Boolean) : [],
    warranty: String(warranty || '').trim(),
    shippingInfo: String(shippingInfo || '').trim(),
    returnPolicy: String(returnPolicy || '').trim(),
    category: String(category || '').trim(),
    brand: String(brand || '').trim(),
    sku: String(sku || '').trim()
  });

  return product.toJSON();
}

async function updateProduct(id, payload) {
  const product = await Product.findById(id);
  if (!product) {
    throw createHttpError(404, `محصولی با شناسه ${id} یافت نشد`);
  }

  const fields = [
    'name', 'description', 'shortDescription', 'price', 'originalPrice',
    'discount', 'images', 'tags', 'unit', 'stock', 'specifications',
    'features', 'warranty', 'shippingInfo', 'returnPolicy', 'category',
    'brand', 'sku', 'weight', 'dimensions', 'material', 'countryOfOrigin',
    'model', 'color', 'size', 'variants', 'relatedProducts', 'isAvailable',
    'isFeatured', 'metaTitle', 'metaDescription'
  ];

  fields.forEach(field => {
    if (typeof payload[field] !== 'undefined') {
      if (field === 'price' || field === 'originalPrice') {
        product[field] = payload[field] ? normalizePrice(payload[field]) : undefined;
      } else if (field === 'discount') {
        product[field] = Math.max(0, Math.min(100, Number(payload[field]) || 0));
      } else if (field === 'stock') {
        product[field] = normalizeStock(payload[field]);
      } else if (field === 'images') {
        product[field] = normalizeImages(payload[field]);
      } else if (field === 'tags') {
        product[field] = normalizeTags(payload[field]);
      } else if (field === 'features') {
        product[field] = Array.isArray(payload[field]) ? payload[field].map(f => String(f).trim()).filter(Boolean) : [];
      } else if (field === 'specifications') {
        product[field] = payload[field] && typeof payload[field] === 'object' ? payload[field] : {};
      } else {
        product[field] = payload[field];
      }
    }
  });

  await product.save();
  return product.toJSON();
}

async function deleteProduct(id) {
  const result = await Product.findByIdAndDelete(id);
  if (!result) {
    throw createHttpError(404, `محصولی با شناسه ${id} یافت نشد`);
  }
  return true;
}

async function adjustInventory(id, quantity, operation = 'set') {
  if (typeof quantity === 'undefined') {
    throw createHttpError(400, 'تعداد الزامی است');
  }

  const parsedQuantity = Number(quantity);
  if (Number.isNaN(parsedQuantity) || parsedQuantity < 0) {
    throw createHttpError(400, 'تعداد باید صفر یا بیشتر باشد');
  }

  const product = await Product.findById(id);
  if (!product) {
    throw createHttpError(404, `محصولی با شناسه ${id} یافت نشد`);
  }

  switch (operation) {
    case 'set':
      product.stock = parsedQuantity;
      break;
    case 'increase':
      product.stock += parsedQuantity;
      break;
    case 'decrease':
      product.stock -= parsedQuantity;
      if (product.stock < 0) {
        throw createHttpError(400, 'نمی‌توان موجودی را به کمتر از صفر کاهش داد');
      }
      break;
    default:
      throw createHttpError(400, 'عملیات باید یکی از موارد زیر باشد: set, increase, decrease');
  }

  await product.save();
  return product.toJSON();
}

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustInventory
};

