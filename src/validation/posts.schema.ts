import * as yup from "yup";

export const createPostSchema = yup.object({
  caption: yup.string().required("Caption is required").min(1, "Caption cannot be empty"),
});

export const updatePostSchema = yup.object({
  caption: yup.string().required("Caption is required").min(1, "Caption cannot be empty"),
});

export const addCommentSchema = yup.object({
  text: yup.string().required("Comment text is required").min(1, "Comment cannot be empty"),
});