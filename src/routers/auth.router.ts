import { Router } from "express";

import {
  getGoogleLoginLinkController,
  confirmGoogleOauthController,
  registerController,
  verifyController,
  loginController,
  getCurrentController,
  logoutController,
} from "../controllers/auth.controller";
import { authenticate } from "../middlewares/authorization";

const authRouter: Router = Router();
// регистрацыя авторизац с помощью гугл.
authRouter.get("/google-login-link", getGoogleLoginLinkController);

// вторая часть регист автор с гугл. код присланний от гугл.
authRouter.post("/confirm-google-oauth", confirmGoogleOauthController);

// реєстрація з пересиланням лінку на підтвердження емайл
authRouter.post("/register", registerController);

// authRouter.post("/resend-verify-email", )

authRouter.post("/verify", verifyController);

authRouter.post("/login", loginController);

authRouter.get("/current", authenticate, getCurrentController);

authRouter.post("/logout", authenticate, logoutController);

export default authRouter;
