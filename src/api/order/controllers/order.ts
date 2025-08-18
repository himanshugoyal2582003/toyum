/**
 * Order Controller
 */
import { factories } from '@strapi/strapi';
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET);

export default factories.createCoreController('api::order.order', ({ strapi }) => ({
  async create(ctx) {
    const {
      amount,
      shippingAddress,
      city,
      state,
      pincode,
      token,
      items,
    } = ctx.request.body;

    const user = ctx.state.user;

    // Validate required fields
    if (!amount || !token || !user?.id) {
      return ctx.badRequest('Missing required fields or unauthenticated user.');
    }

    try {
      // Create Stripe charge
      const charge = await stripe.charges.create({
        amount: amount * 100, // Stripe expects amount in smallest currency unit
        currency: 'INR',
        source: token,
        description: `Order by user ${user.email}`,
      });

      // Save order in Strapi
      const order = await strapi.entityService.create('api::order.order', {
        data: {
          shippingAddress,
          city,
          state,
          pincode,
          amount,
          items,
          User: String(user.id), // Ensure string type for schema compatibility
          stripeChargeId: charge.id,
          publishedAt: new Date().toISOString(), // Optional: auto-publish
        },
      });

      // Respond with success
      return ctx.send({
        success: true,
        message: 'Order created successfully.',
        order,
        charge,
      });
    } catch (error) {
      console.error('Order creation failed:', error.message);
      return ctx.internalServerError('Payment or order creation failed.');
    }
  },
}));