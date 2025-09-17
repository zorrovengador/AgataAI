
# 🚀 Guía de Despliegue para AgataAI

Esta guía te ayudará a desplegar AgataAI en producción con diferentes proveedores de hosting.

## 📋 Preparación para Producción

### 1. Lista de Verificación Pre-Despliegue

- [ ] Cuenta de Stripe activada para pagos reales
- [ ] Claves de producción de Stripe obtenidas
- [ ] Productos y precios creados en modo live
- [ ] Variables de entorno configuradas
- [ ] Código probado en modo de desarrollo
- [ ] Dominio personalizado (opcional pero recomendado)

### 2. Variables de Entorno de Producción

```env
# Stripe Production Keys
STRIPE_PUBLISHABLE_KEY=pk_live_tu_clave_publica
STRIPE_SECRET_KEY=sk_live_tu_clave_secreta
STRIPE_WEBHOOK_SECRET=whsec_tu_webhook_secret_produccion

# URLs de Producción
FRONTEND_URL=https://tu-dominio.com
PORT=3001

# Product IDs (modo live)
STRIPE_MONTHLY_PRICE_ID=price_live_mensual
STRIPE_ANNUAL_PRICE_ID=price_live_anual
```

## 🌐 Opciones de Despliegue

### Opción 1: Vercel (Frontend) + Railway (Backend)

#### Frontend en Vercel

1. **Preparar el proyecto**
   ```bash
   # Crear build de producción
   npm run build
   ```

2. **Desplegar en Vercel**
   - Ve a [vercel.com](https://vercel.com)
   - Conecta tu repositorio de GitHub
   - Configura las variables de entorno:
     ```
     REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_live_...
     REACT_APP_STRIPE_MONTHLY_PRICE_ID=price_...
     REACT_APP_STRIPE_ANNUAL_PRICE_ID=price_...
     ```

#### Backend en Railway

1. **Crear proyecto en Railway**
   - Ve a [railway.app](https://railway.app)
   - Conecta tu repositorio
   - Selecciona la carpeta `server/`

2. **Configurar variables de entorno**
   ```
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   FRONTEND_URL=https://tu-app.vercel.app
   PORT=3001
   STRIPE_MONTHLY_PRICE_ID=price_...
   STRIPE_ANNUAL_PRICE_ID=price_...
   ```

3. **Configurar start command**
   ```
   node index.js
   ```

### Opción 2: Netlify (Frontend) + Heroku (Backend)

#### Frontend en Netlify

1. **Build settings**
   ```
   Build command: npm run build
   Publish directory: build
   ```

2. **Variables de entorno**
   ```
   REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_live_...
   REACT_APP_STRIPE_MONTHLY_PRICE_ID=price_...
   REACT_APP_STRIPE_ANNUAL_PRICE_ID=price_...
   ```

#### Backend en Heroku

1. **Crear aplicación**
   ```bash
   heroku create tu-app-backend
   ```

2. **Configurar variables**
   ```bash
   heroku config:set STRIPE_SECRET_KEY=sk_live_...
   heroku config:set STRIPE_WEBHOOK_SECRET=whsec_...
   heroku config:set FRONTEND_URL=https://tu-app.netlify.app
   ```

3. **Desplegar**
   ```bash
   git subtree push --prefix server heroku main
   ```

### Opción 3: DigitalOcean App Platform (Fullstack)

1. **Crear App**
   - Ve a DigitalOcean App Platform
   - Conecta tu repositorio

2. **Configurar servicios**
   
   **Frontend (React):**
   ```yaml
   name: frontend
   source_dir: /
   build_command: npm run build
   run_command: serve -s build
   environment_slug: node-js
   ```

   **Backend (Express):**
   ```yaml
   name: backend
   source_dir: /server
   run_command: node index.js
   environment_slug: node-js
   ```

3. **Variables de entorno**
   - Configurar todas las variables de producción
   - Asegurar que `FRONTEND_URL` apunte al dominio correcto

## 🔗 Configuración de Webhooks

### 1. Obtener URL del Backend

Después del despliegue, tendrás una URL como:
- Railway: `https://tu-app.up.railway.app`
- Heroku: `https://tu-app.herokuapp.com`
- DigitalOcean: `https://tu-app.ondigitalocean.app`

### 2. Configurar Webhook en Stripe

1. Ve a Stripe Dashboard → Webhooks
2. Crea nuevo endpoint:
   ```
   URL: https://tu-backend-url.com/api/webhook
   ```
3. Selecciona eventos:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`

4. Copia el webhook secret y actualiza tus variables de entorno

## 🔒 Configuración de Dominio Personalizado

### 1. Configurar DNS

```
A record:    @ → IP_de_tu_servidor
CNAME:       www → tu-dominio.com
```

### 2. Certificado SSL

La mayoría de plataformas proporcionan SSL automático:
- Vercel: SSL automático
- Netlify: SSL automático  
- Railway: SSL automático
- Heroku: SSL automático con custom domains

### 3. Actualizar URLs

Actualiza todas las referencias a tu dominio:
- Variables de entorno
- Webhooks de Stripe
- CORS configuration

## 📊 Monitoreo y Logs

### 1. Logs de Aplicación

**Railway:**
```bash
railway logs
```

**Heroku:**
```bash
heroku logs --tail
```

### 2. Monitoreo de Stripe

- Dashboard de Stripe para transacciones
- Logs de webhooks
- Métricas de suscripciones

### 3. Alertas Recomendadas

- Pagos fallidos
- Webhooks fallidos
- Errores de servidor
- Cancelaciones de suscripción

## 🔧 Optimizaciones de Producción

### 1. Performance

```javascript
// En React - Code splitting
const StripeCheckout = lazy(() => import('./components/StripeCheckout'));

// En Express - Compression
const compression = require('compression');
app.use(compression());
```

### 2. Seguridad

```javascript
// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // límite de requests
});
app.use('/api/', limiter);

