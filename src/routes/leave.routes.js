import { Router } from 'express';

import {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  getLeaveAnalytics,
  getLeaveBalance,
} from '../controllers/leave.controller.js';

import verifyJWT from '../middlewares/auth.middleware.js';

import authorizeRoles from '../middlewares/role.middleware.js';

const router = Router();

router.use(verifyJWT);

router.post('/apply', authorizeRoles('Employee', 'Admin'), applyLeave);

router.get('/my-leaves', authorizeRoles('Employee', 'Admin'), getMyLeaves);

router.get('/balance', authorizeRoles('Employee', 'Admin'), getLeaveBalance);

router.get('/all', authorizeRoles('Admin'), getAllLeaves);

router.put('/approve/:id', authorizeRoles('Admin'), approveLeave);

router.put('/reject/:id', authorizeRoles('Admin'), rejectLeave);

router.get('/analytics', authorizeRoles('Admin'), getLeaveAnalytics);

export default router;
