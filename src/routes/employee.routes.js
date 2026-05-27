import {
  Router,
} from "express";

import {
  createEmployee,
  getAllEmployees,
  getSingleEmployee,
  updateEmployee,
  deleteEmployee,
  getMyProfile,
  updateMyProfile,
} from "../controllers/employee.controller.js";

import verifyJWT from "../middlewares/auth.middleware.js";

import authorizeRoles from "../middlewares/role.middleware.js";

const router = Router();

router.use(verifyJWT);

router.post(
  "/",
  authorizeRoles("Admin"),
  createEmployee
);

router.get(
  "/",
  authorizeRoles("Admin"),
  getAllEmployees
);

router.get(
  "/me",
  getMyProfile
);

router.put(
  "/me",
  updateMyProfile
);

router.get(
  "/:id",
  authorizeRoles("Admin"),
  getSingleEmployee
);

router.put(
  "/:id",
  authorizeRoles("Admin"),
  updateEmployee
);

router.delete(
  "/:id",
  authorizeRoles("Admin"),
  deleteEmployee
);

export default router;