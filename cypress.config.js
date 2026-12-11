// cypress.config.js
// Cypress settings for this project.
// Start the app first (npm start), then run: npx cypress open  (visual)
//                                       or: npx cypress run   (headless)

const { defineConfig } = require('cypress');
const fs = require('fs');
const path = require('path');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000', // so tests can write cy.visit('/login')
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    video: false,
    setupNodeEvents(on) {
      // A "task" runs in Node (not the browser). We use it to put the
      // JSON data files back to their seed state before each test file.
      on('task', {
        resetData() {
          const dataDir = path.join(__dirname, 'data');
          ['employees', 'deleted-employees', 'departments', 'users'].forEach((name) => {
            fs.copyFileSync(path.join(dataDir, 'seed', `${name}.seed.json`), path.join(dataDir, `${name}.json`));
          });
          return null; // a task must return something (null = done)
        },
      });
    },
  },
});
