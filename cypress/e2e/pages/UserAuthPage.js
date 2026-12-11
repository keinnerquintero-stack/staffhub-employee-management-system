// Page Object for /signup and /login
class UserAuthPage {
  visitSignup(type) {
    cy.visit(type === 'admin' ? '/signup?type=admin' : '/signup');
  }
  visitLogin() {
    cy.visit('/login');
  }
  // Fill the whole Sign Up form. confirm defaults to the same password.
  fillSignup({ firstName, lastName, username, password, confirm = password, role }) {
    if (role) cy.get(`[data-test="role-${role}"]`).check({ force: true });
    cy.get('[data-test="firstName"]').type(firstName);
    cy.get('[data-test="lastName"]').type(lastName);
    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="confirmPassword"]').type(confirm);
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
  successMessage() {
    return cy.get('[data-test="success-message"]');
  }
}

export default UserAuthPage;
