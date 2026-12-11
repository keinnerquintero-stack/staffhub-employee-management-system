// Page Object for the Add / Edit / Restore Employee form
class EmployeeFormPage {
  // Fill the fields you pass in. Text boxes are typed; dropdowns are selected.
  // Example: form.fill({ name: 'Jane', department: 'HR', state: 'TX' })
  fill(employee) {
    Object.keys(employee).forEach((field) => {
      if (field === 'department' || field === 'state') {
        cy.get(`[data-test="${field}"]`).select(employee[field]);
      } else {
        cy.get(`[data-test="${field}"]`).clear().type(employee[field]);
      }
    });
  }
  // Choose "+ Add new department..." and type a name
  addNewDepartment(name) {
    cy.get('[data-test="department"]').select('__new__');
    cy.get('[data-test="newDepartment"]').should('be.visible').clear().type(name);
  }
  save() {
    cy.get('[data-test="save-employee"]').click();
  }
}

export default EmployeeFormPage;
