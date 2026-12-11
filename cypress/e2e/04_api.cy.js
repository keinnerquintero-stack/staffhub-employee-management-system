// 04 - API tests with cy.request() (the same checks you can run in Postman)

describe('Employee REST API', () => {
  before(() => {
    cy.task('resetData');
  });

  it('GET /api/employees returns all 20 employees', () => {
    cy.request('/api/employees').then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.length(20);
    });
  });

  it('GET /api/employees?department=HR filters by department', () => {
    cy.request('/api/employees?department=HR').then((res) => {
      expect(res.status).to.eq(200);
      res.body.forEach((emp) => expect(emp.department).to.eq('HR'));
    });
  });

  it('GET /api/departments lists the departments', () => {
    cy.request('/api/departments').its('body').should('include', 'Engineering');
  });

  it('PUT rejects a state that is not in the US', () => {
    cy.request({ method: 'POST', url: '/admin/login', form: true, body: { username: 'admin', password: 'admin123' } });
    cy.request({ method: 'PUT', url: '/api/employees/1', body: { state: 'ZZ' }, failOnStatusCode: false })
      .its('status').should('eq', 400);
  });

  it('PUT rejects a phone number that is not 10 digits', () => {
    cy.request({ method: 'POST', url: '/admin/login', form: true, body: { username: 'admin', password: 'admin123' } });
    cy.request({ method: 'PUT', url: '/api/employees/1', body: { contact: '555-0100' }, failOnStatusCode: false })
      .then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.errors.join(' ')).to.contain('10-digit US phone number');
      });
  });

  it('GET /api/employees/999 returns 404', () => {
    cy.request({ url: '/api/employees/999', failOnStatusCode: false }).its('status').should('eq', 404);
  });

  it('POST without admin login returns 401', () => {
    cy.clearCookies();
    cy.request({ method: 'POST', url: '/api/employees', body: {}, failOnStatusCode: false })
      .its('status').should('eq', 401);
  });

  it('admin can create, update and delete through the API', () => {
    // Log in: Cypress keeps the cookie for the next requests
    cy.request({ method: 'POST', url: '/admin/login', form: true, body: { username: 'admin', password: 'admin123' } });

    cy.request('POST', '/api/employees', {
      name: 'API Tester',
      designation: 'QA Engineer',
      email: 'api.tester@company.com',
      contact: '+1-312-555-0100',
      department: 'Quality Assurance',
      hireDate: '2024-05-01',
      city: 'Chicago',
      state: 'IL',
    }).then((res) => {
      expect(res.status).to.eq(201);
      expect(res.body).to.have.property('id', 21);
      expect(res.body).to.have.property('contact', '+1 (312)-555-0100'); // saved in the US format

      cy.request('PUT', `/api/employees/${res.body.id}`, { city: 'Austin', state: 'TX' })
        .its('body.city').should('eq', 'Austin');

      // DELETE moves it to Recently Deleted, and it can be restored
      cy.request('DELETE', `/api/employees/${res.body.id}`).its('status').should('eq', 200);
      cy.request('/api/deleted-employees').its('body').should('have.length', 1);
      cy.request('POST', `/api/deleted-employees/${res.body.id}/restore`).its('body.id').should('eq', 21);
      cy.request('/api/deleted-employees').its('body').should('have.length', 0);
    });
  });
});
