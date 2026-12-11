// app.js
// StaffHub (Employee Management System) - entry point
// Node.js + Express.js + EJS + cookie-parser + fs (JSON file storage)

require('dotenv').config(); // reads .env if it exists (optional)

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const apiRoutes = require('./routes/apiRoutes');
const { loadCurrentUser } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;
const COOKIE_SECRET = process.env.COOKIE_SECRET || 'ems-dev-secret';

// ----- Application settings (Lesson 19) -----
app.set('title', 'StaffHub');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Color theme for every page: navy (default), cream or charcoal. Change it in .env
app.locals.theme = process.env.THEME || 'navy';

// ----- Built-in middleware (Lesson 18) -----
app.use(express.urlencoded({ extended: true })); // HTML form data
app.use(express.json());                          // JSON bodies from Postman
app.use(express.static(path.join(__dirname, 'public'))); // CSS

// ----- Third-party middleware: cookie-parser (Lesson 18) -----
app.use(cookieParser(COOKIE_SECRET)); // the secret lets us use signed cookies

// ----- Application-level middleware: request logger -----
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} | ${req.method} ${req.url}`);
  next();
});

// Makes isAdmin / currentUser available inside every EJS view
app.use(loadCurrentUser);

// ----- Routes -----
app.use('/', userRoutes);
app.use('/admin', adminRoutes);
app.use('/api', apiRoutes);

// ----- 404 handler (Lesson 17) -----
app.use((req, res) => {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({ error: 'Route not found' });
  }
  res.status(404).render('404', { title: 'Page Not Found' });
});

// ----- Error-handling middleware (Lesson 18) -----
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  if (req.originalUrl.startsWith('/api')) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
  res.status(500).render('error', { title: 'Server Error', message: 'Something went wrong. Please try again.' });
});

app.listen(PORT, () => {
  console.log(`${app.get('title')} running at http://localhost:${PORT}`);
  console.log(`Admin panel: http://localhost:${PORT}/admin/login`);
});
