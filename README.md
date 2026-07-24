# Finanzas Denker — Antigravity 2.0

Web app interactiva basada en la hoja de cálculo
[Datos de prueba y casos de taller — Finanzas Denker](https://docs.google.com/spreadsheets/d/1JTIm-SqqxzPjIB3Yjg-LviGb5VFR0nZt/edit?usp=sharing).

## Qué incluye

- Explorador de **variaciones** presupuesto vs. real (filtros, orden, detalle)
- Vista **Clasificar** (USABLE / PENDIENTE / ESCALAR)
- Constructor de **excepciones** del Taller 3 + revelado de solución esperada
- **Catálogos** de umbrales y **instrucciones** del workbook

Los datos son simulados (no productivos). Odoo sigue siendo la fuente de verdad.

## Cómo correr

```bash
npm install
npm run dev
```

Abre la URL local que imprime Vite (por defecto `http://localhost:5173`).

```bash
npm run build
npm run preview
```

## Datos

La copia embebida está en `public/workbook.json` (exportada desde el Google Sheet / XLSX).
