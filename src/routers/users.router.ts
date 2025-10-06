import { Router } from "express";

import { addAdminController, changeAdminPasswordController, searchUsersController, getAllUsersController, getProfileController, updateProfileController, uploadProfilePhotoController, followUserController, unfollowUserController } from "../controllers/users.controller";

import { authenticate, isSuperadmin } from "../middlewares/authorization";
import upload from "../middlewares/upload";

const usersRouter: Router = Router();

usersRouter.get("/", authenticate, getAllUsersController);

// usersRouter.get("/search", authenticate, searchUsersController);
usersRouter.get("/search",  searchUsersController);

usersRouter.post("/admins", authenticate, isSuperadmin, addAdminController);

usersRouter.put("/admins/:id/password", authenticate, isSuperadmin, changeAdminPasswordController);

// Profile routes
usersRouter.get("/profile", authenticate, getProfileController);
usersRouter.put("/profile", authenticate, updateProfileController);
usersRouter.post("/profile/photo", authenticate, upload.single("photo"), uploadProfilePhotoController);

// Follow/Unfollow routes
usersRouter.post("/:userId/follow", authenticate, followUserController);
usersRouter.delete("/:userId/follow", authenticate, unfollowUserController);

export default usersRouter;