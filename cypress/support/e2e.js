// cypress/support/e2e.js
// This file runs before every spec file. Shared commands live here.

// cy.loginAsAdmin() logs in through the Admin Login form.
Cypress.Commands.add('loginAsAdmin', (username = 'admin', password = 'admin123') => {
  cy.visit('/admin/login');
  cy.get('[data-test="username"]').type(username);
  cy.get('[data-test="password"]').type(password);
  cy.get('[data-test="submit"]').click();
});
