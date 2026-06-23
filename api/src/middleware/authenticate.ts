import { UserAccessToken } from "@umf/shared/users"
import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt.js"

export interface AuthRequest extends Request {
  auth?: UserAccessToken,
}

export async function autheticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")){
    res.status(401).json({
      errors: [{paths: [], message: "Authentication required"}],
    });

    return;
  }

  const token = header.slice(7);

  try {
    const payload = verifyAccessToken(token);

    if (!payload) {
      res.status(401).json({
        errors: [{paths: [], message: "Invalid or expired token"}],
      });
    }

    req.auth = payload;
    next();

  } catch {
    res.status(401).json({
      errors: [{paths: [], message: "Invalid or expired token"}],
    });
  }
}
