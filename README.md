# EMS Backend

This is the backend server for the EMS project.
It is built with Express 5, MongoDB, JWT authentication, Multer file uploads, and Cloudinary file storage.

## Key Features

- REST API for authentication, employee management, attendance, leave, payroll, and analytics
- JWT-based protected routes
- File upload endpoint with Multer and Cloudinary
- MongoDB connection via Mongoose
- CORS support and cookie parsing

## Folder Structure

- `src/server.js` - application entry point
- `src/app.js` - Express app configuration and route registration
- `src/db/index.js` - MongoDB connection logic
- `src/routes/` - route definitions
- `src/controllers/` - business logic for API endpoints
- `src/middlewares/` - authentication, authorization, file upload middleware
- `src/utils/` - helpers for API responses, error handling, Cloudinary integration
- `public/` - static files and temporary upload storage

## Requirements

- Node.js 18+ recommended
- MongoDB instance or MongoDB Atlas connection string
- Cloudinary account for file uploads

## Setup

1. Open a terminal in `server/`
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in `server/` with the required environment variables.
4. Run the server in development mode:

```bash
npm run dev
```

## Environment Variables

Create `server/.env` and configure the following values:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017
DB_NAME=EMS
CORS_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRES_IN=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRES_IN=30d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> Note: `DB_NAME` is also defined in `src/constants.js` as `EMS`.

## Run

Start the backend server:

```bash
npm run dev
```

The server loads environment variables from `server/.env` using `dotenv` and starts the Express app on `PORT`.

## API Base Path

All endpoints are mounted under `/api/v1`.

## Main Routes Summary

### Authentication

- `POST /api/v1/auth/register` - register a new user
- `POST /api/v1/auth/login` - login and receive auth token
- `GET /api/v1/auth/logout` - logout (protected)

### Employees

- `GET /api/v1/employees/` - get all employees (Admin)
- `POST /api/v1/employees/` - create employee (Admin)
- `GET /api/v1/employees/me` - current user profile
- `PUT /api/v1/employees/me` - update own profile
- `GET /api/v1/employees/:id` - get employee by ID (Admin)
- `PUT /api/v1/employees/:id` - update employee (Admin)
- `DELETE /api/v1/employees/:id` - delete employee (Admin)

### Attendance

- `POST /api/v1/attendance/check-in` - check in (Employee/Admin)
- `POST /api/v1/attendance/check-out` - check out (Employee/Admin)
- `GET /api/v1/attendance/my-attendance` - user attendance (Employee/Admin)
- `GET /api/v1/attendance/all` - all attendance records (Admin)
- `GET /api/v1/attendance/analytics` - attendance analytics (Admin)

### Leaves

- `POST /api/v1/leaves/apply` - apply for leave (Employee/Admin)
- `GET /api/v1/leaves/my-leaves` - own leaves (Employee/Admin)
- `GET /api/v1/leaves/balance` - leave balance (Employee/Admin)
- `GET /api/v1/leaves/all` - all leaves (Admin)
- `PUT /api/v1/leaves/approve/:id` - approve leave (Admin)
- `PUT /api/v1/leaves/reject/:id` - reject leave (Admin)
- `GET /api/v1/leaves/analytics` - leave analytics (Admin)

### Payroll

- `POST /api/v1/payroll/generate` - generate payroll (Admin)
- `PUT /api/v1/payroll/pay/:id` - mark payroll as paid (Admin)
- `GET /api/v1/payroll/my-payrolls` - own payrolls (Employee/Admin)
- `GET /api/v1/payroll/all` - all payrolls (Admin)
- `GET /api/v1/payroll/analytics` - payroll analytics (Admin)
- `GET /api/v1/payroll/:id` - get single payroll (Admin)
- `DELETE /api/v1/payroll/:id` - delete payroll (Admin)

### Analytics

- `GET /api/v1/analytics/dashboard` - dashboard stats (Admin)
- `GET /api/v1/analytics/employees` - employee analytics (Admin)
- `GET /api/v1/analytics/attendance` - attendance analytics (Admin)
- `GET /api/v1/analytics/leaves` - leave analytics (Admin)
- `GET /api/v1/analytics/payroll` - payroll analytics (Admin)
- `GET /api/v1/analytics/monthly-report` - monthly report (Admin)

### Health Check

- `GET /api/v1/healthCheck` - server health check

## File Upload Endpoint

The backend exposes a protected upload route:

- `POST /api/v1/upload`

Requirements:

- Authenticated request via JWT in `Authorization: Bearer <token>` or cookie `accessToken`
- Multipart form upload field name: `file`
- Supported file types: `image/png`, `image/jpeg`, `image/jpg`, `application/pdf`
- Max file size: 5 MB

The upload flow:

1. `src/middlewares/multer.middleware.js` stores the file temporarily at `public/temp`
2. `src/utils/cloudinary.js` uploads the temp file to Cloudinary
3. the temp file is deleted after upload
4. response contains `url` and `public_id`

> If `public/temp` does not exist, create it before uploading files.

## Notes

- `src/app.js` uses `process.env.CORS_ORIGIN` for allowed cross-origin requests.
- `src/db/index.js` connects to MongoDB using `process.env.MONGODB_URI` and the `EMS` database.
- JWT secrets and expiration values are required for user authentication.

## Troubleshooting

- Ensure `.env` is loaded in `server/` and contains valid Cloudinary credentials.
- For file upload errors, confirm the request is `multipart/form-data` and uses the field name `file`.
- Check that `process.env.CORS_ORIGIN` matches the frontend origin if CORS errors occur.
