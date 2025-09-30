import { Request, Response } from 'express';

import * as usersService from "../services/users.service";

import validateBody from "../utils/validateBody";

import { adminAddSchema, adminChangePasswordSchema } from "../validation/users.schema";

import HttpExeption from "../utils/HttpExeption";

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

export const getProfileController = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).user?._id;
  if (!userId) throw HttpExeption(401, "Unauthorized");

  const user: UserDocument | null = await usersService.getUserProfile(userId.toString());
  if (!user) throw HttpExeption(404, "User not found");

  res.json({
    username: user.username,
    profile: user.profile || { website: "", about: "" },
  });
};

export const updateProfileController = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).user?._id;
  if (!userId) throw HttpExeption(401, "Unauthorized");

  const { username, website, about } = req.body;

  const updatedUser: UserDocument | null = await usersService.updateUserProfile(userId.toString(), {
    username,
    profile: { website, about },
  });

  if (!updatedUser) throw HttpExeption(404, "User not found");

  res.json({
    message: "Profile updated successfully",
    profile: {
      username: updatedUser.username,
      website: updatedUser.profile?.website || "",
      about: updatedUser.profile?.about || "",
    },
  });
};
