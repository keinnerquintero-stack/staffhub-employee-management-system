// utils/resetData.js
// Run with: npm run reset-data
// Copies the seed files back over the live data files so you start fresh.

const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
const FILES = ['employees', 'deleted-employees', 'departments', 'users'];

FILES.forEach((name) => {
  fs.copyFileSync(path.join(dataDir, 'seed', `${name}.seed.json`), path.join(dataDir, `${name}.json`));
});

console.log('Data reset: employees, deleted-employees, departments and users restored from data/seed/');
