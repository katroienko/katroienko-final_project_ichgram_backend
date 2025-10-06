import bcrypt from "bcrypt";

import User from "../db/User";

import HttpExeption from "../utils/HttpExeption";

import { UserDocument } from "../db/User";
import {
  AdminAddSchema,
  AdminChangePasswordSchema,
} from "./../validation/users.schema";
import { createNotification } from "./notifications.service";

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

export const getAllUsers = async (): Promise<UserDocument[]> => {
  return User.find()
    .select("username fullName profile _id")
    .limit(50);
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

export const followUser = async (
  currentUserId: string,
  targetUserId: string
): Promise<{ currentUser: UserDocument | null; targetUser: UserDocument | null }> => {
  if (currentUserId === targetUserId) {
    throw HttpExeption(400, "You cannot follow yourself");
  }

  const currentUser = await User.findById(currentUserId);
  const targetUser = await User.findById(targetUserId);

  if (!currentUser || !targetUser) {
    throw HttpExeption(404, "User not found");
  }

  // Check if already following
  const isFollowing = currentUser.following?.some(
    (id) => id.toString() === targetUserId
  );

  if (isFollowing) {
    throw HttpExeption(400, "Already following this user");
  }

  // Add to following/followers
  await User.findByIdAndUpdate(currentUserId, {
    $addToSet: { following: targetUserId },
  });

  await User.findByIdAndUpdate(targetUserId, {
    $addToSet: { followers: currentUserId },
  });

  // Create notification when user follows someone
  try {
    await createNotification({
      type: 'follow',
      sender: currentUserId,
      recipient: targetUserId
    });
  } catch (error) {
    // Don't fail the follow if notification creation fails
    console.error('Failed to create follow notification:', error);
  }

  return {
    currentUser: await User.findById(currentUserId).select("username following followers"),
    targetUser: await User.findById(targetUserId).select("username following followers"),
  };
};

export const unfollowUser = async (
  currentUserId: string,
  targetUserId: string
): Promise<{ currentUser: UserDocument | null; targetUser: UserDocument | null }> => {
  if (currentUserId === targetUserId) {
    throw HttpExeption(400, "You cannot unfollow yourself");
  }

  const currentUser = await User.findById(currentUserId);
  const targetUser = await User.findById(targetUserId);

  if (!currentUser || !targetUser) {
    throw HttpExeption(404, "User not found");
  }

  // Check if not following
  const isFollowing = currentUser.following?.some(
    (id) => id.toString() === targetUserId
  );

  if (!isFollowing) {
    throw HttpExeption(400, "Not following this user");
  }

  // Remove from following/followers
  await User.findByIdAndUpdate(currentUserId, {
    $pull: { following: targetUserId },
  });

  await User.findByIdAndUpdate(targetUserId, {
    $pull: { followers: currentUserId },
  });

  return {
    currentUser: await User.findById(currentUserId).select("username following followers"),
    targetUser: await User.findById(targetUserId).select("username following followers"),
  };
};
