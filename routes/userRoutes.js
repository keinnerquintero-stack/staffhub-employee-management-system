// routes/userRoutes.js
// Public pages: Sign Up, User Login, Logout, and the Employee Directory (home page).

const express = require('express');
const store = require('../utils/fileStore');
const { hashPassword } = require('../utils/password');
const { authenticate, usernameTaken } = require('../utils/accounts');
const { requireUser } = require('../middleware/auth');

const router = express.Router();

// Demo user account that ships in data/seed/users.seed.json
const DEMO_USER = { username: 'demo', password: 'demo123' };
const COOKIE_OPTIONS = { signed: true, httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 }; // 1 hour

// GET / -> Employee Directory (user dashboard). Login required.
router.get('/', requireUser, (req, res) => {
  const employees = store.getEmployees().sort((a, b) => a.id - b.id);
  res.render('directory', { title: 'Employee Directory', employees });
});

// ---------- Sign Up ----------
// /signup             -> "Regular user" is pre-selected
// /signup?type=admin  -> "Admin" is pre-selected (linked from the Admin Login page)
function renderSignup(res, status, form, error) {
  res.status(status).render('signup', { title: 'Sign Up', error, form });
}

router.get('/signup', (req, res) => {
  const role = req.query.type === 'admin' ? 'admin' : 'user';
  renderSignup(res, 200, { firstName: '', lastName: '', username: '', role }, null);
});

// POST /signup -> create the account in data/users.json
router.post('/signup', (req, res) => {
  const form = {
    firstName: (req.body.firstName || '').trim(),
    lastName: (req.body.lastName || '').trim(),
    username: (req.body.username || '').trim(),
    role: req.body.role === 'admin' ? 'admin' : 'user',
  };
  const password = req.body.password || '';
  const confirmPassword = req.body.confirmPassword || '';

  if (!form.firstName || !form.lastName) {
    return renderSignup(res, 400, form, 'First and last name are required');
  }
  if (!form.username || !password) {
    return renderSignup(res, 400, form, 'Username and password are required');
  }
  if (!/^[a-zA-Z0-9._-]{3,30}$/.test(form.username)) {
    return renderSignup(res, 400, form, 'Username must be 3-30 letters, numbers, dots, dashes or underscores');
  }
  if (password.length < 6) {
    return renderSignup(res, 400, form, 'Password must be at least 6 characters');
  }
  if (password !== confirmPassword) {
    return renderSignup(res, 400, form, 'Passwords do not match');
  }
  if (usernameTaken(form.username)) {
    return renderSignup(res, 409, form, 'Username already exists');
  }

  store.addUser({ ...form, password: hashPassword(password), createdAt: new Date().toISOString() });
  // Send admins to the Admin Login page and regular users to the User Login page
  res.redirect(form.role === 'admin' ? '/admin/login?registered=1' : '/login?registered=1');
});

// ---------- User Login ----------
function renderLogin(res, status, error, message, username) {
  res.status(status).render('login', { title: 'User Login', error, message, username, demo: DEMO_USER });
}

router.get('/login', (req, res) => {
  const message = req.query.registered ? 'Account created. Please log in.' : null;
  renderLogin(res, 200, null, message, '');
});

// POST /login -> check the password and set the "user" cookie.
// Admin accounts can log in here too; they just land on the directory.
router.post('/login', (req, res) => {
  const username = (req.body.username || '').trim();
  const account = authenticate(username, req.body.password || '');
  if (!account) return renderLogin(res, 401, 'Invalid username or password', null, username);
  res.cookie('user', account.username, COOKIE_OPTIONS);
  res.redirect('/');
});

// GET /logout -> clear the cookie
router.get('/logout', (req, res) => {
  res.clearCookie('user');
  res.redirect('/login');
});

module.exports = router;
