import Post, { PostDocument } from "../db/Post";
import Comment, { CommentDocument } from "../db/Comment";
import User, { UserDocument } from "../db/User";
import HttpException from "../utils/HttpExeption";
import cloudinary from "../utils/cloudinary";
import { AuthenticatedRequest } from "../typescript/interfaces";
import { createNotification } from "./notifications.service";

export interface ICreatePostPayload {
  caption: string;
}

export interface ICreateCommentPayload {
  text: string;
}

export const createPost = async (data: { payload: ICreatePostPayload, file: Express.Multer.File, user: UserDocument }): Promise<PostDocument> => {
  const { payload, file, user } = data;

  if (!file) {
    throw HttpException(400, "Image is required");
  }

  const uploadResult = await cloudinary.uploader.upload(file.path, {
    folder: "posts",
    resource_type: "image",
  });

  const newPost = await Post.create({
    author: String(user._id),
    image: uploadResult.secure_url,
    caption: payload.caption,
    likes: [],
    comments: []
  });

  const populatedPost = await Post.findById(newPost._id).populate("author", "fullName username profile");
  return populatedPost as PostDocument;
};

export const getAllPosts = async (): Promise<PostDocument[]> => {
  const posts = await Post.find()
    .populate("author", "fullName username profile")
    .populate({
      path: "comments",
      populate: {
        path: "author",
        select: "fullName username profile"
      }
    })
    .sort({ createdAt: -1 });

  return posts;
};

export const getUserPosts = async (userId: string): Promise<PostDocument[]> => {
  const posts = await Post.find({ author: userId })
    .populate("author", "fullName username profile")
    .populate({
      path: "comments",
      populate: {
        path: "author",
        select: "fullName username profile"
      }
    })
    .sort({ createdAt: -1 });

  return posts;
};

export const getPostById = async (postId: string): Promise<PostDocument> => {
  const post = await Post.findById(postId)
    .populate("author", "fullName username profile")
    .populate({
      path: "comments",
      populate: {
        path: "author",
        select: "fullName username profile"
      }
    });

  if (!post) {
    throw HttpException(404, "Post not found");
  }

  return post;
};

export const updatePost = async (data: { postId: string, payload: ICreatePostPayload, user: UserDocument }): Promise<PostDocument> => {
  const { postId, payload, user } = data;

  const post = await Post.findById(postId);

  if (!post) {
    throw HttpException(404, "Post not found");
  }

  if (post.author.toString() !== String(user._id)) {
    throw HttpException(403, "You can only update your own posts");
  }

  const updatedPost = await Post.findByIdAndUpdate(
    postId,
    { caption: payload.caption },
    { new: true }
  ).populate("author", "fullName username profile")
   .populate({
     path: "comments",
     populate: {
       path: "author",
       select: "fullName username profile"
     }
   });

  return updatedPost as PostDocument;
};

export const deletePost = async (data: { postId: string, user: UserDocument }): Promise<void> => {
  const { postId, user } = data;

  const post = await Post.findById(postId);

  if (!post) {
    throw HttpException(404, "Post not found");
  }

  if (post.author.toString() !== String(user._id)) {
    throw HttpException(403, "You can only delete your own posts");
  }

  await Comment.deleteMany({ post: postId });
  await Post.findByIdAndDelete(postId);
};

export const likePost = async (data: { postId: string, user: UserDocument }): Promise<PostDocument> => {
  const { postId, user } = data;

  const post = await Post.findById(postId);

  if (!post) {
    throw HttpException(404, "Post not found");
  }

  const userIdString = String(user._id);
  const isLiked = post.likes.some(like => like.toString() === userIdString);

  let updatedPost;
  if (isLiked) {
    updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $pull: { likes: String(user._id) } },
      { new: true }
    );
  } else {
    updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $addToSet: { likes: String(user._id) } },
      { new: true }
    );

    // Create notification when user likes a post (only if not own post)
    if (post.author.toString() !== userIdString) {
      try {
        await createNotification({
          type: 'like',
          sender: String(user._id),
          recipient: String(post.author),
          post: postId
        });
      } catch (error) {
        // Don't fail the like if notification creation fails
        console.error('Failed to create like notification:', error);
      }
    }
  }

  const populatedPost = await Post.findById(postId)
    .populate("author", "fullName username profile")
    .populate({
      path: "comments",
      populate: {
        path: "author",
        select: "fullName username profile"
      }
    });

  return populatedPost as PostDocument;
};

export const addComment = async (data: { postId: string, payload: ICreateCommentPayload, user: UserDocument }): Promise<CommentDocument> => {
  const { postId, payload, user } = data;

  const post = await Post.findById(postId);

  if (!post) {
    throw HttpException(404, "Post not found");
  }

  const newComment = await Comment.create({
    author: String(user._id),
    post: postId,
    text: payload.text
  });

  await Post.findByIdAndUpdate(
    postId,
    { $push: { comments: newComment._id } }
  );

  // Create notification when user comments on a post (only if not own post)
  const userIdString = String(user._id);
  if (post.author.toString() !== userIdString) {
    try {
      await createNotification({
        type: 'comment',
        sender: String(user._id),
        recipient: String(post.author),
        post: postId,
        comment: String(newComment._id)
      });
    } catch (error) {
      // Don't fail the comment if notification creation fails
      console.error('Failed to create comment notification:', error);
    }
  }

  const populatedComment = await Comment.findById(newComment._id).populate("author", "fullName username profile");
  return populatedComment as CommentDocument;
};

export const deleteComment = async (data: { commentId: string, user: UserDocument }): Promise<void> => {
  const { commentId, user } = data;

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw HttpException(404, "Comment not found");
  }

  if (comment.author.toString() !== String(user._id)) {
    throw HttpException(403, "You can only delete your own comments");
  }

  await Post.findByIdAndUpdate(
    comment.post,
    { $pull: { comments: commentId } }
  );

  await Comment.findByIdAndDelete(commentId);
};