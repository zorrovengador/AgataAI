
import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';

// Inicializar Stripe con la clave pública
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_key_here');

const StripeCheckout = ({ user, onSubscriptionUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const plans = [
    {
      id: 'monthly',
      name: 'Plan Mensual',
      price: '$9.99',
      period: 'por mes',
      priceId: process.env.REACT_APP_STRIPE_MONTHLY_PRICE_ID || 'price_monthly_id',
      features: [
        'Análisis de estilo ilimitado',
        'Recomendaciones personalizadas',
        'Soporte por chat',
        'Actualizaciones mensuales'
      ]
    },
    {
      id: 'annual',
      name: 'Plan Anual',
      price: '$99.99',
      period: 'por año',
      priceId: process.env.REACT_APP_STRIPE_ANNUAL_PRICE_ID || 'price_annual_id',
      popular: true,
      features: [
        'Todo del plan mensual',
        'Ahorra 2 meses gratis',
        'Consultas con estilistas',
        'Acceso prioritario a nuevas funciones',
        'Análisis de tendencias exclusivo'
      ]
    }
  ];

  const handleSubscribe = async (priceId, planName) => {
    if (!user) {
      setError('Debes iniciar sesión para suscribirte');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Crear sesión de checkout en el backend
      const response = await fetch('http://localhost:3001/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          userId: user.id,
          userEmail: user.email,
          planName
        }),
      });

      if (!response.ok) {
        throw new Error('Error al crear la sesión de pago');
      }

      const { sessionId } = await response.json();

      // Redirigir a Stripe Checkout
      const stripe = await stripePromise;
      const { error } = await stripe.redirectToCheckout({
        sessionId,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (err) {
      console.error('Error en el checkout:', err);
      setError(err.message || 'Error al procesar el pago. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="pricing-cards">
        {plans.map((plan) => (
          <div key={plan.id} className={`pricing-card ${plan.popular ? 'popular' : ''}`}>
            {plan.popular && <div className="popular-badge">Más Popular</div>}
            
            <div className="plan-name">{plan.name}</div>
            <div className="plan-price">{plan.price}</div>
            <div className="plan-period">{plan.period}</div>
            
            <ul className="plan-features">
              {plan.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
            
            <button
              className="subscribe-button"
              onClick={() => handleSubscribe(plan.priceId, plan.name)}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading"></span>
                  Procesando...
                </>
              ) : (
                `Suscribirse al ${plan.name}`
              )}
            </button>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem', color: '#666' }}>
        <p>✓ Cancela en cualquier momento</p>
        <p>✓ Renovación automática</p>
        <p>✓ Pago seguro con Stripe</p>
      </div>
    </div>
  );
};

export default StripeCheckout;
