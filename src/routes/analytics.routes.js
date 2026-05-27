import { Router } from 'express';

import {
  getDashboardStats,
  getEmployeeAnalytics,
  getAttendanceAnalytics,
  getLeaveAnalytics,
  getPayrollAnalytics,
  getMonthlyReport,
} from '../controllers/analytics.controller.js';

import verifyJWT from '../middlewares/auth.middleware.js';

import authorizeRoles from '../middlewares/role.middleware.js';

const router = Router();

router.use(verifyJWT);

router.use(authorizeRoles('Admin'));

router.get('/dashboard', getDashboardStats);

router.get('/employees', getEmployeeAnalytics);

router.get('/attendance', getAttendanceAnalytics);

router.get('/leaves', getLeaveAnalytics);

router.get('/payroll', getPayrollAnalytics);

router.get('/monthly-report', getMonthlyReport);

export default router;
