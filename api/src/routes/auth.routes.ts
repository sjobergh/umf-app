import { Router } from "express";
import { loginRequestSchema, userDetailsSchema } from "@umf/shared/auth";
import * as authController from "../controllers/auth.controller.js";
import * as userController from "../controllers/user.controller.js";
import validate from "express-zod-safe";
import { refreshRequestSchema } from "@umf/shared/auth";
import { autheticate } from "../middleware/authenticate.js";

export const router = Router();

router.post("/login", authController.login);
router.post(
  "/refresh",
  validate({ body: refreshRequestSchema }),
  authController.refresh,
);
router.post(
  "/first-login",
  userController.firstLoginWithToken,
);
router.get(
  "/me",
  autheticate,
  authController.getMe,
);
