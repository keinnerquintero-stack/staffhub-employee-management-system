// 01 - Admin Login
import AdminLoginPage from './pages/AdminLoginPage';

describe('Admin Login', () => {
  const adminLogin = new AdminLoginPage();

  before(() => {
    cy.task('resetData'); // start from the seed data
  });

  beforeEach(() => {
    adminLogin.visit();
  });

  afterEach(() => {
    cy.log('Test completed');
  });

  it('shows the Admin Login form', () => {
    cy.contains('h2', 'Admin Login');
    cy.get('[data-test="username"]').should('be.visible');
    cy.get('[data-test="password"]').should('be.visible');
    cy.get('[data-test="submit"]').should('contain.text', 'Login');
  });

  it('rejects wrong credentials', () => {
    adminLogin.fillUsername('admin');
    adminLogin.fillPassword('wrong-password');
    adminLogin.submit();
    adminLogin.errorMessage().should('contain.text', 'Invalid admin credentials');
    cy.url().should('include', '/admin/login');
  });

  it('logs in with valid credentials and opens the dashboard', () => {
    adminLogin.fillUsername('admin');
    adminLogin.fillPassword('admin123');
    adminLogin.submit();
    cy.url().should('include', '/admin/dashboard');
    cy.contains('h1', 'Welcome, Admin!');
    cy.getCookie('user').should('exist'); // cookie-parser set the signed login cookie
  });

  it('fills the demo credentials with one click', () => {
    cy.get('[data-test="fill-demo"]').click();
    cy.get('[data-test="username"]').should('have.value', 'admin');
    cy.get('[data-test="password"]').should('have.value', 'admin123');
    adminLogin.submit();
    cy.url().should('include', '/admin/dashboard');
  });

  it('blocks the dashboard when not logged in', () => {
    cy.clearCookies();
    cy.visit('/admin/dashboard');
    cy.url().should('include', '/admin/login');
  });
});
