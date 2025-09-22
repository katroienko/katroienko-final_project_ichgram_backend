import { Request, Response } from "express";

import * as postsService from "../services/posts.service";

import validateBody from "../utils/validateBody";

import { createPostSchema, updatePostSchema, addCommentSchema } from "../validation/posts.schema";

import { PostDocument } from "../db/Post";
import { CommentDocument } from "../db/Comment";
import { AuthenticatedRequest } from "../typescript/interfaces";

export const createPostController = async (
  req: Request,
  res: Response
): Promise<void> => {
  await validateBody(createPostSchema, req.body);
  const result: PostDocument = await postsService.createPost({
    payload: req.body,
    file: req.file as Express.Multer.File,
    user: (req as AuthenticatedRequest).user,
  });

  res.status(201).json(result);
};

export const getAllPostsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const result: PostDocument[] = await postsService.getAllPosts();

  res.json(result);
};

export const getUserPostsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { userId } = req.params;
  const result: PostDocument[] = await postsService.getUserPosts(userId as string);

  res.json(result);
};

export const getCurrentUserPostsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = (req as AuthenticatedRequest).user;
  const result: PostDocument[] = await postsService.getUserPosts(String(user._id));

  res.json(result);
};

export const getPostByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { postId } = req.params;
  const result: PostDocument = await postsService.getPostById(postId);

  res.json(result);
};

export const updatePostController = async (
  req: Request,
  res: Response
): Promise<void> => {
  await validateBody(updatePostSchema, req.body);
  const { postId } = req.params;
  const result: PostDocument = await postsService.updatePost({
    postId,
    payload: req.body,
    user: (req as AuthenticatedRequest).user,
  });

  res.json(result);
};

export const deletePostController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { postId } = req.params;
  await postsService.deletePost({
    postId,
    user: (req as AuthenticatedRequest).user,
  });

  res.status(204).json({
    message: "Post deleted successfully"
  });
};

export const likePostController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { postId } = req.params;
  const result: PostDocument = await postsService.likePost({
    postId,
    user: (req as AuthenticatedRequest).user,
  });

  res.json(result);
};

export const addCommentController = async (
  req: Request,
  res: Response
): Promise<void> => {
  await validateBody(addCommentSchema, req.body);
  const { postId } = req.params;
  const result: CommentDocument = await postsService.addComment({
    postId,
    payload: req.body,
    user: (req as AuthenticatedRequest).user,
  });

  res.status(201).json(result);
};

export const deleteCommentController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { commentId } = req.params;
  await postsService.deleteComment({
    commentId,
    user: (req as AuthenticatedRequest).user,
  });

  res.status(204).json({
    message: "Comment deleted successfully"
  });
};