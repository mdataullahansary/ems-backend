import { Router } from 'express';
import { registerUser, login, logoutUser } from '../controllers/user.controller.js';
import verifyJWT from '../middlewares/auth.middleware.js';

const router = Router();

router.route('/register').post( registerUser);
router.route('/login').post(login);
router.route('/logout').get(verifyJWT,logoutUser)

export default router;