// Helmet para headers de seguridad
const helmet = require('helmet');
app.use(helmet());
```

### 3. Caching

```javascript
// Cache de respuestas estáticas
app.use(express.static('public', {
  maxAge: '1d'
}));
```

## 🚨 Solución de Problemas en Producción

### Error: "Webhook signature verification failed"

**Causa:** Webhook secret incorrecto
**Solución:**
1. Verificar webhook secret en Stripe Dashboard
2. Actualizar variable de entorno
3. Reiniciar aplicación

### Error: "CORS policy"

**Causa:** Frontend URL no configurada correctamente
**Solución:**
1. Verificar `FRONTEND_URL` en backend
2. Asegurar que coincida con el dominio real
3. Incluir protocolo (https://)

### Error: "No such price"

**Causa:** Price IDs de test en producción
**Solución:**
1. Crear productos en modo live de Stripe
2. Actualizar Price IDs en variables de entorno
3. Verificar que estés en modo live

## 📈 Escalabilidad

### 1. Base de Datos

Para aplicaciones más grandes, considera:
- PostgreSQL para datos de usuarios
- Redis para sesiones y cache
- MongoDB para datos no estructurados

### 2. Microservicios

Separar funcionalidades:
- Servicio de autenticación
- Servicio de pagos
- Servicio de notificaciones

### 3. CDN

Para mejor performance global:
- Cloudflare
- AWS CloudFront
- Vercel Edge Network

## ✅ Lista de Verificación Post-Despliegue

- [ ] Frontend accesible en dominio de producción
- [ ] Backend respondiendo en endpoints
- [ ] Webhooks funcionando (verificar en Stripe Dashboard)
- [ ] Pagos de prueba funcionando
- [ ] SSL certificado activo
- [ ] Monitoreo configurado
- [ ] Backups configurados (si aplica)
- [ ] Documentación actualizada con URLs de producción

---

¡Tu aplicación AgataAI está lista para producción! 🎉

Para soporte adicional, consulta:
- [Documentación de Stripe](https://stripe.com/docs)
- [Guías de despliegue específicas de cada plataforma]
- Logs de aplicación para debugging
