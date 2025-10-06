import {Schema, model, Document, Types} from "mongoose";

import { handleSaveError, setUpdateSettings } from "./hooks";

interface Message {
  sender: Types.ObjectId;
  recipient: Types.ObjectId;
  text: string;
  isRead: boolean;
}

export type MessageDocument = Message & Document;

const messageSchema = new Schema<MessageDocument>({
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
  text: {
    type: String,
    required: true,
  },
  isRead: {
    type: Boolean,
    default: false,
  }
}, {versionKey: false, timestamps: true});

messageSchema.post("save", handleSaveError);

messageSchema.pre("findOneAndUpdate", setUpdateSettings);

messageSchema.post("findOneAndUpdate", handleSaveError);

const Message = model<MessageDocument>("message", messageSchema);

export default Message;
