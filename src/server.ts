import express, {Express} from "express";
import cors from "cors";
import Stripe from "stripe";
import "dotenv/config";

import notFoundHandler from "./middlewares/notFoundHandler";
import errorHandler from "./middlewares/errorHandler";

import authRouter from "./routers/auth.router";
import usersRouter from "./routers/users.router";
import categoriesRouter from "./routers/categories.router";
import productsRouter from "./routers/products.router";
import orderRouter from "./routers/orders.router";
import postsRouter from "./routers/posts.router";
import stripeRouter from "./routers/stripe.router";
import notificationsRouter from "./routers/notifications.router";
import messagesRouter from "./routers/messages.router";

const { STRIPE_SECRET_KEY, STRIPE_FRONTEND_URL, STRIPE_WEBHOOK_SECRET } = process.env;
// @ts-ignore
const stripe = new Stripe(STRIPE_SECRET_KEY);


const startServer = (): void => {
    const app: Express = express();

    app.use(cors());
    app.use(express.json());
    app.use(express.static("public"));

    app.use("/api/auth", authRouter);
    app.use("/api/users", usersRouter);
    app.use("/api/categories", categoriesRouter);
    app.use("/api/products", productsRouter);
    app.use("/api/orders", orderRouter);
    app.use("/api/posts", postsRouter);
    app.use("/api/payment", stripeRouter);
    app.use("/api/notifications", notificationsRouter);
    app.use("/api/messages", messagesRouter);


    // для підключення оплати страп
  //   app.post("/api/payment/payment-session", async (req, res) => {
  // const { name, price } = req.body;

  // const session = await stripe.checkout.sessions.create({
    // адреса фронтенда
//     success_url: `${STRIPE_FRONTEND_URL}/success-payment`,
//     cancel_url: `${STRIPE_FRONTEND_URL}/cancel-payment`,
//     line_items: [
//       {
//         price_data: {
//           currency: "eur",
//           product_data: {
//             name,
//           },
//           unit_amount: price * 100
//         },
//         quantity: 1,
//       },
//     ],
//     mode: "payment",
//   });

//   res.json(session);
// });
// страйп когда оплата пришла успешна на етот адрес пришлите мне информацыю что оплата прошла успешно. ето чтоби бек енд знал что оплата прошла
// будет приходить ответ от страйпа. из запроса который пришол берете подпись и проверить валидно ли 
    app.post("/api/payment/payment-webhook", async(req, res)=> {
        const sig = req.headers["stripe-signature"];
        let event;
        try {
            // @ts-ignore
            event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
        }
        catch(error) {
            console.log(error);
            return res.status(400).json({
                message: "Webhook error"
            });
        }
        if(event.type === "payment_intent.succeeded") {
            const payment_intent = event.data.object;
        }
    })




    app.use(notFoundHandler);
    app.use(errorHandler);

    const port: number = Number(process.env.PORT) || 3000;

    app.listen(port, () => console.log(`Server running on ${port} port`));
}

export default startServer;