import { Request, Response } from 'express';

import * as usersService from "../services/users.service";

import validateBody from "../utils/validateBody";

import { adminAddSchema, adminChangePasswordSchema } from "../validation/users.schema";

import HttpExeption from "../utils/HttpExeption";
import cloudinary from "../utils/cloudinary";
import * as fs from "fs";

import { UserDocument } from '../db/User';

interface AuthenticatedRequest extends Request {
  user?: UserDocument;
}

export const addAdminController = async (req: Request, res: Response): Promise<void> => {
  await validateBody(adminAddSchema, req.body);
  const result: UserDocument = await usersService.addAdmin(req.body);

  res.status(201).json({
    message: `user with email ${result.email}`,
  });
};

export const changeAdminPasswordController = async(req: Request, res: Response): Promise<void> => {
  await validateBody(adminChangePasswordSchema, req.body);
  const id = req.params.id as string;
  const result: UserDocument | null = await usersService.changeAdminPassword(id, req.body);
  if(!result) throw HttpExeption(404, `Admin with id=${id} not found`);

  res.json({
    message: "Password change successfully"
  });
}

export const searchUsersController = async (req: Request, res: Response): Promise<void> => {
  const { query } = req.query as { query?: string };

  if (!query) {
    res.json([]);
    return;
  }

  const users: UserDocument[] = await usersService.searchUsersByUsername(query);

  res.json(users);
}

export const getAllUsersController = async (req: Request, res: Response): Promise<void> => {
  const users: UserDocument[] = await usersService.getAllUsers();
  res.json(users);
}

export const getProfileController = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).user?._id;
  if (!userId) throw HttpExeption(401, "Unauthorized");

  const user: UserDocument | null = await usersService.getUserProfile(userId.toString());
  if (!user) throw HttpExeption(404, "User not found");

  res.json({
    username: user.username,
    profile: user.profile || { website: "", about: "", photo: "" },
  });
};

export const updateProfileController = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).user?._id;
  if (!userId) throw HttpExeption(401, "Unauthorized");

  const { username, website, about, photo } = req.body;

  const updatedUser: UserDocument | null = await usersService.updateUserProfile(userId.toString(), {
    username,
    profile: { website, about, photo },
  });

  if (!updatedUser) throw HttpExeption(404, "User not found");

  res.json({
    message: "Profile updated successfully",
    profile: {
      username: updatedUser.username,
      website: updatedUser.profile?.website || "",
      about: updatedUser.profile?.about || "",
      photo: updatedUser.profile?.photo || "",
    },
  });
};

export const uploadProfilePhotoController = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).user?._id;
  if (!userId) throw HttpExeption(401, "Unauthorized");

  const file = req.file;
  if (!file) throw HttpExeption(400, "No file uploaded");

  try {
    // Upload to Cloudinary
    const cloudinaryResponse = await cloudinary.uploader.upload(file.path, {
      folder: "profile-photos",
      public_id: `user_${userId}`,
      overwrite: true,
      transformation: [
        { width: 200, height: 200, crop: "fill" }
      ]
    });

    // Delete local file
    fs.unlinkSync(file.path);

    // Update user profile with photo URL
    const updatedUser = await usersService.updateUserProfile(userId.toString(), {
      profile: { photo: cloudinaryResponse.secure_url }
    });

    if (!updatedUser) throw HttpExeption(404, "User not found");

    res.json({
      message: "Photo uploaded successfully",
      photoUrl: cloudinaryResponse.secure_url
    });
  } catch (error) {
    // Clean up local file if upload fails
    if (file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    throw HttpExeption(500, "Failed to upload photo");
  }
};

export const followUserController = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const currentUserId = req.user?._id;
  if (!currentUserId) throw HttpExeption(401, "Unauthorized");

  const { userId } = req.params;
  if (!userId) throw HttpExeption(400, "User ID is required");

  const result = await usersService.followUser(currentUserId.toString(), userId);

  res.json({
    message: "Successfully followed user",
    following: result.currentUser?.following || [],
  });
};

export const unfollowUserController = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const currentUserId = req.user?._id;
  if (!currentUserId) throw HttpExeption(401, "Unauthorized");

  const { userId } = req.params;
  if (!userId) throw HttpExeption(400, "User ID is required");

  const result = await usersService.unfollowUser(currentUserId.toString(), userId);

  res.json({
    message: "Successfully unfollowed user",
    following: result.currentUser?.following || [],
  });
};
