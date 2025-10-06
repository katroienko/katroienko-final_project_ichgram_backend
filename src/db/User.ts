import {Schema, model, Document, Types} from "mongoose";

import { handleSaveError, setUpdateSettings } from "./hooks";

import { emailValidation } from "../constants/users.constants";

import { Role } from "../typescript/types";

interface User {
  fullName: string;
  username: string;
  email: string;
  password: string;
  role: Role,
  token?: string;
  verificationCode?: string;
  verify: boolean;
  profile?: {
    website?: string;
    about?: string;
    photo?: string;
  };
  following?: Types.ObjectId[];
  followers?: Types.ObjectId[];
}

export type UserDocument = User & Document;

const userSchema = new Schema<UserDocument>({
  fullName: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    unique: true,
    required: true,
  },
  email: {
    type: String,
    unique: true,
    match: emailValidation.value,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: {
      values: ["superadmin", "admin", "manager", "user"],
      message: "user/manager/admin with with email already exist",
    },
    default: "user",
    required: true,
  },
  token: {
    type: String,
  },
  verificationCode: {
    type: String,
  },
  verify: {
    type: Boolean,
    default: false,
    required: true,
  },
  profile: {
    website: {
      type: String,
      default: "",
    },
    about: {
      type: String,
      default: "",
    },
    photo: {
      type: String,
      default: "",
    },
  },
  following: [{
    type: Schema.Types.ObjectId,
    ref: "user",
    default: [],
  }],
  followers: [{
    type: Schema.Types.ObjectId,
    ref: "user",
    default: [],
  }]
}, {versionKey: false, timestamps: true});

userSchema.post("save", handleSaveError);

userSchema.pre("findOneAndUpdate", setUpdateSettings);

userSchema.post("findOneAndUpdate", handleSaveError);

const User = model<UserDocument>("user", userSchema);

export default User;

