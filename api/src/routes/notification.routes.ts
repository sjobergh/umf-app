import express, { Router } from "express";

import {
  getMyPushSubscriptionStatus,
  sendTestPushNotification,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
} from "../controllers/notification.controller.js";
import { autheticate } from "../middleware/authenticate.js";

export const router: Router = express.Router();

router.get("/push-subscriptions/me", autheticate, getMyPushSubscriptionStatus);
router.post("/push-subscriptions", autheticate, subscribeToPushNotifications);
router.delete("/push-subscriptions", autheticate, unsubscribeFromPushNotifications);
router.post("/test", autheticate, sendTestPushNotification);
