# StaffHub: Employee Management System

**Phase-End Project:** Developing and Testing a Full-Stack Employee Management System
**Course:** Develop a Reliable Backend with Node and Express (Full-Stack Development Program with Generative AI)

**StaffHub** is an HR tool where an **admin** can add, view, update, delete and restore employee records, and **users** can sign up, log in and browse the Employee Directory. It is built with **Node.js, Express.js, EJS, cookie-parser and the `fs` module**. Employee data is stored in a JSON file, so there is no database. It is tested end to end with **Cypress**, and the API is tested with **Postman**.

![Admin Dashboard](screenshots/02-admin-dashboard.png)

---

## Table of contents

1. [Features](#features)
2. [Design](#design)
3. [Tech stack](#tech-stack)
4. [How the project meets the brief](#how-the-project-meets-the-brief)
5. [Quick start for graders](#quick-start-for-graders)
6. [Getting started](#getting-started)
7. [Project structure](#project-structure)
8. [Routes](#routes)
9. [Testing the API with Postman](#testing-the-api-with-postman)
10. [Testing with Cypress (beginner guide)](#testing-with-cypress-beginner-guide)
11. [Screenshots](#screenshots)

---

## Features

- **Admin Login** at `/admin/login`, protected by a signed cookie
- **Admin Dashboard** with totals (employees, departments, newest hire, recently deleted) and a card for each employee with **Edit** and **Delete** buttons
- **Search, filter and sort on the dashboard**: search by name, title, email or city, filter by department, and sort by newest, oldest, name, hire date or department
- **Add / Edit Employee** forms with server-side validation:
  - **Department** dropdown with every department, plus **+ Add new department...** to create one on the spot. New departments are saved in `data/departments.json` and show up everywhere, including the department count
  - **City** with suggestions as you type (US cities only), and **State** as a dropdown of all 50 US states plus DC
  - **Contact** phone numbers are formatted automatically as you type, like `+1 (407)-111-1111` (US numbers only)
  - **Hire Date** picker
- **Recently Deleted**: deleting an employee moves the record to `data/deleted-employees.json`. From the Recently Deleted page an admin can **restore** it as it was, **edit and restore** it with changes, or **delete it forever**
- **Sign Up with account type**: choose a **Regular user** or an **Admin** account, enter first and last name, and type the password twice (both must match). Opening Sign Up from the Admin Login page picks Admin for you
- The logged-in person's **first name** shows in the header and greetings
- **Use demo credentials** button on both login pages that fills in the demo username and password
- Passwords are hashed with Node's built-in `crypto` module and are never saved as plain text
- **Employee Directory** (the user dashboard) with a live search box, and **click any column header to sort** by that column (click again to reverse). The default order is by ID
- **REST API** at `/api/employees`, `/api/deleted-employees` and `/api/departments`
- All data is saved in JSON files in `data/` using the `fs` module (no database)
- Custom middleware for logging, authentication, a 404 page and error handling
- **36 Cypress end-to-end tests** written with the Page Object Model

## Design

The look is built on a simple color rule: **two colors that get along, plus one that pops**. The default theme uses **Navy `#0F1B3D`** and **White** for the pages, and **Hot Pink `#FF3D8B`** only on buttons and small highlights, so every action is easy to find. Text uses the **Inter** font, with **Instrument Serif** italics for accent words. Both load from Google Fonts, and the app falls back to system fonts when you're offline.

All colors are CSS variables at the top of `public/css/style.css`. Two other palettes are included. To switch, set `THEME=cream` (Cream, Ink Black and Burnt Orange) or `THEME=charcoal` (Charcoal, Sand and Electric Blue) in `.env`.

## Tech stack

| Tool | Used for |
|---|---|
| Node.js + npm | Runtime and package manager |
| Express.js | Server, routing and middleware |
| EJS | Server-side HTML templates (views) |
| cookie-parser | Reading and writing signed login cookies |
| fs module | Reading and writing the JSON data files |
| dotenv | Optional `.env` settings (port, admin password) |
| GeoNames city list | US city suggestions in `public/data/us-cities.json` ([GeoNames](https://www.geonames.org/), CC BY 4.0, via the `cities.json` package) |
| Cypress | Automated end-to-end tests in a real browser |
| Postman / Thunder Client | Manual API testing |

## How the project meets the brief

| Brief task | Where it is done | Lesson |
|---|---|---|
| 1. Set up a Node.js project with npm | `package.json`, `npm install` | 10 |
| 2. Use `fs` to read and write a JSON file (no database) | `utils/fileStore.js` (`readFileSync` / `writeFileSync`) | 12 |
| 3. Install Express, EJS and cookie-parser | `app.js`, `views/`, `middleware/auth.js` | 16, 17 |
| 4. CRUD API routes | `routes/apiRoutes.js` (JSON) and `routes/adminRoutes.js` (pages) | 15, 17 |
| 5. Cypress tests run in a visual environment | `cypress/e2e/*.cy.js`, `npx cypress open` | 20, 21 |
| Output: Admin Login, Admin Dashboard, Sign Up, User Login, Employee Directory | `views/` | See [Screenshots](#screenshots) |

## Quick start for graders

No coding knowledge is needed. These steps take about 5 minutes.

1. Install **Node.js 22 or newer** from [nodejs.org](https://nodejs.org/) (choose the LTS version and click through the installer).
2. Get the project: on this GitHub page click the green **Code** button, then **Download ZIP**, and unzip it. (Or use `git clone`, shown below.)
3. Open a terminal in the unzipped folder. On Windows, open the folder, click the address bar, type `cmd` and press Enter. On Mac, right-click the folder and choose **New Terminal at Folder**.
4. Type `npm install` and press Enter. Wait until it finishes.
5. Type `npm start` and press Enter. Leave this window open.
6. Open **http://localhost:3000/admin/login** in your browser and click **Use demo credentials**, then **Login**.

| Account | Username | Password | Can do |
|---|---|---|---|
| Admin | `admin` | `admin123` | Dashboard, add, edit, delete and restore employees |
| Regular user | `demo` | `demo123` | Employee Directory (read only) |

No `.env` file is needed: the app uses safe defaults. The sample data (20 employees) is already in `data/`, and `npm run reset-data` puts it back at any time. To stop the app, press `Ctrl + C` in the terminal.

The screenshots below show what each page should look like.

## Getting started

### Prerequisites

- **Node.js 22 or newer** (Cypress 16 needs it). Check with `node -v`.
- VS Code (recommended)

### 1. Install

```bash
git clone https://github.com/keinnerquintero-stack/staffhub-employee-management-system.git
cd staffhub-employee-management-system
npm install
```

The first `npm install` also downloads the Cypress app (about 500 MB), so it can take a few minutes.

### 2. (Optional) settings

The app works without any setup. To change the port or the admin password, copy the example file and edit it:

```bash
cp .env.example .env
```

| Variable | Default |
|---|---|
| `PORT` | `3000` |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | `admin123` |
| `COOKIE_SECRET` | `ems-dev-secret` |
| `THEME` | `navy` (also `cream` or `charcoal`) |

### 3. Run

```bash
npm start
```

Open **http://localhost:3000**.

| Page | URL | Login |
|---|---|---|
| Admin Login | http://localhost:3000/admin/login | `admin` / `admin123` |
| Sign Up | http://localhost:3000/signup | create a regular or admin account |
| User Login | http://localhost:3000/login | `demo` / `demo123`, or the account you created |
| Employee Directory | http://localhost:3000/ | requires a login |
| Recently Deleted | http://localhost:3000/admin/deleted | admin only |

**Tip:** both login pages have a **Use demo credentials** button that fills in the username and password for you, so you can log in with one click.

**Accounts:** admin accounts can log in on either page and use the dashboard. Regular accounts can only use the Employee Directory, and the Admin Login page tells them so. Usernames are 3 to 30 characters (letters, numbers, `.`, `_`, `-`) and passwords need at least 6 characters. Note: to keep the project simple for the course, anyone can create an admin account from Sign Up. A real app would only let an existing admin do that.

### Useful scripts

| Command | What it does |
|---|---|
| `npm start` | Start the server |
| `npm run dev` | Start and restart automatically when you save a file |
| `npm run reset-data` | Put the 20 sample employees back, empty Recently Deleted, reset departments, and reset user accounts to just the `demo` user |
| `npx cypress open` | Open the Cypress visual test runner |
| `npx cypress run` | Run all Cypress tests in the terminal |

## Project structure

```
staffhub-employee-management-system/
├── app.js                    # Entry point: settings, middleware, routes, 404, errors
├── routes/
│   ├── userRoutes.js         # /, /signup, /login, /logout
│   ├── adminRoutes.js        # admin login, dashboard, add/edit/delete, recently deleted
│   └── apiRoutes.js          # /api/employees, /api/deleted-employees, /api/departments
├── middleware/
│   └── auth.js               # loads the logged-in account, requireAdmin, requireUser
├── utils/
│   ├── fileStore.js          # fs read/write helpers for the JSON files
│   ├── accounts.js           # built-in admin + user accounts, login check
│   ├── password.js           # crypto hashing for user passwords
│   ├── validate.js           # employee field validation
│   ├── states.js             # list of US states
│   └── resetData.js          # npm run reset-data
├── views/                    # EJS templates
│   ├── partials/             # header, footer, shared login form, initials avatar
│   ├── admin/                # login, dashboard, employee-form, deleted
│   ├── directory.ejs, signup.ejs, login.ejs, 404.ejs, error.ejs
├── public/
│   ├── css/style.css
│   └── data/us-cities.json   # US cities by state for the City suggestions
├── data/
│   ├── employees.json        # active employees (the "Total Employees" number counts these)
│   ├── deleted-employees.json # Recently Deleted employees, until restored or deleted forever
│   ├── departments.json      # departments, including ones you add
│   ├── users.json            # accounts (hashed passwords, role, first and last name)
│   └── seed/                 # original copies used by reset-data and Cypress
├── cypress/
│   ├── e2e/                  # test files (*.cy.js)
│   │   └── pages/            # Page Objects (Lesson 21)
│   └── support/e2e.js        # custom command cy.loginAsAdmin()
├── cypress.config.js
├── postman/EMS.postman_collection.json
└── screenshots/
```

Each employee record looks like this:

```json
{
  "id": 1,
  "name": "Olivia Smith",
  "designation": "Software Engineer",
  "email": "olivia.smith@company.com",
  "contact": "+1 (415)-555-0120",
  "department": "Engineering",
  "hireDate": "2023-06-09",
  "city": "San Francisco",
  "state": "CA"
}
```

The **Total Employees** number on the dashboard is the number of records in `data/employees.json`. Deleted employees are moved to `data/deleted-employees.json` (with a `deletedAt` date) and are not counted until they are restored. Older records that still use `joiningDate` and `location` are read correctly and saved in the new format the next time they are edited.

## Routes

### Pages (EJS)

| Method | Route | Who | What it does |
|---|---|---|---|
| GET | `/` | user or admin | Employee Directory table |
| GET / POST | `/signup` | anyone | Create a regular or admin account (`/signup?type=admin` picks Admin) |
| GET / POST | `/login` | anyone | Login for any account (sets the signed `user` cookie) |
| GET | `/logout` | anyone | Clears the cookie |
| GET / POST | `/admin/login` | anyone | Admin login (only admin accounts get in) |
| GET | `/admin/dashboard` | admin | Totals and employee cards with search, filter and sort |
| GET | `/admin/employees/new` | admin | Add Employee form |
| POST | `/admin/employees` | admin | Save a new employee |
| GET | `/admin/employees/:id/edit` | admin | Edit Employee form |
| POST | `/admin/employees/:id/update` | admin | Save the changes |
| POST | `/admin/employees/:id/delete` | admin | Move an employee to Recently Deleted |
| GET | `/admin/deleted` | admin | Recently Deleted list |
| POST | `/admin/deleted/:id/restore` | admin | Restore as it was |
| GET | `/admin/deleted/:id/edit` | admin | Edit and Restore form |
| POST | `/admin/deleted/:id/restore-edited` | admin | Save the changes and restore |
| POST | `/admin/deleted/:id/purge` | admin | Delete forever |

HTML forms can only send GET and POST, so the pages use POST for update and delete. The JSON API below uses the proper PUT and DELETE methods.

### REST API (JSON)

| Method | Route | Auth | Response |
|---|---|---|---|
| GET | `/api/employees` | none | `200` list of all employees |
| GET | `/api/employees?department=HR` | none | `200` filtered list (query parameter) |
| GET | `/api/employees/:id` | none | `200` one employee or `404` (route parameter) |
| POST | `/api/employees` | admin | `201` created employee, `400` validation errors |
| PUT | `/api/employees/:id` | admin | `200` updated employee (send only the fields to change) |
| DELETE | `/api/employees/:id` | admin | `200` message (moved to Recently Deleted) or `404` |
| GET | `/api/deleted-employees` | admin | `200` list of recently deleted employees |
| POST | `/api/deleted-employees/:id/restore` | admin | `200` restored employee or `404` |
| GET | `/api/departments` | none | `200` list of department names |

Requests that need an admin return `401` if you have not logged in as admin.

## Testing the API with Postman

1. Start the app with `npm start`.
2. In Postman, click **Import** and choose `postman/EMS.postman_collection.json`.
3. Run **1. Admin Login** first. Postman saves the login cookie and sends it with the next requests automatically.
4. Run requests 2 to 11 in order. Each one has a small test that checks the status code. Use **Run collection** to run them all at once.

The same steps work in **Thunder Client** inside VS Code. Import the same file from the Collections menu.

Example body for **Create employee** (Body → raw → JSON):

```json
{
  "name": "Postman Tester",
  "designation": "QA Engineer",
  "email": "postman.tester@company.com",
  "contact": "+1 (312)-555-0100",
  "department": "Quality Assurance",
  "hireDate": "2024-05-01",
  "city": "Chicago",
  "state": "IL"
}
```

`state` must be a two-letter US state code. `contact` can be typed any way (`3125550100`, `312-555-0100`...) and is saved as `+1 (312)-555-0100`. A new department name is added to the department list automatically.

## Testing with Cypress (beginner guide)

### What is Cypress?

Cypress is a testing tool that **opens a real browser and uses your website the way a person would**. It visits pages, types into inputs, clicks buttons and then checks that the right thing appeared on the screen. Each check is called an **assertion**. If every assertion passes, the test is green. If one fails, Cypress shows you exactly which step broke and what the page looked like at that moment.

These are called **end-to-end (E2E) tests** because they test the whole app at once: the browser, the Express routes, the EJS views and the JSON file.

### How to run the tests

Cypress tests a running website, so you need **two terminals**.

**Terminal 1** starts the app and leaves it running:

```bash
npm start
```

**Terminal 2** runs the tests. There are two ways.

**Option A: the visual runner** (this is what the brief asks for)

```bash
npx cypress open
```

1. Choose **E2E Testing**.
2. Choose **Chrome** (or Electron) and click **Start E2E Testing**.
3. Click a test file, for example `01_admin_login.cy.js`. Cypress runs it and you can watch each step in the browser on the right. Click any step on the left to see what the page looked like at that moment ("time travel").

**Option B: headless in the terminal**

```bash
npx cypress run
```

This runs all five files without opening a window and prints a summary like this:

```
  ✔  01_admin_login.cy.js          5 passing
  ✔  02_admin_crud.cy.js           7 passing
  ✔  03_user_signup_login.cy.js   12 passing
  ✔  04_api.cy.js                  8 passing
  ✔  05_recently_deleted.cy.js     4 passing
  ✔  All specs passed!            36 passing
```

The tests reset the JSON files in `data/` (20 sample employees, no deleted employees, 5 departments, the demo user) before each file. **This also removes any accounts and employees you added by hand**, so copy `data/` somewhere first if you want to keep them. You don't need to clean up by hand. Run `npm run reset-data` any time you want a fresh start yourself.

### What the tests check

| File | Tests |
|---|---|
| `01_admin_login.cy.js` | The login form shows; a wrong password is rejected; a correct login opens the dashboard and sets the cookie; the demo button fills the form; the dashboard is blocked when logged out |
| `02_admin_crud.cy.js` | The total shows 20; an empty form shows errors; **add** (the phone number is formatted as you type), **edit** and **delete** an employee; dashboard search, department filter and sort; City suggestions fill City and State; adding a new department updates the department count |
| `03_user_signup_login.cy.js` | Visitors are sent to login; sign up a regular user; passwords that don't match are rejected; a duplicate username is rejected; a wrong password is rejected; the first name shows after login; sign up an admin from the Admin Login page; a regular user is refused at Admin Login; the Directory has 20 rows, is sorted by ID and sorts when a header is clicked; the demo button logs in; logout |
| `04_api.cy.js` | The same checks as Postman: GET, the filter, 404, 401 without login, create, update and delete as admin, an invalid state and a phone number that isn't 10 digits are rejected, delete and restore through the API, and the departments list |
| `05_recently_deleted.cy.js` | A deleted employee shows in Recently Deleted; restore as it was; edit and restore with changes; delete forever |

### How a test is written

```js
describe('Admin Login', () => {          // a group of related tests (a "suite")
  beforeEach(() => {                      // runs before every test in the group
    cy.visit('/admin/login');             // open the page
  });

  it('rejects wrong credentials', () => { // one test case
    cy.get('[data-test="username"]').type('admin');          // find the input and type
    cy.get('[data-test="password"]').type('wrong-password');
    cy.get('[data-test="submit"]').click();                  // click Login
    cy.get('[data-test="error-message"]')                    // find the error
      .should('contain.text', 'Invalid admin credentials');  // assertion
  });
});
```

| Command | Meaning |
|---|---|
| `describe()` / `it()` | Group of tests / one test |
| `before()`, `beforeEach()`, `afterEach()` | Lifecycle hooks: code that runs before or after tests (Lesson 21) |
| `cy.visit(url)` | Open a page. `baseUrl` in `cypress.config.js` means `/login` becomes `http://localhost:3000/login` |
| `cy.get(selector)` | Find an element on the page |
| `.type(text)`, `.click()`, `.clear()` | Act on that element |
| `.should(...)` | Assertion: wait until this is true, or fail |
| `cy.contains(text)` | Find an element by its text |
| `cy.url()`, `cy.getCookie()` | Check the address bar or a cookie |
| `cy.request()` | Call the API directly, like Postman |
| `cy.task('resetData')` | Run Node code (here, restore the JSON files) from a test |

**Why `data-test="..."`?** Every input and button in the EJS views has a `data-test` attribute. Tests find elements with it instead of with CSS classes, so changing the design never breaks a test. This is the same approach as the `[data-test="username"]` selectors in the Lesson 21 demo.

**Page Object Model (Lesson 21).** The files in `cypress/e2e/pages/` wrap each page in a class, for example `AdminLoginPage.fillUsername()`. The tests read like plain steps, and if a page changes you only update one file.

### Troubleshooting

| Problem | Fix |
|---|---|
| `cy.visit() failed trying to load http://localhost:3000` | The app is not running. Run `npm start` in another terminal. |
| `Cypress is not installed` / `binary not found` | Run `npx cypress install`. |
| `Port 3000 is already in use` | Stop the other app, or set `PORT=3001` in `.env` and change `baseUrl` in `cypress.config.js`. |
| Tests fail after you added or deleted employees by hand | That shouldn't happen, because the tests reset the data. If it does, run `npm run reset-data`. |
| Node version error from Cypress | Install Node 22 or newer. |

## Screenshots

| Admin Login | Admin Dashboard |
|---|---|
| ![Admin Login](screenshots/01-admin-login.png) | ![Admin Dashboard](screenshots/02-admin-dashboard.png) |

| Sign Up | User Login |
|---|---|
| ![Sign Up](screenshots/04-signup.png) | ![User Login](screenshots/05-user-login.png) |

| Employee Directory (sorted by name) | Add Employee (City suggestions) |
|---|---|
| ![Employee Directory](screenshots/06-employee-directory.png) | ![Add Employee](screenshots/03-add-employee.png) |

| Dashboard search and filter | Add a new department |
|---|---|
| ![Dashboard filter](screenshots/07-dashboard-filter.png) | ![New department](screenshots/08-new-department.png) |

| Recently Deleted |
|---|
| ![Recently Deleted](screenshots/09-recently-deleted.png) |

### Cypress test run

All 36 tests passing with `npx cypress run` (Cypress 16.5, Node 24, Windows):

![Cypress test run](screenshots/10-cypress-run.png)

---

## Author

**Keinner Quintero**. Phase-end project for the Backend Development for Full Stack Web Applications course.
