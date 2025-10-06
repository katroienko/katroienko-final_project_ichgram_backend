import { Types } from "mongoose";
import Message, { MessageDocument } from "../db/Message";
import HttpExeption from "../utils/HttpExeption";

interface CreateMessageParams {
  sender: string | Types.ObjectId;
  recipient: string | Types.ObjectId;
  text: string;
}

export const createMessage = async ({
  sender,
  recipient,
  text
}: CreateMessageParams): Promise<MessageDocument> => {
  const message = await Message.create({
    sender: typeof sender === 'string' ? sender : sender.toString(),
    recipient: typeof recipient === 'string' ? recipient : recipient.toString(),
    text,
    isRead: false
  });

  const populatedMessage = await Message.findById(message._id)
    .populate("sender", "username fullName profile")
    .populate("recipient", "username fullName profile");

  return populatedMessage as MessageDocument;
};

export const getConversation = async (
  userId1: string | Types.ObjectId,
  userId2: string | Types.ObjectId
): Promise<MessageDocument[]> => {
  const messages = await Message.find({
    $or: [
      { sender: userId1, recipient: userId2 },
      { sender: userId2, recipient: userId1 }
    ]
  })
    .populate("sender", "username fullName profile")
    .populate("recipient", "username fullName profile")
    .sort({ createdAt: 1 });

  return messages;
};

export const getConversations = async (
  userId: string | Types.ObjectId
): Promise<any[]> => {
  // Отримуємо всі повідомлення де користувач є sender або recipient
  const messages = await Message.find({
    $or: [{ sender: userId }, { recipient: userId }]
  })
    .populate("sender", "username fullName profile")
    .populate("recipient", "username fullName profile")
    .sort({ createdAt: -1 });

  // Групуємо по співрозмовниках і беремо останнє повідомлення
  const conversationsMap = new Map();

  messages.forEach((message: any) => {
    const otherUserId = message.sender._id.toString() === userId.toString()
      ? message.recipient._id.toString()
      : message.sender._id.toString();

    if (!conversationsMap.has(otherUserId)) {
      conversationsMap.set(otherUserId, {
        user: message.sender._id.toString() === userId.toString() ? message.recipient : message.sender,
        lastMessage: message,
        unreadCount: 0
      });
    }
  });

  // Підраховуємо непрочитані повідомлення
  const unreadMessages = await Message.find({
    recipient: userId,
    isRead: false
  });

  unreadMessages.forEach((msg: any) => {
    const conversation = conversationsMap.get(msg.sender.toString());
    if (conversation) {
      conversation.unreadCount++;
    }
  });

  return Array.from(conversationsMap.values());
};

export const markAsRead = async (
  messageId: string
): Promise<MessageDocument | null> => {
  const message = await Message.findByIdAndUpdate(
    messageId,
    { isRead: true },
    { new: true }
  )
    .populate("sender", "username fullName profile")
    .populate("recipient", "username fullName profile");

  if (!message) {
    throw HttpExeption(404, "Message not found");
  }

  return message;
};

export const markConversationAsRead = async (
  userId: string | Types.ObjectId,
  otherUserId: string | Types.ObjectId
): Promise<void> => {
  await Message.updateMany(
    {
      sender: otherUserId,
      recipient: userId,
      isRead: false
    },
    { isRead: true }
  );
};
