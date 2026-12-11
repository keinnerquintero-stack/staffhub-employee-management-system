// middleware/auth.js
// Custom middleware (Lesson 18) that uses a signed cookie from cookie-parser
// to decide who is logged in.
//   "user" cookie -> the username, set by POST /login or POST /admin/login
// The account's role ("admin" or "user") is looked up in users.json on every request,
// so nobody can make themselves an admin by editing the cookie.

const { findAccount } = require('../utils/accounts');

// Make the logged-in account available to every route and EJS view.
function loadCurrentUser(req, res, next) {
  const account = findAccount(req.signedCookies.user);
  req.account = account;
  res.locals.account = account;                         // { username, firstName, lastName, role }
  res.locals.isAdmin = Boolean(account && account.role === 'admin');
  res.locals.currentUser = account ? account.username : null;
  next();
}

// Only admins may continue. Browsers are redirected; API calls get JSON.
function requireAdmin(req, res, next) {
  if (req.account && req.account.role === 'admin') return next();
  if (req.originalUrl.startsWith('/api')) {
    return res.status(401).json({ error: 'Admin login required' });
  }
  res.redirect('/admin/login');
}

// Any logged-in account (regular user or admin) may continue.
function requireUser(req, res, next) {
  if (req.account) return next();
  res.redirect('/login');
}

module.exports = { loadCurrentUser, requireAdmin, requireUser };
