
# 🚀 Guía Completa de Configuración de Stripe para AgataAI

Esta guía te llevará paso a paso para configurar completamente la integración de Stripe con suscripciones mensuales y anuales con renovación automática.

## 📋 Tabla de Contenidos

1. [Crear Cuenta de Stripe](#1-crear-cuenta-de-stripe)
2. [Configurar Productos y Precios](#2-configurar-productos-y-precios)
3. [Obtener Claves de API](#3-obtener-claves-de-api)
4. [Configurar Variables de Entorno](#4-configurar-variables-de-entorno)
5. [Configurar Webhooks](#5-configurar-webhooks)
6. [Instalar y Ejecutar la Aplicación](#6-instalar-y-ejecutar-la-aplicación)
7. [Probar la Integración](#7-probar-la-integración)
8. [Configuración de Producción](#8-configuración-de-producción)
9. [Solución de Problemas](#9-solución-de-problemas)

---

## 1. Crear Cuenta de Stripe

### Paso 1.1: Registro
1. Ve a [https://stripe.com](https://stripe.com)
2. Haz clic en "Start now" o "Empezar ahora"
3. Completa el formulario de registro con:
   - Email
   - Nombre completo
   - Contraseña
   - País

### Paso 1.2: Verificación
1. Verifica tu email
2. Completa la información de tu negocio
3. Proporciona información fiscal si es necesario

### Paso 1.3: Activar Modo de Prueba
- Por defecto, estarás en modo de prueba (Test mode)
- Esto te permite probar sin procesar pagos reales
- Verás un toggle "Test mode" en la esquina superior derecha

---

## 2. Configurar Productos y Precios

### Paso 2.1: Crear Producto Mensual
1. En el Dashboard de Stripe, ve a **Products** → **Add product**
2. Completa la información:
   ```
   Name: AgataAI Premium Mensual
   Description: Acceso completo a todas las funciones premium de AgataAI
   ```
3. En la sección **Pricing**:
   ```
   Price: $9.99 USD
   Billing period: Monthly
   ```
4. Haz clic en **Save product**
5. **¡IMPORTANTE!** Copia el **Price ID** (empieza con `price_`) - lo necesitarás más tarde

### Paso 2.2: Crear Producto Anual
1. Repite el proceso para el plan anual:
   ```
   Name: AgataAI Premium Anual
   Description: Acceso completo con descuento anual (ahorra 2 meses)
   Price: $99.99 USD
   Billing period: Yearly
   ```
2. **¡IMPORTANTE!** Copia también este **Price ID**

### Ejemplo de Price IDs:
```
Mensual: price_1234567890abcdef
Anual:   price_0987654321fedcba
```

---

## 3. Obtener Claves de API

### Paso 3.1: Claves de Prueba
1. Ve a **Developers** → **API keys**
2. Copia las siguientes claves:
   - **Publishable key** (empieza con `pk_test_`)
   - **Secret key** (empieza con `sk_test_`)

### Ejemplo:
```
Publishable key: pk_test_51234567890abcdef...
Secret key:      sk_test_51234567890abcdef...
```

⚠️ **NUNCA** compartas tu Secret key públicamente

---

## 4. Configurar Variables de Entorno

### Paso 4.1: Crear archivo .env
1. En la raíz del proyecto, copia `.env.sample` a `.env`:
   ```bash
   cp .env.sample .env
   ```

### Paso 4.2: Completar variables
Edita el archivo `.env` con tus datos reales:

```env
# Stripe Configuration
STRIPE_PUBLISHABLE_KEY=pk_test_tu_clave_publica_aqui
STRIPE_SECRET_KEY=sk_test_tu_clave_secreta_aqui
STRIPE_WEBHOOK_SECRET=whsec_tu_webhook_secret_aqui

# Server Configuration
PORT=3001
FRONTEND_URL=http://localhost:3000

# Stripe Product IDs
STRIPE_MONTHLY_PRICE_ID=price_tu_price_id_mensual
STRIPE_ANNUAL_PRICE_ID=price_tu_price_id_anual
```

### Paso 4.3: Variables para React
Crea también un archivo `.env` en la carpeta raíz para React:

```env
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_tu_clave_publica_aqui
REACT_APP_STRIPE_MONTHLY_PRICE_ID=price_tu_price_id_mensual
REACT_APP_STRIPE_ANNUAL_PRICE_ID=price_tu_price_id_anual
```

---

## 5. Configurar Webhooks

Los webhooks son esenciales para manejar eventos como renovaciones automáticas, pagos fallidos, etc.

### Paso 5.1: Crear Webhook Endpoint
1. En Stripe Dashboard, ve a **Developers** → **Webhooks**
2. Haz clic en **Add endpoint**
3. Configura:
   ```
   Endpoint URL: http://localhost:3001/api/webhook
   Description: AgataAI Webhook Handler
   ```

### Paso 5.2: Seleccionar Eventos
Selecciona los siguientes eventos importantes:
- ✅ `checkout.session.completed`
- ✅ `customer.subscription.created`
- ✅ `customer.subscription.updated`
- ✅ `customer.subscription.deleted`
- ✅ `invoice.paid`
- ✅ `invoice.payment_failed`
- ✅ `customer.subscription.trial_will_end`

### Paso 5.3: Obtener Webhook Secret
1. Después de crear el webhook, haz clic en él
2. En la sección **Signing secret**, haz clic en **Reveal**
3. Copia el secret (empieza con `whsec_`)
4. Agrégalo a tu archivo `.env`

### Para Producción:
Cuando despliegues, cambia la URL del webhook a tu dominio:
```
https://tu-dominio.com/api/webhook
```

---

## 6. Instalar y Ejecutar la Aplicación

### Paso 6.1: Instalar Dependencias
```bash
# Instalar dependencias del proyecto
npm install

# Instalar concurrently para ejecutar frontend y backend juntos
npm install concurrently --save-dev
```

### Paso 6.2: Ejecutar en Desarrollo
```bash
# Opción 1: Ejecutar todo junto
npm run dev

# Opción 2: Ejecutar por separado
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm start
```

### Paso 6.3: Verificar que Todo Funciona
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- Health check: http://localhost:3001/health

---

## 7. Probar la Integración

### Paso 7.1: Tarjetas de Prueba de Stripe
Usa estas tarjetas para probar diferentes escenarios:

```
✅ Pago exitoso:
4242 4242 4242 4242

❌ Pago rechazado:
4000 0000 0000 0002

⚠️ Requiere autenticación 3D Secure:
4000 0025 0000 3155

💳 Visa:
4242 4242 4242 4242

💳 Mastercard:
5555 5555 5555 4444
```

**Datos adicionales para pruebas:**
- Fecha de expiración: Cualquier fecha futura (ej: 12/25)
- CVC: Cualquier 3 dígitos (ej: 123)
- Código postal: Cualquier código válido

### Paso 7.2: Flujo de Prueba Completo
1. **Suscripción:**
   - Ve a http://localhost:3000
   - Selecciona un plan (mensual o anual)
   - Completa el checkout con tarjeta de prueba
   - Verifica redirección exitosa

2. **Webhooks:**
   - Revisa la consola del servidor para eventos
   - Ve a Stripe Dashboard → Webhooks para ver eventos recibidos

3. **Portal del Cliente:**
   - Simula tener una suscripción activa
   - Prueba el botón "Gestionar Suscripción"

---

## 8. Configuración de Producción

### Paso 8.1: Activar Cuenta de Stripe
1. Completa la verificación de tu cuenta
2. Proporciona información bancaria
3. Activa tu cuenta para pagos reales

### Paso 8.2: Claves de Producción
1. Cambia a modo "Live" en Stripe Dashboard
2. Obtén las nuevas claves de producción:
   - `pk_live_...` (Publishable key)
   - `sk_live_...` (Secret key)

### Paso 8.3: Variables de Entorno de Producción
```env
# Producción
STRIPE_PUBLISHABLE_KEY=pk_live_tu_clave_publica_live
STRIPE_SECRET_KEY=sk_live_tu_clave_secreta_live
STRIPE_WEBHOOK_SECRET=whsec_tu_webhook_secret_live
FRONTEND_URL=https://tu-dominio.com
```

### Paso 8.4: Webhook de Producción
1. Crea un nuevo webhook endpoint con tu URL de producción
2. Selecciona los mismos eventos
3. Actualiza el webhook secret en tus variables de entorno

### Paso 8.5: Despliegue
Opciones populares para desplegar:
- **Vercel** (Frontend) + **Railway/Heroku** (Backend)
- **Netlify** (Frontend) + **AWS Lambda** (Backend)
- **DigitalOcean App Platform** (Fullstack)

---

## 9. Solución de Problemas

### Problema: "No such price"
**Causa:** Price ID incorrecto en variables de entorno
**Solución:** 
1. Verifica los Price IDs en Stripe Dashboard
2. Asegúrate de que estén correctos en `.env`
3. Reinicia el servidor

### Problema: Webhook no funciona
**Causa:** URL incorrecta o eventos no seleccionados
**Solución:**
1. Verifica que la URL del webhook sea correcta
2. Asegúrate de que el servidor esté ejecutándose
3. Revisa que los eventos estén seleccionados
4. Verifica el webhook secret

### Problema: "Invalid API key"
**Causa:** Clave de API incorrecta o no configurada
**Solución:**
1. Verifica que las claves estén en `.env`
2. Asegúrate de usar claves del modo correcto (test/live)
3. Reinicia el servidor después de cambiar `.env`

### Problema: CORS Error
**Causa:** Configuración de CORS incorrecta
**Solución:**
1. Verifica que `FRONTEND_URL` esté configurado correctamente
2. Asegúrate de que el frontend esté ejecutándose en el puerto correcto

### Problema: "Customer not found"
**Causa:** Cliente no existe en Stripe
**Solución:**
1. El sistema crea automáticamente clientes
2. Verifica que el email del usuario sea válido
3. Revisa los logs del servidor para errores

---

## 🎉 ¡Listo!

Si has seguido todos los pasos, ahora tienes:

✅ Integración completa de Stripe  
✅ Suscripciones mensuales y anuales  
✅ Renovación automática  
✅ Manejo de webhooks  
✅ Portal de gestión de clientes  
✅ Manejo de errores y cancelaciones  

### Próximos Pasos Recomendados:

1. **Personalizar el diseño** según tu marca
2. **Agregar más planes** si es necesario
3. **Implementar analytics** para seguimiento
4. **Configurar emails** de notificación
5. **Agregar tests** automatizados
6. **Configurar monitoreo** en producción

### Recursos Adicionales:

- [Documentación de Stripe](https://stripe.com/docs)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Webhook Testing](https://stripe.com/docs/webhooks/test)
- [Stripe CLI](https://stripe.com/docs/stripe-cli) para desarrollo local

---

**¿Necesitas ayuda?** 
- Revisa los logs del servidor y navegador
- Consulta la documentación oficial de Stripe
- Verifica que todas las variables de entorno estén configuradas correctamente

¡Buena suerte con tu aplicación! 🚀
