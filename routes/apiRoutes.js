// routes/apiRoutes.js
// Task 4 (Lessons 15 and 17): CRUD API routes that return JSON.
// Test them with Postman or Thunder Client (see postman/ folder).
//
//   GET    /api/employees                       -> list all employees (supports ?department=HR)
//   GET    /api/employees/:id                   -> one employee
//   POST   /api/employees                       -> create   (admin only)
//   PUT    /api/employees/:id                   -> update   (admin only)
//   DELETE /api/employees/:id                   -> move to Recently Deleted (admin only)
//   GET    /api/deleted-employees               -> Recently Deleted list (admin only)
//   POST   /api/deleted-employees/:id/restore   -> restore (admin only)
//   GET    /api/departments                     -> department names

const express = require('express');
const store = require('../utils/fileStore');
const { cleanEmployee, normalizeInput, validateEmployee } = require('../utils/validate');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/employees  (optional query parameter: ?department=HR)
router.get('/employees', (req, res) => {
  let employees = store.getEmployees();
  if (req.query.department) {
    const dept = req.query.department.toLowerCase();
    employees = employees.filter((e) => e.department.toLowerCase() === dept);
  }
  res.status(200).json(employees);
});

// GET /api/employees/:id  (route parameter)
router.get('/employees/:id', (req, res) => {
  const employee = store.getEmployeeById(req.params.id);
  if (!employee) return res.status(404).json({ error: `Employee ${req.params.id} not found` });
  res.status(200).json(employee);
});

// POST /api/employees
router.post('/employees', requireAdmin, (req, res) => {
  const employee = cleanEmployee(req.body);
  const errors = validateEmployee(employee);
  if (errors.length > 0) return res.status(400).json({ errors });
  employee.department = store.addDepartment(employee.department);
  res.status(201).json(store.addEmployee(employee));
});

// PUT /api/employees/:id  (send only the fields you want to change)
router.put('/employees/:id', requireAdmin, (req, res) => {
  const existing = store.getEmployeeById(req.params.id);
  if (!existing) return res.status(404).json({ error: `Employee ${req.params.id} not found` });

  // Merge: keep old values for any field that was not sent
  const employee = cleanEmployee({ ...existing, ...normalizeInput(req.body) });
  const errors = validateEmployee(employee);
  if (errors.length > 0) return res.status(400).json({ errors });
  employee.department = store.addDepartment(employee.department);
  res.status(200).json(store.updateEmployee(req.params.id, employee));
});

// DELETE /api/employees/:id  -> moved to deleted-employees.json
router.delete('/employees/:id', requireAdmin, (req, res) => {
  const deleted = store.deleteEmployee(req.params.id);
  if (!deleted) return res.status(404).json({ error: `Employee ${req.params.id} not found` });
  res.status(200).json({ message: `Employee ${req.params.id} moved to Recently Deleted` });
});

// GET /api/deleted-employees
router.get('/deleted-employees', requireAdmin, (req, res) => {
  res.status(200).json(store.getDeletedEmployees());
});

// POST /api/deleted-employees/:id/restore  (optional body: fields to change)
router.post('/deleted-employees/:id/restore', requireAdmin, (req, res) => {
  const record = store.getDeletedById(req.params.id);
  if (!record) return res.status(404).json({ error: `Deleted employee ${req.params.id} not found` });
  const employee = cleanEmployee({ ...record, ...normalizeInput(req.body || {}) });
  const errors = validateEmployee(employee);
  if (errors.length > 0) return res.status(400).json({ errors });
  employee.department = store.addDepartment(employee.department);
  res.status(200).json(store.restoreEmployee(req.params.id, employee));
});

// GET /api/departments
router.get('/departments', (req, res) => {
  res.status(200).json(store.getDepartments());
});

module.exports = router;
