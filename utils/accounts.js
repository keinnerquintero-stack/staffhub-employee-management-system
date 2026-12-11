// utils/accounts.js
// One place that answers "who is this username?" and "is the password right?".
// Accounts come from data/users.json, plus one built-in admin from .env
// (ADMIN_USERNAME / ADMIN_PASSWORD, default admin / admin123) so you can never lock yourself out.

const store = require('./fileStore');
const { checkPassword } = require('./password');

const BUILT_IN_ADMIN = {
  username: process.env.ADMIN_USERNAME || 'admin',
  firstName: 'Admin',
  lastName: '',
  role: 'admin',
};
const BUILT_IN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// Find an account by username (case-insensitive). Never returns the password hash.
function findAccount(username) {
  if (!username) return null;
  if (String(username).toLowerCase() === BUILT_IN_ADMIN.username.toLowerCase()) return { ...BUILT_IN_ADMIN };
  const user = store.findUser(username);
  if (!user) return null;
  const { password, ...safe } = user; // eslint-disable-line no-unused-vars
  return safe;
}

// Returns the account if username + password are correct, otherwise null.
function authenticate(username, password) {
  if (String(username).toLowerCase() === BUILT_IN_ADMIN.username.toLowerCase()) {
    return password === BUILT_IN_PASSWORD ? { ...BUILT_IN_ADMIN } : null;
  }
  const user = store.findUser(username);
  if (!user || !checkPassword(password, user.password)) return null;
  return findAccount(user.username);
}

function usernameTaken(username) {
  return findAccount(username) !== null;
}

module.exports = { BUILT_IN_ADMIN, BUILT_IN_PASSWORD, findAccount, authenticate, usernameTaken };
