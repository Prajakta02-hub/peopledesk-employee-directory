# Employee Directory — Full Stack

A professional employee directory built with **React + TypeScript + Vite**, **Node.js + Express**, **Axios**, and **MySQL**.

## Features

- Create, read, update, and delete employee records
- Search employees by name (case-insensitive)
- Pagination (10 records per page)
- Responsive dashboard UI
- REST API with validation and CORS
- MySQL persistence; multiple users see the same records when connected to the same deployed database

## Project structure

```text
employee-directory-pro/
├── frontend/                 # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
├── backend/                  # Express REST API
│   ├── src/
│   │   ├── config/db.js
│   │   ├── routes/employees.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── database/schema.sql
└── .gitignore
```

---

## Part A — Run locally (baby steps)

### 1. Install the prerequisites

Install:
- **Node.js LTS** from https://nodejs.org/
- **MySQL Community Server** and optionally MySQL Workbench from https://dev.mysql.com/downloads/

After installation, open a NEW terminal and verify:

```bash
node -v
npm -v
```

### 2. Create the database

1. Open MySQL Workbench and connect to your local MySQL server.
2. Open `database/schema.sql`.
3. Execute the script (lightning bolt).

Or run this in a MySQL terminal:

```sql
CREATE DATABASE employee_directory;
USE employee_directory;
```

The backend creates the `employees` table automatically when it starts. The `schema.sql` file is also supplied for clarity.

### 3. Configure the backend

1. Open the project folder in VS Code.
2. Open a terminal and move into backend:

```bash
cd backend
```

3. Copy `.env.example` to a new file named `.env`.
4. Open `backend/.env` and enter the MySQL details:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=employee_directory
FRONTEND_URL=http://localhost:5173
```

Replace `YOUR_MYSQL_PASSWORD` with the password you created during MySQL installation. If your MySQL root account has no password, leave `DB_PASSWORD=` empty. Do not add quotes unless your password itself contains quotes.

5. Install backend packages and start the API:

```bash
npm install
npm run dev
```

Expected message: `API running at http://localhost:5000` and `MySQL connected...`

Keep this terminal running.

### 4. Configure the frontend

Open a SECOND terminal in VS Code:

```bash
cd frontend
```

Copy `frontend/.env.example` to `frontend/.env` (the example already points to the local API):

```env
VITE_API_URL=http://localhost:5000/api
```

Install and start:

```bash
npm install
npm run dev
```

Open the URL Vite prints, normally http://localhost:5173.

### 5. Test the application

- Add an employee using **Add employee**.
- Search by employee name.
- Edit an employee from the row action.
- Delete an employee.
- Add more than 10 records to test pagination.
- Refresh the browser; records remain because they are stored in MySQL.

Both terminals must remain running while testing locally.

---

## Part B — API endpoints

The API base URL is `http://localhost:5000/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/employees` | Fetch employees (`?page=1&limit=10&search=...`) |
| POST | `/employees` | Create an employee |
| PUT | `/employees/:id` | Update an employee |
| DELETE | `/employees/:id` | Delete an employee |
| GET | `/health` | API health check |

Employee fields: `id`, `name`, `email`, `role`, `created_at`.

Example POST body:

```json
{
  "name": "Aarav Shah",
  "email": "aarav@example.com",
  "role": "Software Engineer"
}
```

GET returns `{ data, pagination }`. Search and pagination are performed by the backend.

---

## Part C — Push to GitHub safely

1. Create a **public** repository on GitHub, for example `employee-directory-pro`.
2. Do not add a README/license from GitHub if you already have this project README.
3. In the VS Code terminal, from the project root:

```bash
git init
git add .
git status
```

4. Check that `.env` files are NOT listed. The `.gitignore` excludes them.
5. Commit and push:

```bash
git commit -m "Build full-stack employee directory"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/employee-directory-pro.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

**Never push passwords, database URLs, API secrets, or `.env` files.** If a password was accidentally committed, rotate/change it; deleting the file in a later commit is not enough.

---

## Part D — Deploy so other people can use it

A deployed frontend alone is not enough. The public app needs a hosted backend AND a hosted MySQL database. All users must connect to the same hosted database.

One straightforward deployment pattern is:
- MySQL: a managed MySQL provider (for example Aiven or another provider offering MySQL)
- Backend: Render (Node web service)
- Frontend: Vercel (Vite static site)

Provider dashboards and free-tier policies change, so follow the current provider setup screens and pricing.

### 1. Create a hosted MySQL database

1. Create a MySQL service with your chosen managed database provider.
2. Copy its host, port, database name, username, and password from its connection details.
3. If the provider supplies a CA certificate or requires SSL, follow its Node.js connection instructions. Do not disable certificate verification just to bypass a connection error.
4. If the provider offers an IP allowlist, allow the backend host according to the provider's instructions.
5. Keep these values private.

### 2. Deploy the backend

1. Push the project to GitHub.
2. In Render, create a **Web Service** and connect the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add these environment variables in the service dashboard:

```env
PORT=5000
DB_HOST=YOUR_HOSTED_MYSQL_HOST
DB_PORT=3306
DB_USER=YOUR_HOSTED_MYSQL_USER
DB_PASSWORD=YOUR_HOSTED_MYSQL_PASSWORD
DB_NAME=YOUR_HOSTED_DATABASE_NAME
FRONTEND_URL=https://YOUR-FRONTEND-DOMAIN.vercel.app
```

Use the exact connection values from your database provider. Do not commit these values to GitHub.

7. Deploy. Copy the backend public URL, e.g. `https://your-api.onrender.com`.
8. Test `https://your-api.onrender.com/api/health`. It should return a JSON status.

### 3. Deploy the frontend

1. In Vercel, import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite.
4. Add environment variable:

```env
VITE_API_URL=https://YOUR-BACKEND-DOMAIN/api
```

5. Deploy. Copy the frontend URL.

### 4. Connect CORS to the real frontend URL

Go back to the backend service's environment variables and change:

```env
FRONTEND_URL=https://YOUR-FRONTEND-DOMAIN.vercel.app
```

Save/redeploy the backend. If you use a custom domain, use that exact origin.

### 5. Final live test

Open the public frontend URL and add an employee. Open the same URL in another browser/device and refresh. The record should appear there too, because both clients use the same deployed API and MySQL database.

**Important:** The frontend environment variable is read at build time; if you change `VITE_API_URL`, redeploy/rebuild the frontend.

---

## Troubleshooting

- **Access denied for user**: check `DB_USER` and `DB_PASSWORD`; verify the account is allowed to connect.
- **Unknown database**: create the database or correct `DB_NAME`.
- **ECONNREFUSED localhost:3306**: make sure MySQL Server is running.
- **CORS error**: make `FRONTEND_URL` exactly match the frontend origin, including `https://`, with no trailing slash; redeploy backend.
- **Network Error in browser**: check backend is running and `VITE_API_URL` points to the API base URL ending in `/api`.
- **Port already in use**: stop the other process or change `PORT`.
- **Hosted DB SSL issue**: use the SSL configuration required by your provider; consult its current Node.js/MySQL instructions.

## Security notes

This is an assignment-ready CRUD application, not a production HR system. Before handling real employee data, add authentication/authorization, rate limiting, audit logs, stricter operational controls, backups, and privacy/legal review. Do not store real sensitive employee data in a demo.
