
import React, { useState } from 'react';

const SubscriptionStatus = ({ subscription, user }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleCancelSubscription = async () => {
    if (!window.confirm('¿Estás seguro de que quieres cancelar tu suscripción?')) {
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('http://localhost:3001/api/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId: subscription.id,
          userId: user.id
        }),
      });

      if (!response.ok) {
        throw new Error('Error al cancelar la suscripción');
      }

      const result = await response.json();
      setMessage({
        type: 'success',
        text: 'Suscripción cancelada exitosamente. Tendrás acceso hasta el final del período actual.'
      });

      // Actualizar el estado de la suscripción
      // En una aplicación real, recargarías los datos del usuario
      
    } catch (error) {
      console.error('Error cancelando suscripción:', error);
      setMessage({
        type: 'error',
        text: error.message || 'Error al cancelar la suscripción'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePaymentMethod = async () => {
    setLoading(true);
    
    try {
      const response = await fetch('http://localhost:3001/api/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId: subscription.customerId,
          returnUrl: window.location.href
        }),
      });

      if (!response.ok) {
        throw new Error('Error al crear sesión del portal');
      }

      const { url } = await response.json();
      window.location.href = url;
      
    } catch (error) {
      console.error('Error abriendo portal:', error);
      setMessage({
        type: 'error',
        text: 'Error al abrir el portal de gestión'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isActive = subscription.status === 'active';

  return (
    <div className={`subscription-status ${isActive ? 'status-active' : 'status-inactive'}`}>
      <h2 className="status-title">
        {isActive ? '✓ Suscripción Activa' : '⚠️ Suscripción Inactiva'}
      </h2>

      {message && (
        <div className={message.type === 'success' ? 'success-message' : 'error-message'}>
          {message.text}
        </div>
      )}

      <div className="status-details">
        <p><strong>Plan:</strong> {subscription.planName}</p>
        <p><strong>Estado:</strong> {subscription.status}</p>
        <p><strong>Próxima facturación:</strong> {formatDate(subscription.currentPeriodEnd)}</p>
        <p><strong>Método de pago:</strong> {subscription.paymentMethod}</p>
        
        {subscription.cancelAtPeriodEnd && (
          <p style={{ color: '#dc3545', fontWeight: 'bold' }}>
            ⚠️ Tu suscripción se cancelará el {formatDate(subscription.currentPeriodEnd)}
          </p>
        )}
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <button
          onClick={handleUpdatePaymentMethod}
          disabled={loading}
          style={{
            padding: '0.75rem 1.5rem',
            background: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          {loading ? 'Cargando...' : 'Gestionar Suscripción'}
        </button>

        {isActive && !subscription.cancelAtPeriodEnd && (
          <button
            onClick={handleCancelSubscription}
            disabled={loading}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            {loading ? 'Procesando...' : 'Cancelar Suscripción'}
          </button>
        )}
      </div>

      <div style={{ marginTop: '3rem', padding: '2rem', background: '#f8f9fa', borderRadius: '8px' }}>
        <h3>Funciones Premium Activas</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div>✓ Análisis de estilo ilimitado</div>
          <div>✓ Recomendaciones personalizadas</div>
          <div>✓ Soporte prioritario</div>
          <div>✓ Acceso a nuevas funciones</div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionStatus;
