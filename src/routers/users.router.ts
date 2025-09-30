import { Router } from "express";

import { addAdminController, changeAdminPasswordController, searchUsersController, getProfileController, updateProfileController } from "../controllers/users.controller";

import { authenticate, isSuperadmin } from "../middlewares/authorization";

const usersRouter: Router = Router();

// usersRouter.get("/search", authenticate, searchUsersController);
usersRouter.get("/search",  searchUsersController);

usersRouter.post("/admins", authenticate, isSuperadmin, addAdminController);

usersRouter.put("/admins/:id/password", authenticate, isSuperadmin, changeAdminPasswordController);

// Profile routes
usersRouter.get("/profile", authenticate, getProfileController);
usersRouter.put("/profile", authenticate, updateProfileController);

export default usersRouter;