import { Router } from 'express';

import {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  getAttendanceAnalytics,
} from '../controllers/attendance.controller.js';

import verifyJWT from '../middlewares/auth.middleware.js';

import authorizeRoles from '../middlewares/role.middleware.js';

const router = Router();

router.use(verifyJWT);

router.post('/check-in', authorizeRoles('Employee', 'Admin'), checkIn);

router.post('/check-out', authorizeRoles('Employee', 'Admin'), checkOut);

router.get('/my-attendance', authorizeRoles('Employee', 'Admin'), getMyAttendance);

router.get('/all', authorizeRoles('Admin'), getAllAttendance);

router.get('/analytics', authorizeRoles('Admin'), getAttendanceAnalytics);

export default router;
