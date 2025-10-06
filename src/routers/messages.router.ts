import { Router } from "express";

import {
  sendMessageController,
  getConversationController,
  getConversationsController,
  markAsReadController,
  markConversationAsReadController,
} from "../controllers/messages.controller";

import { authenticate } from "../middlewares/authorization";

const messagesRouter: Router = Router();

messagesRouter.get("/conversations", authenticate, getConversationsController);

messagesRouter.get("/conversation/:userId", authenticate, getConversationController);

messagesRouter.post("/", authenticate, sendMessageController);

messagesRouter.put("/:messageId/read", authenticate, markAsReadController);

messagesRouter.put("/conversation/:userId/read", authenticate, markConversationAsReadController);

export default messagesRouter;
