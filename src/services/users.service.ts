import bcrypt from "bcrypt";

import User from "../db/User";

import HttpExeption from "../utils/HttpExeption";

import { UserDocument } from "../db/User";
import {
  AdminAddSchema,
  AdminChangePasswordSchema,
} from "./../validation/users.schema";

export const addAdmin = async (
  payload: AdminAddSchema
): Promise<UserDocument> => {
  const hashPassword: string = await bcrypt.hash(payload.password, 10);
  return User.create({
    ...payload,
    password: hashPassword,
    role: "admin",
  });
};

export const changeAdminPassword = async (
  id: string,
  { oldPassword, newPassword }: AdminChangePasswordSchema
): Promise<UserDocument | null> => {
  const admin: UserDocument | null = await User.findById(id);
  if (!admin) return null;

  const passwordCompare: boolean = await bcrypt.compare(oldPassword, admin.password);
  if (!passwordCompare) throw HttpExeption(400, "Old password invalid");

  const hashPassword: string = await bcrypt.hash(newPassword, 10);
  admin.password = hashPassword;
  await admin.save();

  return admin;
};

export const searchUsersByUsername = async (query: string): Promise<UserDocument[]> => {
  return User.find({
    username: { $regex: query, $options: "i" }
  }).select("username fullName email _id").limit(10);
};

export const getUserProfile = async (userId: string): Promise<UserDocument | null> => {
  return User.findById(userId).select("username profile");
};

export const updateUserProfile = async (
  userId: string,
  updateData: { username?: string; profile?: { website?: string; about?: string; photo?: string } }
): Promise<UserDocument | null> => {
  const update: any = {};

  if (updateData.username !== undefined) {
    update.username = updateData.username;
  }

  if (updateData.profile) {
    if (updateData.profile.website !== undefined) {
      update["profile.website"] = updateData.profile.website;
    }
    if (updateData.profile.about !== undefined) {
      update["profile.about"] = updateData.profile.about;
    }
    if (updateData.profile.photo !== undefined) {
      update["profile.photo"] = updateData.profile.photo;
    }
  }

  return User.findByIdAndUpdate(
    userId,
    { $set: update },
    { new: true, runValidators: true }
  ).select("username profile");
};
