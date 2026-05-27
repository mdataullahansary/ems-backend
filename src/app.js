import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

console.log(process.env.CORS_ORIGIN);

const app = express();
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(express.static('public'));
app.use(cookieParser());
console.log('Server is running on port 3000');

//imports routes
import healthCheckRouter from './routes/healthCheck.routes.js';
import authRouter from './routes/auth.routes.js';
import employeeRoutes from './routes/employee.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import leaveRoutes from './routes/leave.routes.js';
import payrollRoutes from './routes/payroll.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import analyticsRoutes from "./routes/analytics.routes.js";

//routes
app.use('/api/v1/healthCheck', healthCheckRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/employees', employeeRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/leaves', leaveRoutes);
app.use('/api/v1/payroll', payrollRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
export default app;
