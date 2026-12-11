// utils/validate.js
// Checks the employee fields sent from the form or from Postman.

const { US_STATES, toStateCode } = require('./states');
const { usDigits, formatPhone } = require('./phone');

const FIELDS = ['name', 'designation', 'email', 'contact', 'department', 'hireDate', 'city', 'state'];

// Friendly names for error messages
const LABELS = {
  name: 'Full name', designation: 'Designation', email: 'Email', contact: 'Contact',
  department: 'Department', hireDate: 'Hire date', city: 'City', state: 'State',
};

// Pick only the fields we expect and trim extra spaces.
// Also accepts the old names (joiningDate, location) so old Postman requests still work.
function normalizeInput(body) {
  const src = { ...body };
  if (src.hireDate === undefined && src.joiningDate !== undefined) src.hireDate = src.joiningDate;
  if (src.city === undefined && src.location) {
    const parts = String(src.location).split(',');
    src.state = src.state || (parts.length > 1 ? parts.pop() : '');
    src.city = parts.join(',');
  }
  delete src.joiningDate;
  delete src.location;
  return src;
}

function cleanEmployee(body) {
  const src = normalizeInput(body);
  const employee = {};
  FIELDS.forEach((field) => {
    employee[field] = src[field] !== undefined ? String(src[field]).trim() : '';
  });
  employee.state = toStateCode(employee.state);
  employee.contact = formatPhone(employee.contact);
  return employee;
}

// Returns a list of error messages (empty list = valid).
function validateEmployee(employee) {
  const errors = [];
  FIELDS.forEach((field) => {
    if (!employee[field]) errors.push(`${LABELS[field]} is required`);
  });
  if (employee.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employee.email)) {
    errors.push('Email must be a valid email address');
  }
  if (employee.contact && !usDigits(employee.contact)) {
    errors.push('Contact must be a 10-digit US phone number, for example +1 (407)-111-1111');
  }
  if (employee.hireDate && Number.isNaN(Date.parse(employee.hireDate))) {
    errors.push('Hire date must be a valid date (YYYY-MM-DD)');
  }
  if (employee.state && !US_STATES[employee.state]) {
    errors.push('State must be a US state (for example CA)');
  }
  return errors;
}

module.exports = { FIELDS, normalizeInput, cleanEmployee, validateEmployee };
