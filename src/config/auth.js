const authConfig = {
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  defaultAdminEmail: process.env.INITIAL_ADMIN_EMAIL || 'admin@honey.local',
  defaultAdminPassword: process.env.INITIAL_ADMIN_PASSWORD || 'ChangeMe123!'
};

module.exports = authConfig;

