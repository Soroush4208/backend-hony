require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

const productsRouter = require('./routes/products');
const blogsRouter = require('./routes/blogs');
const usersRouter = require('./routes/users');
const ordersRouter = require('./routes/orders');
const inventoryRouter = require('./routes/inventory');
const adsRouter = require('./routes/ads');
const reviewsRouter = require('./routes/reviews');
const publicAdsRouter = require('./routes/publicAds');
const publicOrdersRouter = require('./routes/publicOrders');
const publicReviewsRouter = require('./routes/publicReviews');
const authRouter = require('./routes/auth');
const profileRouter = require('./routes/profile');
const contactRouter = require('./routes/contact');
const bannersRouter = require('./routes/banners');
const brandsRouter = require('./routes/brands');
const dealsRouter = require('./routes/deals');
const categoriesRouter = require('./routes/categories');
const homeRouter = require('./routes/home');

const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { ensureDefaultAdmin } = require('./utils/seedAdmin');
const connectDatabase = require('./config/database');

const PORT = process.env.PORT || 4000;

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/blogs', blogsRouter);
app.use('/api/users', usersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/ads', adsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/profile', profileRouter);
app.use('/api/contact', contactRouter);
app.use('/api/banners', bannersRouter);
app.use('/api/brands', brandsRouter);
app.use('/api/deals', dealsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/home', homeRouter);
app.use('/api/public/ads', publicAdsRouter);
app.use('/api/public/orders', publicOrdersRouter);
app.use('/api/public/reviews', publicReviewsRouter);

const storefrontDistPath = path.join(__dirname, '../storefront/dist');
const adminDistPath = path.join(__dirname, '../frontend/dist');

if (fs.existsSync(adminDistPath)) {
  app.use('/admin', express.static(adminDistPath));
  app.get(/^\/admin(\/.*)?$/, (req, res) => {
    res.sendFile(path.join(adminDistPath, 'index.html'));
  });
}

if (fs.existsSync(storefrontDistPath)) {
  app.use(express.static(storefrontDistPath));
  app.get(/^(?!\/api|\/uploads|\/admin).*/, (req, res) => {
    res.sendFile(path.join(storefrontDistPath, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDatabase();
    await ensureDefaultAdmin();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Honey backend is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;

