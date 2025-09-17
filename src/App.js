
import React, { useState, useEffect } from 'react';
import StripeCheckout from './components/StripeCheckout';
import SubscriptionStatus from './components/SubscriptionStatus';

function App() {
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carga de datos del usuario y suscripción
    // En una aplicación real, esto vendría de tu API
    const loadUserData = async () => {
      try {
        // Aquí harías una llamada a tu API para obtener los datos del usuario
        // const response = await fetch('/api/user');
        // const userData = await response.json();
        
        // Por ahora, simulamos datos
        setUser({
          id: 'user_123',
          email: 'usuario@ejemplo.com',
          name: 'Usuario Demo'
        });
        
        // Simular estado de suscripción
        setSubscription(null); // Sin suscripción activa
        
      } catch (error) {
        console.error('Error cargando datos del usuario:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, []);

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="loading"></div>
          <p>Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header style={{ background: '#007bff', color: 'white', padding: '1rem 0' }}>
        <div className="container">
          <h1>AgataAI - Asistente de Moda</h1>
          <p>Tu asistente personal de moda y estilo con IA</p>
        </div>
      </header>

      <main className="container">
        {subscription ? (
          <SubscriptionStatus subscription={subscription} user={user} />
        ) : (
          <>
            <section className="pricing-section">
              <h2 className="pricing-title">Elige tu Plan</h2>
              <p className="pricing-subtitle">
                Accede a todas las funciones premium de AgataAI
              </p>
              <StripeCheckout user={user} onSubscriptionUpdate={setSubscription} />
            </section>
            
            <section style={{ textAlign: 'center', padding: '2rem 0' }}>
              <h3>¿Por qué elegir AgataAI Premium?</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
                <div>
                  <h4>🎨 Análisis de Estilo Personalizado</h4>
                  <p>IA avanzada que analiza tu estilo personal y te recomienda looks únicos</p>
                </div>
                <div>
                  <h4>👗 Recomendaciones Inteligentes</h4>
                  <p>Sugerencias de outfits basadas en el clima, ocasión y tus preferencias</p>
                </div>
                <div>
                  <h4>🛍️ Shopping Asistido</h4>
                  <p>Encuentra las mejores ofertas y productos que se adapten a tu estilo</p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer style={{ background: '#f8f9fa', padding: '2rem 0', marginTop: '4rem', textAlign: 'center' }}>
        <div className="container">
          <p>&copy; 2024 AgataAI. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
