import { Router } from "express";

import {
  getNotificationsController,
  markAsReadController,
  markAllAsReadController,
  deleteNotificationController,
} from "../controllers/notifications.controller";

import { authenticate } from "../middlewares/authorization";

const notificationsRouter: Router = Router();

notificationsRouter.get("/", authenticate, getNotificationsController);

notificationsRouter.put("/:notificationId/read", authenticate, markAsReadController);

notificationsRouter.put("/read-all", authenticate, markAllAsReadController);

notificationsRouter.delete("/:notificationId", authenticate, deleteNotificationController);

export default notificationsRouter;
