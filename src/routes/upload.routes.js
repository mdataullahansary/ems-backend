import { Router } from 'express';

import { uploadFile } from '../utils/cloudinary.js';

import verifyJWT from '../middlewares/auth.middleware.js';

import upload from '../middlewares/multer.middleware.js';

const router = Router();

router.post(
  '/',
  verifyJWT,

  upload.single('file'),

  uploadFile
);

export default router;
