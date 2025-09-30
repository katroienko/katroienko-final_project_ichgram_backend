import { Router } from "express";
import { stripeController } from "../controllers/sripe.controller";


const stripeRouter: Router = Router();

stripeRouter.post("/payment-session", stripeController);

export default stripeRouter;