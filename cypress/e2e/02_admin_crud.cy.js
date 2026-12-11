// 02 - Admin adds, views, edits and deletes an employee, and uses the dashboard tools
import EmployeeFormPage from './pages/EmployeeFormPage';

describe('Admin Dashboard - Employee CRUD', () => {
  const form = new EmployeeFormPage();

  const newEmployee = {
    name: 'Jordan Rivera',
    designation: 'Backend Developer',
    email: 'jordan.rivera@company.com',
    contact: '2065550101', // typed as plain digits, the form formats it
    department: 'Engineering',
    hireDate: '2024-02-12',
    city: 'Seattle',
    state: 'WA',
  };

  before(() => {
    cy.task('resetData');
  });

  beforeEach(() => {
    cy.loginAsAdmin(); // custom command from cypress/support/e2e.js
  });

  it('shows the total number of employees and departments', () => {
    cy.get('[data-test="total-employees"]').should('contain.text', 'Total Employees: 20');
    cy.get('[data-test="employee-card"]').should('have.length', 20);
    cy.get('[data-test="department-count"]').should('have.text', '5');
  });

  it('searches, filters by department and sorts the cards', () => {
    cy.get('[data-test="dashboard-search"]').type('olivia');
    cy.get('[data-test="employee-card"]:visible').should('have.length', 1).and('contain.text', 'Olivia Smith');
    cy.get('[data-test="dashboard-search"]').clear();

    cy.get('[data-test="department-filter"]').select('HR');
    cy.get('[data-test="employee-card"]:visible').each(($card) => {
      expect($card.attr('data-department')).to.eq('HR');
    });
    cy.get('[data-test="department-filter"]').select('');

    cy.get('[data-test="dashboard-sort"]').select('name');
    cy.get('[data-test="employee-card"]').first().should('contain.text', 'Alexander Lewis');
  });

  it('shows validation errors when the form is empty', () => {
    cy.get('[data-test="add-employee"]').click();
    // Turn off the browser's own "required" check so the server validation runs
    cy.get('[data-test="employee-form"]').invoke('attr', 'novalidate', 'novalidate');
    form.save();
    cy.get('[data-test="form-errors"]').should('contain.text', 'Full name is required');
  });

  it('suggests cities while typing and fills in the state', () => {
    cy.get('[data-test="add-employee"]').click();
    cy.get('[data-test="city"]').type('Seatt');
    cy.get('[data-test="city-suggestions"] li').contains('Seattle').click();
    cy.get('[data-test="city"]').should('have.value', 'Seattle');
    cy.get('[data-test="state"]').should('have.value', 'WA');
  });

  it('adds a new employee', () => {
    cy.get('[data-test="add-employee"]').click();
    cy.url().should('include', '/admin/employees/new');
    form.fill(newEmployee);
    cy.get('[data-test="contact"]').should('have.value', '+1 (206)-555-0101');
    form.save();

    cy.url().should('include', '/admin/dashboard');
    cy.get('[data-test="flash-message"]').should('contain.text', 'Jordan Rivera was added');
    cy.get('[data-test="total-employees"]').should('contain.text', 'Total Employees: 21');
    // Newest employee is shown first
    cy.get('[data-test="employee-card"]').first().should('contain.text', 'Jordan Rivera').and('contain.text', 'Seattle, WA')
      .and('contain.text', '+1 (206)-555-0101');
  });

  it('edits the employee and creates a new department', () => {
    cy.contains('[data-test="employee-card"]', 'Jordan Rivera')
      .find('[data-test="edit-employee"]').click();
    cy.contains('h1', 'Edit Employee');
    cy.get('[data-test="name"]').should('have.value', 'Jordan Rivera');
    form.fill({ designation: 'Senior Backend Developer', city: 'Portland', state: 'OR' });
    form.addNewDepartment('Platform');
    form.save();

    cy.get('[data-test="flash-message"]').should('contain.text', 'Jordan Rivera was updated');
    cy.contains('[data-test="employee-card"]', 'Jordan Rivera')
      .should('contain.text', 'Senior Backend Developer')
      .and('contain.text', 'Platform')
      .and('contain.text', 'Portland, OR');
    // The new department is counted and shows up in the filter
    cy.get('[data-test="department-count"]').should('have.text', '6');
    cy.get('[data-test="department-filter"]').find('option').should('contain.text', 'Platform');
  });

  it('deletes the employee (moves it to Recently Deleted)', () => {
    // Cypress clicks "OK" on the confirm() popup automatically
    cy.contains('[data-test="employee-card"]', 'Jordan Rivera')
      .find('[data-test="delete-employee"]').click();

    cy.get('[data-test="flash-message"]').should('contain.text', 'Jordan Rivera was moved to Recently Deleted');
    cy.get('[data-test="total-employees"]').should('contain.text', 'Total Employees: 20');
    cy.contains('[data-test="employee-card"]', 'Jordan Rivera').should('not.exist');
  });
});
