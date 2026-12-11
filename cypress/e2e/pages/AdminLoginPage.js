// Page Object for /admin/login (Lesson 21: Page Object Model)
class AdminLoginPage {
  visit() {
    cy.visit('/admin/login');
  }
  fillUsername(username) {
    cy.get('[data-test="username"]').type(username);
  }
  fillPassword(password) {
    cy.get('[data-test="password"]').type(password);
  }
  submit() {
    cy.get('[data-test="submit"]').click();
  }
  errorMessage() {
    return cy.get('[data-test="error-message"]');
  }
}

export default AdminLoginPage;
