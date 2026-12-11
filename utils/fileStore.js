// utils/fileStore.js
// Task 2 (Lesson 12): read from and write to JSON files with the fs module.
// No database is used. Everything lives in the data/ folder:
//   employees.json          -> active employees
//   deleted-employees.json  -> employees moved here by Delete (they can be restored)
//   departments.json        -> list of department names for the dropdown
//   users.json              -> login accounts (hashed passwords)

const fs = require('fs');
const path = require('path');
const { formatPhone } = require('./phone');
const { toStateCode } = require('./states');

const DATA_DIR = path.join(__dirname, '..', 'data');
const EMPLOYEES_FILE = path.join(DATA_DIR, 'employees.json');
const DELETED_FILE = path.join(DATA_DIR, 'deleted-employees.json');
const DEPARTMENTS_FILE = path.join(DATA_DIR, 'departments.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Read a JSON file and return its contents as a JavaScript array.
// If the file is missing or broken, return an empty array instead of crashing.
function readJSON(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code !== 'ENOENT') console.error(`Error reading ${path.basename(filePath)}:`, error.message);
    return [];
  }
}

// Write a JavaScript array back to a JSON file (pretty-printed with 2 spaces).
function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

// Older records used "joiningDate" and one "location" text ("Dallas, TX").
// This turns them into the current shape: hireDate, city and state.
function normalizeEmployee(emp) {
  const e = { ...emp };
  if (e.hireDate === undefined && e.joiningDate !== undefined) e.hireDate = e.joiningDate;
  delete e.joiningDate;
  if ((e.city === undefined || e.state === undefined) && e.location) {
    const parts = String(e.location).split(',');
    e.state = e.state || (parts.length > 1 ? toStateCode(parts.pop()) : '');
    e.city = e.city || parts.join(',').trim();
  }
  delete e.location;
  if (e.state) e.state = toStateCode(e.state);
  if (e.contact) e.contact = formatPhone(e.contact);
  return e;
}

// ---------- Employees ----------
function getEmployees() {
  return readJSON(EMPLOYEES_FILE).map(normalizeEmployee);
}

function getDeletedEmployees() {
  return readJSON(DELETED_FILE).map(normalizeEmployee);
}

function getEmployeeById(id) {
  return getEmployees().find((emp) => emp.id === Number(id));
}

function getDeletedById(id) {
  return getDeletedEmployees().find((emp) => emp.id === Number(id));
}

// New id = highest id ever used (active OR deleted) + 1, so a restored
// employee can always keep its original id.
function nextId() {
  const all = [...getEmployees(), ...getDeletedEmployees()];
  return all.length > 0 ? Math.max(...all.map((e) => e.id)) + 1 : 1;
}

function addEmployee(employee) {
  const employees = getEmployees();
  const newEmployee = { id: nextId(), ...employee };
  employees.push(newEmployee);
  writeJSON(EMPLOYEES_FILE, employees);
  return newEmployee;
}

function updateEmployee(id, changes) {
  const employees = getEmployees();
  const index = employees.findIndex((emp) => emp.id === Number(id));
  if (index === -1) return null;
  employees[index] = { ...employees[index], ...changes, id: employees[index].id };
  writeJSON(EMPLOYEES_FILE, employees);
  return employees[index];
}

// "Delete" moves the employee from employees.json to deleted-employees.json
function deleteEmployee(id) {
  const employees = getEmployees();
  const employee = employees.find((emp) => emp.id === Number(id));
  if (!employee) return null;
  writeJSON(EMPLOYEES_FILE, employees.filter((emp) => emp.id !== Number(id)));
  const deleted = getDeletedEmployees();
  deleted.push({ ...employee, deletedAt: new Date().toISOString() });
  writeJSON(DELETED_FILE, deleted);
  return employee;
}

// "Restore" moves it back. "changes" lets the admin edit fields while restoring.
function restoreEmployee(id, changes = {}) {
  const deleted = getDeletedEmployees();
  const record = deleted.find((emp) => emp.id === Number(id));
  if (!record) return null;
  const { deletedAt, ...employee } = record; // eslint-disable-line no-unused-vars
  const restored = { ...employee, ...changes, id: employee.id };
  writeJSON(DELETED_FILE, deleted.filter((emp) => emp.id !== Number(id)));
  const employees = getEmployees();
  employees.push(restored);
  employees.sort((a, b) => a.id - b.id);
  writeJSON(EMPLOYEES_FILE, employees);
  return restored;
}

// Permanently remove from deleted-employees.json
function purgeEmployee(id) {
  const deleted = getDeletedEmployees();
  const remaining = deleted.filter((emp) => emp.id !== Number(id));
  if (remaining.length === deleted.length) return false;
  writeJSON(DELETED_FILE, remaining);
  return true;
}

// ---------- Departments ----------
// The list is departments.json plus any department an employee already uses.
function getDepartments() {
  const saved = readJSON(DEPARTMENTS_FILE);
  const used = getEmployees().map((e) => e.department);
  const all = [...saved, ...used].filter(Boolean);
  const unique = [];
  all.forEach((d) => {
    if (!unique.some((u) => u.toLowerCase() === d.toLowerCase())) unique.push(d);
  });
  return unique.sort((a, b) => a.localeCompare(b));
}

// Save a new department name (ignores duplicates, any letter case).
// Returns the name as stored, so "hr" matches an existing "HR".
function addDepartment(name) {
  const clean = String(name || '').trim();
  if (!clean) return '';
  const existing = getDepartments().find((d) => d.toLowerCase() === clean.toLowerCase());
  if (existing) return existing;
  const saved = readJSON(DEPARTMENTS_FILE);
  saved.push(clean);
  writeJSON(DEPARTMENTS_FILE, saved);
  return clean;
}

// ---------- Users (sign up / login) ----------
// Older accounts had no names or role: default them to a regular user.
function normalizeUser(u) {
  return {
    firstName: u.username,
    lastName: '',
    role: 'user',
    ...u,
  };
}

function getUsers() {
  return readJSON(USERS_FILE).map(normalizeUser);
}

function findUser(username) {
  return getUsers().find((u) => u.username.toLowerCase() === String(username).toLowerCase());
}

function addUser(user) {
  const users = readJSON(USERS_FILE);
  users.push(user);
  writeJSON(USERS_FILE, users);
}

module.exports = {
  DATA_DIR,
  getEmployees,
  getDeletedEmployees,
  getEmployeeById,
  getDeletedById,
  addEmployee,
  updateEmployee,
  deleteEmployee,
  restoreEmployee,
  purgeEmployee,
  getDepartments,
  addDepartment,
  getUsers,
  findUser,
  addUser,
};
