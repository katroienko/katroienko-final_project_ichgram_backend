import { Request, Response } from 'express';
import Stripe from 'stripe';

const { STRIPE_SECRET_KEY, STRIPE_FRONTEND_URL, STRIPE_WEBHOOK_SECRET } = process.env;
// @ts-ignore
const stripe = new Stripe(STRIPE_SECRET_KEY);


export const stripeController = async (req: Request, res: Response): Promise<void> =>{
   
  const { name, price } = req.body;

  const session = await stripe.checkout.sessions.create({
    // адреса фронтенда
    success_url: `${STRIPE_FRONTEND_URL}/success-payment`,
    cancel_url: `${STRIPE_FRONTEND_URL}/cancel-payment`,
    line_items: [
      {
        price_data: {
          currency: "eur",
          product_data: {
            name,
          },
          unit_amount: price * 100
        },
        quantity: 1,
      },
    ],
    mode: "payment",
  });

  res.json(session);
}




// export const addAdminController = async (req: Request, res: Response): Promise<void> => {
//   await validateBody(adminAddSchema, req.body);
//   const result: UserDocument = await usersService.addAdmin(req.body);

//   res.status(201).json({
//     message: `user with email ${result.email}`,
//   });
// };
