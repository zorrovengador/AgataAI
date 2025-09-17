
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const router = express.Router();

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

// Webhook handler para eventos de Stripe
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    // Verificar la firma del webhook
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('⚠️  Error de verificación de webhook:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  console.log(`📨 Evento recibido: ${event.type}`);

  // Manejar el evento
  try {
    switch (event.type) {
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      case 'invoice.paid':
        await handleInvoicePaid(event.data.object);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;

      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;

      case 'customer.subscription.trial_will_end':
        await handleTrialWillEnd(event.data.object);
        break;

      default:
        console.log(`🤷‍♂️ Evento no manejado: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('❌ Error procesando webhook:', error);
    res.status(500).json({ error: 'Error procesando webhook' });
  }
});

// Handlers para diferentes eventos

async function handleSubscriptionCreated(subscription) {
  console.log('✅ Nueva suscripción creada:', subscription.id);
  
  // Aquí puedes:
  // - Actualizar la base de datos del usuario
  // - Enviar email de bienvenida
  // - Activar funciones premium
  // - Registrar en analytics
  
  const userId = subscription.metadata.userId;
  const planName = subscription.metadata.planName;
  
  console.log(`👤 Usuario ${userId} suscrito al plan: ${planName}`);
  
  // Ejemplo: Actualizar base de datos (implementar según tu sistema)
  // await updateUserSubscription(userId, {
  //   subscriptionId: subscription.id,
  //   status: 'active',
  //   planName: planName,
  //   currentPeriodEnd: subscription.current_period_end
  // });
}

async function handleSubscriptionUpdated(subscription) {
  console.log('🔄 Suscripción actualizada:', subscription.id);
  
  const userId = subscription.metadata.userId;
  const status = subscription.status;
  
  console.log(`👤 Usuario ${userId} - Estado: ${status}`);
  
  // Manejar diferentes estados
  if (subscription.cancel_at_period_end) {
    console.log('⚠️ Suscripción programada para cancelación');
    // Enviar email de confirmación de cancelación
  }
  
  if (status === 'past_due') {
    console.log('💳 Pago vencido - enviar recordatorio');
    // Enviar recordatorio de pago
  }
}

async function handleSubscriptionDeleted(subscription) {
  console.log('❌ Suscripción cancelada:', subscription.id);
  
  const userId = subscription.metadata.userId;
  
  // Desactivar funciones premium
  // Enviar email de despedida
  // Actualizar base de datos
  
  console.log(`👤 Usuario ${userId} - Acceso premium desactivado`);
}

async function handleInvoicePaid(invoice) {
  console.log('💰 Factura pagada:', invoice.id);
  
  const subscriptionId = invoice.subscription;
  
  if (subscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const userId = subscription.metadata.userId;
    
    console.log(`✅ Renovación exitosa para usuario ${userId}`);
    
    // Extender acceso premium
    // Enviar recibo por email
    // Registrar pago en analytics
  }
}

async function handleInvoicePaymentFailed(invoice) {
  console.log('❌ Pago fallido:', invoice.id);
  
  const subscriptionId = invoice.subscription;
  
  if (subscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const userId = subscription.metadata.userId;
    
    console.log(`⚠️ Pago fallido para usuario ${userId}`);
    
    // Enviar notificación de pago fallido
    // Ofrecer actualizar método de pago
    // Implementar lógica de reintentos
    
    // Stripe automáticamente reintenta los pagos fallidos
    // pero puedes implementar lógica adicional aquí
  }
}

async function handleCheckoutCompleted(session) {
  console.log('🎉 Checkout completado:', session.id);
  
  if (session.mode === 'subscription') {
    const subscriptionId = session.subscription;
    const userId = session.metadata.userId;
    
    console.log(`🎯 Nueva suscripción completada para usuario ${userId}`);
    
    // Activar inmediatamente el acceso premium
    // Enviar email de bienvenida
    // Redirigir a página de éxito
  }
}

async function handleTrialWillEnd(subscription) {
  console.log('⏰ Período de prueba terminará pronto:', subscription.id);
  
  const userId = subscription.metadata.userId;
  
  // Enviar recordatorio de que el trial termina
  // Ofrecer descuentos o incentivos
  
  console.log(`📧 Enviando recordatorio de fin de trial a usuario ${userId}`);
}

// Función auxiliar para logging de eventos importantes
function logWebhookEvent(eventType, data) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] 📊 Webhook: ${eventType}`, {
    id: data.id,
    status: data.status,
    metadata: data.metadata
  });
}

module.exports = router;
