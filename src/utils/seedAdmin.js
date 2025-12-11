const authConfig = require('../config/auth');
const { listUsers, createUser } = require('../services/userService');

async function ensureDefaultAdmin() {
  const users = await listUsers();
  const hasAdmin = users.some((user) => user.role === 'admin');

  if (hasAdmin) {
    return;
  }

  const { defaultAdminEmail, defaultAdminPassword } = authConfig;

  await createUser({
    name: 'Default Admin',
    email: defaultAdminEmail,
    password: defaultAdminPassword,
    role: 'admin'
  });

  // eslint-disable-next-line no-console
  console.warn(
    `[seed] Default admin created. Email: ${defaultAdminEmail} Password: ${defaultAdminPassword}`
  );
}

module.exports = {
  ensureDefaultAdmin
};

