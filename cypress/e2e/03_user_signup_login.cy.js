// 03 - Sign Up (regular and admin), Login and the Employee Directory
import UserAuthPage from './pages/UserAuthPage';

describe('Sign Up, Login and Employee Directory', () => {
  const auth = new UserAuthPage();
  const stamp = Date.now();
  const user = { firstName: 'Taylor', lastName: 'Brooks', username: `student${stamp}`, password: 'Password123' };
  const admin = { firstName: 'Morgan', lastName: 'Hale', username: `boss${stamp}`, password: 'Password123', role: 'admin' };

  before(() => {
    cy.task('resetData');
  });

  it('sends visitors to the login page if they are not logged in', () => {
    cy.visit('/');
    cy.url().should('include', '/login');
  });

  it('rejects passwords that do not match', () => {
    auth.visitSignup();
    auth.fillSignup({ ...user, confirm: 'Different123' });
    cy.get('[data-test="match-hint"]').should('contain.text', 'Passwords do not match');
    // Skip the browser check so the server check runs too
    cy.get('[data-test="signup-form"]').invoke('attr', 'novalidate', 'novalidate');
    auth.submit();
    auth.errorMessage().should('contain.text', 'Passwords do not match');
  });

  it('creates a regular account', () => {
    auth.visitSignup();
    cy.contains('h2', 'Sign Up');
    cy.get('[data-test="role-user"]').should('be.checked');
    auth.fillSignup(user);
    cy.get('[data-test="match-hint"]').should('contain.text', 'Passwords match');
    auth.submit();
    cy.url().should('include', '/login');
    auth.successMessage().should('contain.text', 'Account created');
  });

  it('does not allow the same username twice', () => {
    auth.visitSignup();
    auth.fillSignup(user);
    auth.submit();
    auth.errorMessage().should('contain.text', 'Username already exists');
  });

  it('rejects a wrong password', () => {
    auth.visitLogin();
    auth.fillUsername(user.username);
    auth.fillPassword('not-my-password');
    auth.submit();
    auth.errorMessage().should('contain.text', 'Invalid username or password');
  });

  it('logs in, greets the user by first name and shows the directory', () => {
    auth.visitLogin();
    cy.contains('h2', 'User Login');
    auth.fillUsername(user.username);
    auth.fillPassword(user.password);
    auth.submit();

    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    cy.contains('h1', 'Employee Directory');
    cy.get('[data-test="current-user"]').should('contain.text', 'Taylor');
    cy.get('[data-test="employee-row"]').should('have.length', 20);
    cy.get('[data-test="employee-table"] thead').should('contain.text', 'Hire Date');
  });

  it('a regular user cannot open the admin dashboard', () => {
    auth.visitLogin();
    auth.fillUsername(user.username);
    auth.fillPassword(user.password);
    auth.submit();
    cy.visit('/admin/dashboard');
    cy.url().should('include', '/admin/login');
  });

  it('sorts the directory when a column header is clicked', () => {
    auth.visitLogin();
    cy.get('[data-test="fill-demo"]').click();
    auth.submit();

    // Default order is by ID
    cy.get('[data-test="employee-row"]').first().should('contain.text', 'Olivia Smith');
    cy.get('[data-test="sort-name"]').click();          // A to Z
    cy.get('[data-test="employee-row"]').first().should('contain.text', 'Alexander Lewis');
    cy.get('[data-test="sort-name"]').click();          // Z to A
    cy.get('[data-test="employee-row"]').first().should('contain.text', 'Victoria Walker');
    cy.get('[data-test="sort-id"]').click();            // back to ID
    cy.get('[data-test="employee-row"]').first().find('td').first().should('have.text', '1');
  });

  it('creates an admin account from the Admin Login page and logs in as admin', () => {
    cy.visit('/admin/login');
    cy.get('[data-test="signup-admin-link"]').click();
    cy.get('[data-test="role-admin"]').should('be.checked');
    auth.fillSignup(admin);
    auth.submit();

    cy.url().should('include', '/admin/login');
    auth.successMessage().should('contain.text', 'Admin account created');
    auth.fillUsername(admin.username);
    auth.fillPassword(admin.password);
    auth.submit();
    cy.contains('h1', 'Welcome, Morgan!');
  });

  it('a regular account is refused at the Admin Login page', () => {
    cy.visit('/admin/login');
    auth.fillUsername(user.username);
    auth.fillPassword(user.password);
    auth.submit();
    auth.errorMessage().should('contain.text', 'does not have admin access');
  });

  it('logs in with the demo account button', () => {
    auth.visitLogin();
    cy.get('[data-test="fill-demo"]').click();
    cy.get('[data-test="username"]').should('have.value', 'demo');
    auth.submit();
    cy.contains('h1', 'Employee Directory');
    cy.get('[data-test="current-user"]').should('contain.text', 'Demo');
  });

  it('logs out', () => {
    auth.visitLogin();
    auth.fillUsername(user.username);
    auth.fillPassword(user.password);
    auth.submit();
    cy.get('[data-test="logout"]').click();
    cy.url().should('include', '/login');
    cy.getCookie('user').should('not.exist');
  });
});
