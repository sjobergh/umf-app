import { Router } from "express";
import { loginRequestSchema } from "@umf/shared/auth"
import * as authController from "../controllers/auth.controller.js"

export const router = Router();

router.post(
  "/login",
  authController.login
)
