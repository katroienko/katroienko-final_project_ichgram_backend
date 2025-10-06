import { Request, Response } from "express";

import * as notificationsService from "../services/notifications.service";

import { NotificationDocument } from "../db/Notification";
import { AuthenticatedRequest } from "../typescript/interfaces";

export const getNotificationsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = (req as AuthenticatedRequest).user;
  const result: NotificationDocument[] = await notificationsService.getNotificationsByUser(String(user._id));

  res.json(result);
};

export const markAsReadController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { notificationId } = req.params;
  const result: NotificationDocument | null = await notificationsService.markAsRead(notificationId);

  res.json(result);
};

export const markAllAsReadController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = (req as AuthenticatedRequest).user;
  await notificationsService.markAllAsRead(String(user._id));

  res.json({ message: "All notifications marked as read" });
};

export const deleteNotificationController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { notificationId } = req.params;
  await notificationsService.deleteNotification(notificationId);

  res.status(204).send();
};
