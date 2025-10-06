import { Types } from "mongoose";
import Notification, { NotificationDocument } from "../db/Notification";
import HttpExeption from "../utils/HttpExeption";

type NotificationType = 'like' | 'comment' | 'follow';

interface CreateNotificationParams {
  type: NotificationType;
  sender: string | Types.ObjectId;
  recipient: string | Types.ObjectId;
  post?: string | Types.ObjectId;
  comment?: string | Types.ObjectId;
}

export const createNotification = async ({
  type,
  sender,
  recipient,
  post,
  comment
}: CreateNotificationParams): Promise<NotificationDocument> => {
  // Don't create notification if user is notifying themselves
  const senderString = typeof sender === 'string' ? sender : sender.toString();
  const recipientString = typeof recipient === 'string' ? recipient : recipient.toString();

  if (senderString === recipientString) {
    throw HttpExeption(400, "Cannot create notification for yourself");
  }

  const notification = await Notification.create({
    type,
    sender: senderString,
    recipient: recipientString,
    post: typeof post === 'string' ? post : post?.toString(),
    comment: typeof comment === 'string' ? comment : comment?.toString(),
    isRead: false
  });

  return notification;
};

export const getNotificationsByUser = async (
  userId: string | Types.ObjectId
): Promise<NotificationDocument[]> => {
  const notifications = await Notification.find({ recipient: userId })
    .populate("sender", "fullName username profile")
    .populate("post", "image")
    .sort({ createdAt: -1 })
    .limit(50);

  return notifications;
};

export const markAsRead = async (
  notificationId: string
): Promise<NotificationDocument | null> => {
  const notification = await Notification.findByIdAndUpdate(
    notificationId,
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw HttpExeption(404, "Notification not found");
  }

  return notification;
};

export const markAllAsRead = async (
  userId: string | Types.ObjectId
): Promise<void> => {
  await Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true }
  );
};

export const deleteNotification = async (
  notificationId: string
): Promise<void> => {
  const notification = await Notification.findByIdAndDelete(notificationId);

  if (!notification) {
    throw HttpExeption(404, "Notification not found");
  }
};
