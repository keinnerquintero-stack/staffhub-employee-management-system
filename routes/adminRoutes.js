// routes/adminRoutes.js
// Admin panel: login, dashboard, add / edit / delete employees, and Recently Deleted.
// HTML forms can only send GET and POST, so update and delete use POST here.
// (The JSON API in apiRoutes.js uses PUT and DELETE for Postman.)

const express = require('express');
const store = require('../utils/fileStore');
const { cleanEmployee, validateEmployee } = require('../utils/validate');
const { US_STATES } = require('../utils/states');
const { authenticate, BUILT_IN_ADMIN, BUILT_IN_PASSWORD } = require('../utils/accounts');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Shown on the login page by the "Use demo credentials" button
const DEMO_ADMIN = { username: BUILT_IN_ADMIN.username, password: BUILT_IN_PASSWORD };
const COOKIE_OPTIONS = { signed: true, httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 }; // 1 hour

// Router-level middleware (Lesson 18): log every admin request
router.use((req, res, next) => {
  console.log(`[admin] ${req.method} ${req.originalUrl}`);
  next();
});

// GET /admin -> send to the dashboard (or login if not logged in)
router.get('/', (req, res) => res.redirect('/admin/dashboard'));

// ---------- Admin Login ----------
function renderLogin(res, status, error, message) {
  res.status(status).render('admin/login', { title: 'Admin Login', error, message, demo: DEMO_ADMIN });
}

router.get('/login', (req, res) => {
  renderLogin(res, 200, null, req.query.registered ? 'Admin account created. Please log in.' : null);
});

// POST /admin/login -> only accounts with the "admin" role get in
router.post('/login', (req, res) => {
  const account = authenticate((req.body.username || '').trim(), req.body.password || '');
  if (!account) return renderLogin(res, 401, 'Invalid admin credentials', null);
  if (account.role !== 'admin') return renderLogin(res, 403, 'This account does not have admin access. Use the User Login page.', null);
  res.cookie('user', account.username, COOKIE_OPTIONS);
  res.redirect('/admin/dashboard');
});

// Every route below this line needs an admin account
router.use(requireAdmin);

// ---------- Dashboard ----------
router.get('/dashboard', (req, res) => {
  const employees = store.getEmployees();
  const recent = [...employees].sort((a, b) => b.id - a.id); // newest first
  res.render('admin/dashboard', {
    title: 'Admin Dashboard',
    total: employees.length,
    departments: store.getDepartments(),
    newest: recent[0] || null,
    deletedCount: store.getDeletedEmployees().length,
    employees: recent,
    message: req.query.message || null,
  });
});

// ---------- Add / Edit form helpers ----------
// Read the form, including the "+ Add new department" option
function readEmployeeForm(body) {
  const employee = cleanEmployee(body);
  if (body.department === '__new__') employee.department = String(body.newDepartment || '').trim();
  return employee;
}

// Render the shared Add / Edit / Restore form
function renderForm(res, status, options) {
  res.status(status).render('admin/employee-form', {
    errors: [],
    departments: store.getDepartments(),
    states: US_STATES,
    newDepartment: '',
    ...options,
  });
}

// Save the department to departments.json if it is new; returns the stored spelling
function saveDepartment(employee) {
  employee.department = store.addDepartment(employee.department);
  return employee;
}

const flash = (text) => `/admin/dashboard?message=${encodeURIComponent(text)}`;

// ---------- Add ----------
router.get('/employees/new', (req, res) => {
  renderForm(res, 200, { title: 'Add Employee', employee: {}, action: '/admin/employees' });
});

router.post('/employees', (req, res) => {
  const employee = readEmployeeForm(req.body);
  const errors = validateEmployee(employee);
  if (errors.length > 0) {
    return renderForm(res, 400, {
      title: 'Add Employee', employee, action: '/admin/employees', errors,
      newDepartment: req.body.department === '__new__' ? employee.department : '',
    });
  }
  const saved = store.addEmployee(saveDepartment(employee));
  res.redirect(flash(`${saved.name} was added`));
});

// ---------- Edit ----------
router.get('/employees/:id/edit', (req, res) => {
  const employee = store.getEmployeeById(req.params.id);
  if (!employee) return res.status(404).render('404', { title: 'Not Found' });
  renderForm(res, 200, { title: 'Edit Employee', employee, action: `/admin/employees/${employee.id}/update` });
});

router.post('/employees/:id/update', (req, res) => {
  const employee = readEmployeeForm(req.body);
  const errors = validateEmployee(employee);
  if (errors.length > 0) {
    return renderForm(res, 400, {
      title: 'Edit Employee', employee: { ...employee, id: req.params.id },
      action: `/admin/employees/${req.params.id}/update`, errors,
      newDepartment: req.body.department === '__new__' ? employee.department : '',
    });
  }
  const updated = store.updateEmployee(req.params.id, saveDepartment(employee));
  if (!updated) return res.status(404).render('404', { title: 'Not Found' });
  res.redirect(flash(`${updated.name} was updated`));
});

// ---------- Delete (moves the employee to Recently Deleted) ----------
router.post('/employees/:id/delete', (req, res) => {
  const employee = store.deleteEmployee(req.params.id);
  if (!employee) return res.status(404).render('404', { title: 'Not Found' });
  res.redirect(flash(`${employee.name} was moved to Recently Deleted`));
});

// ---------- Recently Deleted ----------
router.get('/deleted', (req, res) => {
  const deleted = store.getDeletedEmployees().sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
  res.render('admin/deleted', { title: 'Recently Deleted', deleted, message: req.query.message || null });
});

// Restore with the same information
router.post('/deleted/:id/restore', (req, res) => {
  const restored = store.restoreEmployee(req.params.id);
  if (!restored) return res.status(404).render('404', { title: 'Not Found' });
  res.redirect(flash(`${restored.name} was restored`));
});

// Restore after changing some fields: show the form filled with the old values
router.get('/deleted/:id/edit', (req, res) => {
  const employee = store.getDeletedById(req.params.id);
  if (!employee) return res.status(404).render('404', { title: 'Not Found' });
  renderForm(res, 200, {
    title: 'Edit and Restore Employee', employee,
    action: `/admin/deleted/${employee.id}/restore-edited`, submitText: 'Restore Employee',
  });
});

router.post('/deleted/:id/restore-edited', (req, res) => {
  const employee = readEmployeeForm(req.body);
  const errors = validateEmployee(employee);
  if (errors.length > 0) {
    return renderForm(res, 400, {
      title: 'Edit and Restore Employee', employee: { ...employee, id: req.params.id },
      action: `/admin/deleted/${req.params.id}/restore-edited`, submitText: 'Restore Employee', errors,
      newDepartment: req.body.department === '__new__' ? employee.department : '',
    });
  }
  const restored = store.restoreEmployee(req.params.id, saveDepartment(employee));
  if (!restored) return res.status(404).render('404', { title: 'Not Found' });
  res.redirect(flash(`${restored.name} was restored`));
});

// Delete forever
router.post('/deleted/:id/purge', (req, res) => {
  const employee = store.getDeletedById(req.params.id);
  if (!employee || !store.purgeEmployee(req.params.id)) return res.status(404).render('404', { title: 'Not Found' });
  res.redirect(`/admin/deleted?message=${encodeURIComponent(`${employee.name} was permanently deleted`)}`);
});

// GET /admin/logout
router.get('/logout', (req, res) => {
  res.clearCookie('user');
  res.redirect('/admin/login');
});

module.exports = router;
