import { Router } from "express";

import {
  createPostController,
  getAllPostsController,
  getUserPostsController,
  getCurrentUserPostsController,
  getPostByIdController,
  updatePostController,
  deletePostController,
  likePostController,
  addCommentController,
  deleteCommentController,
} from "../controllers/posts.controller";

import { authenticate } from "../middlewares/authorization";
import upload from "../middlewares/upload";

const postsRouter: Router = Router();

postsRouter.get("/", authenticate, getAllPostsController);

postsRouter.post("/", authenticate, upload.single("image"), createPostController);

postsRouter.get("/my-posts", authenticate, getCurrentUserPostsController);

postsRouter.get("/user/:userId", authenticate, getUserPostsController);

postsRouter.get("/:postId", authenticate, getPostByIdController);

postsRouter.put("/:postId", authenticate, updatePostController);

postsRouter.delete("/:postId", authenticate, deletePostController);

postsRouter.post("/:postId/like", authenticate, likePostController);

postsRouter.post("/:postId/comments", authenticate, addCommentController);

postsRouter.delete("/comments/:commentId", authenticate, deleteCommentController);

export default postsRouter;