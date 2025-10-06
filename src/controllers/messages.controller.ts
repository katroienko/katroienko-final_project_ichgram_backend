import { Request, Response } from "express";

import * as messagesService from "../services/messages.service";

import { MessageDocument } from "../db/Message";
import { AuthenticatedRequest } from "../typescript/interfaces";

export const sendMessageController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = (req as AuthenticatedRequest).user;
  const { recipientId, text } = req.body;

  if (!recipientId || !text) {
    res.status(400).json({ message: "recipientId and text are required" });
    return;
  }

  const message: MessageDocument = await messagesService.createMessage({
    sender: String(user._id),
    recipient: recipientId,
    text
  });

  res.status(201).json(message);
};

export const getConversationController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = (req as AuthenticatedRequest).user;
  const { userId } = req.params;

  const messages: MessageDocument[] = await messagesService.getConversation(
    String(user._id),
    userId
  );

  res.json(messages);
};

export const getConversationsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = (req as AuthenticatedRequest).user;

  const conversations = await messagesService.getConversations(String(user._id));

  res.json(conversations);
};

export const markAsReadController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { messageId } = req.params;

  const message: MessageDocument | null = await messagesService.markAsRead(messageId);

  res.json(message);
};

export const markConversationAsReadController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = (req as AuthenticatedRequest).user;
  const { userId } = req.params;

  await messagesService.markConversationAsRead(String(user._id), userId);

  res.json({ message: "Conversation marked as read" });
};
