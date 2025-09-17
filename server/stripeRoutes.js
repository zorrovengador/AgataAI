
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const router = express.Router();

// Crear sesión de checkout para suscripción
router.post('/create-checkout-session', async (req, res) => {
  try {
    const { priceId, userId, userEmail, planName } = req.body;

    if (!priceId || !userId || !userEmail) {
      return res.status(400).json({ 
        error: 'Faltan parámetros requeridos: priceId, userId, userEmail' 
      });
    }

    // Buscar o crear cliente en Stripe
    let customer;
    const existingCustomers = await stripe.customers.list({
      email: userEmail,
      limit: 1
    });

    if (existingCustomers.data.length > 0) {
      customer = existingCustomers.data[0];
    } else {
      customer = await stripe.customers.create({
        email: userEmail,
        metadata: {
          userId: userId
        }
      });
    }

    // Crear sesión de checkout
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}?canceled=true`,
      metadata: {
        userId: userId,
        planName: planName
      },
      subscription_data: {
        metadata: {
          userId: userId,
          planName: planName
        }
      },
      allow_promotion_codes: true,
      billing_address_collection: 'required',
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Error creando sesión de checkout:', error);
    res.status(500).json({ 
      error: 'Error creando sesión de pago',
      details: error.message 
    });
  }
});

// Crear sesión del portal de cliente
router.post('/create-portal-session', async (req, res) => {
  try {
    const { customerId, returnUrl } = req.body;

    if (!customerId) {
      return res.status(400).json({ 
        error: 'customerId es requerido' 
      });
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl || process.env.FRONTEND_URL || 'http://localhost:3000',
    });

    res.json({ url: portalSession.url });
  } catch (error) {
    console.error('Error creando sesión del portal:', error);
    res.status(500).json({ 
      error: 'Error creando sesión del portal',
      details: error.message 
    });
  }
});

// Cancelar suscripción
router.post('/cancel-subscription', async (req, res) => {
  try {
    const { subscriptionId, userId } = req.body;

    if (!subscriptionId || !userId) {
      return res.status(400).json({ 
        error: 'subscriptionId y userId son requeridos' 
      });
    }

    // Cancelar al final del período actual
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
      metadata: {
        canceledBy: userId,
        canceledAt: new Date().toISOString()
      }
    });

    res.json({ 
      success: true, 
      subscription: {
        id: subscription.id,
        status: subscription.status,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        currentPeriodEnd: subscription.current_period_end
      }
    });
  } catch (error) {
    console.error('Error cancelando suscripción:', error);
    res.status(500).json({ 
      error: 'Error cancelando suscripción',
      details: error.message 
    });
  }
});

// Obtener información de suscripción
router.get('/subscription/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Buscar cliente por userId en metadata
    const customers = await stripe.customers.list({
      limit: 100
    });

    const customer = customers.data.find(c => c.metadata.userId === userId);
    
    if (!customer) {
      return res.json({ subscription: null });
    }

    // Obtener suscripciones activas del cliente
    const subscriptions = await stripe.subscriptions.list({
      customer: customer.id,
      status: 'all',
      limit: 1
    });

    if (subscriptions.data.length === 0) {
      return res.json({ subscription: null });
    }

    const subscription = subscriptions.data[0];
    const price = await stripe.prices.retrieve(subscription.items.data[0].price.id);
    const product = await stripe.products.retrieve(price.product);

    res.json({
      subscription: {
        id: subscription.id,
        customerId: customer.id,
        status: subscription.status,
        planName: subscription.metadata.planName || product.name,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        paymentMethod: 'Tarjeta terminada en ****', // Simplificado
        amount: price.unit_amount / 100,
        currency: price.currency,
        interval: price.recurring.interval
      }
    });
  } catch (error) {
    console.error('Error obteniendo suscripción:', error);
    res.status(500).json({ 
      error: 'Error obteniendo información de suscripción',
      details: error.message 
    });
  }
});

// Obtener productos y precios disponibles
router.get('/products', async (req, res) => {
  try {
    const products = await stripe.products.list({
      active: true,
      expand: ['data.default_price']
    });

    const prices = await stripe.prices.list({
      active: true,
      type: 'recurring'
    });

    const productsWithPrices = products.data.map(product => {
      const productPrices = prices.data.filter(price => price.product === product.id);
      return {
        id: product.id,
        name: product.name,
        description: product.description,
        prices: productPrices.map(price => ({
          id: price.id,
          amount: price.unit_amount / 100,
          currency: price.currency,
          interval: price.recurring.interval,
          intervalCount: price.recurring.interval_count
        }))
      };
    });

    res.json({ products: productsWithPrices });
  } catch (error) {
    console.error('Error obteniendo productos:', error);
    res.status(500).json({ 
      error: 'Error obteniendo productos',
      details: error.message 
    });
  }
});

module.exports = router;
