import {Schema, model, Document, Types} from "mongoose";

import { handleSaveError, setUpdateSettings } from "./hooks";

type NotificationType = 'like' | 'comment' | 'follow';

interface Notification {
  type: NotificationType;
  sender: Types.ObjectId;
  recipient: Types.ObjectId;
  post?: Types.ObjectId;
  comment?: Types.ObjectId;
  isRead: boolean;
}

export type NotificationDocument = Notification & Document;

const notificationSchema = new Schema<NotificationDocument>({
  type: {
    type: String,
    enum: ['like', 'comment', 'follow'],
    required: true,
  },
  sender: {
    type: Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  recipient: {
    type: Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  post: {
    type: Schema.Types.ObjectId,
    ref: "post",
  },
  comment: {
    type: Schema.Types.ObjectId,
    ref: "comment",
  },
  isRead: {
    type: Boolean,
    default: false,
  }
}, {versionKey: false, timestamps: true});

notificationSchema.post("save", handleSaveError);

notificationSchema.pre("findOneAndUpdate", setUpdateSettings);

notificationSchema.post("findOneAndUpdate", handleSaveError);

const Notification = model<NotificationDocument>("notification", notificationSchema);

export default Notification;
