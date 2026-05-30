import { Response, NextFunction } from "express";
import { AuthRequest } from "./authenticate.js";
import { Role } from "@umf/shared/users";


export function requireRole(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const user = req.user;

    const hasRole = roles.some(r => user?.role == r);

    if (!hasRole) {
      res.status(403).json({
        errors: [{paths: [], message: "Forbidden"}],
      });

      return;
    }

    next();
  }
}
