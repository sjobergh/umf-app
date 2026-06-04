import { Router } from "express";
import { loginRequestSchema } from "@umf/shared/auth";
import * as authController from "../controllers/auth.controller.js";
import validate from "express-zod-safe";
import { refreshRequestSchema } from "@umf/shared/auth";

export const router = Router();

router.post("/login", authController.login);
router.post("/refresh", validate({body: refreshRequestSchema}), authController.refresh);
