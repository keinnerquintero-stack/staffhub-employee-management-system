// 05 - Recently Deleted: restore as-is, edit and restore, delete forever

describe('Recently Deleted', () => {
  before(() => {
    cy.task('resetData');
  });

  beforeEach(() => {
    cy.loginAsAdmin();
  });

  // Helper: delete an employee from the dashboard by name
  const deleteFromDashboard = (name) => {
    cy.visit('/admin/dashboard');
    cy.contains('[data-test="employee-card"]', name).find('[data-test="delete-employee"]').click();
    cy.get('[data-test="flash-message"]').should('contain.text', `${name} was moved to Recently Deleted`);
  };

  it('starts empty', () => {
    cy.visit('/admin/deleted');
    cy.get('[data-test="deleted-empty"]').should('be.visible');
  });

  it('restores an employee with the same information', () => {
    deleteFromDashboard('Grace Lee');
    cy.get('[data-test="nav-deleted"]').click();
    cy.contains('[data-test="deleted-row"]', 'Grace Lee').find('[data-test="restore-employee"]').click();

    cy.get('[data-test="flash-message"]').should('contain.text', 'Grace Lee was restored');
    cy.get('[data-test="total-employees"]').should('contain.text', 'Total Employees: 20');
    cy.contains('[data-test="employee-card"]', 'Grace Lee').should('have.attr', 'data-id', '19'); // same id as before
  });

  it('edits fields before restoring', () => {
    deleteFromDashboard('Henry Clark');
    cy.visit('/admin/deleted');
    cy.contains('[data-test="deleted-row"]', 'Henry Clark').find('[data-test="edit-restore-employee"]').click();
    cy.contains('h1', 'Edit and Restore Employee');
    cy.get('[data-test="designation"]').should('have.value', 'QA Engineer').clear().type('QA Lead');
    cy.get('[data-test="save-employee"]').should('contain.text', 'Restore Employee').click();

    cy.get('[data-test="flash-message"]').should('contain.text', 'Henry Clark was restored');
    cy.contains('[data-test="employee-card"]', 'Henry Clark').should('contain.text', 'QA Lead');
  });

  it('deletes an employee forever', () => {
    deleteFromDashboard('Mia Davis');
    cy.visit('/admin/deleted');
    cy.contains('[data-test="deleted-row"]', 'Mia Davis').find('[data-test="purge-employee"]').click();
    cy.get('[data-test="flash-message"]').should('contain.text', 'Mia Davis was permanently deleted');
    cy.get('[data-test="deleted-empty"]').should('be.visible');
    cy.request('/api/employees').its('body').should('have.length', 19);
  });
});
