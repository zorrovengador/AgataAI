
# 🎨 AgataAI - Asistente de Moda con Suscripciones Stripe

AgataAI es una aplicación React que ofrece servicios de asesoría de moda y estilo personal con un sistema completo de suscripciones mensuales y anuales implementado con Stripe.

## ✨ Características

- 🎯 **Suscripciones Flexibles**: Planes mensuales y anuales con renovación automática
- 💳 **Pagos Seguros**: Integración completa con Stripe para procesamiento de pagos
- 🔄 **Webhooks**: Manejo automático de eventos de suscripción y pagos
- 👤 **Portal del Cliente**: Los usuarios pueden gestionar sus suscripciones
- 📱 **Responsive**: Diseño adaptable para todos los dispositivos
- 🛡️ **Seguro**: Manejo seguro de datos de pago y información del usuario

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 16+ 
- Cuenta de Stripe (modo test para desarrollo)
- npm o yarn

### Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/zorrovengador/AgataAI.git
   cd AgataAI
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.sample .env
   ```
   
   Edita `.env` con tus credenciales de Stripe (ver [Guía de Configuración](docs/stripe_setup.md))

4. **Ejecutar la aplicación**
   ```bash
   # Ejecutar frontend y backend juntos
   npm run dev
   
   # O ejecutar por separado:
   npm run server  # Backend en puerto 3001
   npm start       # Frontend en puerto 3000
   ```

## 📖 Documentación Completa

Para una guía paso a paso completa de configuración de Stripe, consulta:
**[📋 Guía de Configuración de Stripe](docs/stripe_setup.md)**

Esta guía incluye:
- Creación de cuenta Stripe
- Configuración de productos y precios
- Configuración de webhooks
- Variables de entorno
- Pruebas y despliegue

## 🏗️ Estructura del Proyecto

```
AgataAI/
├── public/                 # Archivos públicos
├── src/                   # Código fuente React
│   ├── components/        # Componentes React
│   │   ├── StripeCheckout.jsx
│   │   └── SubscriptionStatus.jsx
│   ├── App.js            # Componente principal
│   ├── index.js          # Punto de entrada
│   └── index.css         # Estilos globales
├── server/               # Backend Express
│   ├── index.js          # Servidor principal
│   ├── stripeRoutes.js   # Rutas de Stripe
│   ├── webhookRoutes.js  # Manejo de webhooks
│   └── products.json     # Configuración de productos
├── docs/                 # Documentación
│   └── stripe_setup.md   # Guía de configuración
├── .env.sample           # Plantilla de variables de entorno
└── README.md
```

## 🔧 Scripts Disponibles

```bash
npm start          # Ejecutar frontend (React)
npm run server     # Ejecutar backend (Express)
npm run dev        # Ejecutar frontend y backend juntos
npm run build      # Construir para producción
npm test           # Ejecutar tests
```

## 💳 Planes de Suscripción

### Plan Mensual - $9.99/mes
- ✅ Análisis de estilo ilimitado
- ✅ Recomendaciones personalizadas
- ✅ Soporte por chat
- ✅ Actualizaciones mensuales

### Plan Anual - $99.99/año
- ✅ Todo del plan mensual
- ✅ **Ahorra 2 meses gratis**
- ✅ Consultas con estilistas
- ✅ Acceso prioritario a nuevas funciones
- ✅ Análisis de tendencias exclusivo

## 🔄 Funcionalidades de Suscripción

- **Checkout Seguro**: Procesamiento de pagos con Stripe Checkout
- **Renovación Automática**: Los planes se renuevan automáticamente
- **Gestión de Suscripciones**: Portal del cliente para cambios y cancelaciones
- **Webhooks**: Manejo automático de eventos de pago y suscripción
- **Manejo de Errores**: Gestión de pagos fallidos y reintentos

## 🧪 Pruebas

### Tarjetas de Prueba de Stripe

```
✅ Pago exitoso:        4242 4242 4242 4242
❌ Pago rechazado:      4000 0000 0000 0002
⚠️ Requiere 3D Secure:  4000 0025 0000 3155
```

Usa cualquier fecha futura y CVC de 3 dígitos para las pruebas.

## 🌐 Despliegue

### Desarrollo Local
1. Configurar variables de entorno con claves de test
2. Ejecutar `npm run dev`
3. Configurar webhook con ngrok o similar para pruebas

### Producción
1. Obtener claves de producción de Stripe
2. Configurar webhook con URL de producción
3. Desplegar en plataforma de tu elección:
   - Vercel + Railway
   - Netlify + Heroku
   - DigitalOcean App Platform

## 🔐 Seguridad

- ✅ Claves de API nunca expuestas en frontend
- ✅ Verificación de firmas de webhook
- ✅ Validación de datos en backend
- ✅ Manejo seguro de información de clientes
- ✅ HTTPS requerido en producción

## 🐛 Solución de Problemas

### Errores Comunes

1. **"No such price"**: Verifica los Price IDs en `.env`
2. **Webhook no funciona**: Revisa URL y eventos seleccionados
3. **CORS Error**: Verifica `FRONTEND_URL` en configuración
4. **"Invalid API key"**: Asegúrate de usar las claves correctas

Ver [Guía de Configuración](docs/stripe_setup.md#9-solución-de-problemas) para más detalles.

## 📞 Soporte

- 📖 [Documentación de Stripe](https://stripe.com/docs)
- 🔧 [Stripe Testing](https://stripe.com/docs/testing)
- 🪝 [Webhook Testing](https://stripe.com/docs/webhooks/test)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC. Ver `LICENSE` para más detalles.

## 🙏 Agradecimientos

- [Stripe](https://stripe.com) por su excelente API de pagos
- [React](https://reactjs.org) por el framework frontend
- [Express](https://expressjs.com) por el framework backend

---

**¿Necesitas ayuda con la configuración?** 
Consulta la [Guía Completa de Configuración](docs/stripe_setup.md) o revisa los logs del servidor para más información.

¡Disfruta construyendo con AgataAI! 🎨✨
