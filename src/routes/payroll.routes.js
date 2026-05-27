import { Router } from 'express';

import {
  generatePayroll,
  markPayrollAsPaid,
  getMyPayrolls,
  getAllPayrolls,
  getSinglePayroll,
  getPayrollAnalytics,
  deletePayroll,
} from '../controllers/payroll.controller.js';

import verifyJWT from '../middlewares/auth.middleware.js';

import authorizeRoles from '../middlewares/role.middleware.js';

const router = Router();

router.use(verifyJWT);

router.post('/generate', authorizeRoles('Admin'), generatePayroll);

router.put('/pay/:id', authorizeRoles('Admin'), markPayrollAsPaid);

router.get('/my-payrolls', authorizeRoles('Employee', 'Admin'), getMyPayrolls);

router.get('/all', authorizeRoles('Admin'), getAllPayrolls);

router.get('/analytics', authorizeRoles('Admin'), getPayrollAnalytics);

router.get('/:id', authorizeRoles('Admin'), getSinglePayroll);

router.delete('/:id', authorizeRoles('Admin'), deletePayroll);

export default router;
