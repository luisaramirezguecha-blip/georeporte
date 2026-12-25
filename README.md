# GeoReporte

Aplicación móvil híbrida (Ionic + Angular + Capacitor) para registrar, consultar, filtrar y gestionar incidencias urbanas en terreno (baches, luminarias, microbasurales, señalética, fugas de agua).

Examen Final · Desarrollo de Aplicaciones Móviles (IF206IINF) · IP San Sebastián.

## Instalación y ejecución

```bash
npm install
ionic serve            # navegador (modo móvil con F12)
# o: npx ng serve --port 8100
```

Para Android (emulador AVD o dispositivo):

```bash
npx ng build           # genera www/
npx cap sync           # copia el build y los plugins a android/
npx cap run android    # elegir el emulador (ej. Pixel 7)
```

> El CLI de Capacitor 9 requiere Node.js 24 o superior.

## APIs utilizadas

| Uso | Servicio | URL base |
|---|---|---|
| CRUD de reportes | MockAPI.io | `https://6b2989549778255df633e757.mockapi.io/api/v1` (recurso `/reports`) |
| Dirección (geocodificación inversa) | OpenStreetMap Nominatim | `https://nominatim.openstreetmap.org/reverse` |
| Clima al registrar | Open-Meteo | `https://api.open-meteo.com/v1/forecast` |

La URL de MockAPI se configura en `src/environments/environment.ts`.

## Estructura

```
src/app/
├── models/          report.model.ts (Report, ReportStatus, etiquetas)
├── services/        report-api.service.ts      CRUD HTTP tipado (timeout + retry)
│                    report-store.service.ts    estado reactivo, caché y cola offline
│                    offline-storage.service.ts @capacitor/preferences
│                    peripherals.service.ts     cámara, GPS, red y háptica (fachada)
│                    geo-enrichment.service.ts  Nominatim y Open-Meteo
│                    ui.service.ts              toasts
├── interceptors/    http-monitor.interceptor.ts latencia, cabeceras y errores
├── components/      report-card (ficha), status-badge (sello), category-icon (pictogramas),
│                    page-hero, skyline
├── utils/           format.ts (fecha relativa, número de ficha)
├── tabs/            ion-tabs (Reportes, Nuevo, Resumen)
└── pages/           reportes, nuevo, resumen, detalle
```

## Permisos Android

Declarados en `android/app/src/main/AndroidManifest.xml`: INTERNET, ACCESS_NETWORK_STATE, CAMERA, ACCESS_FINE_LOCATION y ACCESS_COARSE_LOCATION. La app los solicita en tiempo de ejecución con `checkPermissions()` y `requestPermissions()` y responde con mensajes claros si se deniegan.

## Funcionalidades clave

- Navegación: pestañas, menú lateral con filtros rápidos y sincronización manual, detalle en `/reporte/:id`.
- Lista con búsqueda (debounce 300 ms), filtros por estado y categoría, paginación con scroll infinito, pull-to-refresh y skeleton de carga.
- Formulario validado con foto (cámara o galería), GPS automático, dirección y clima.
- Offline-first: caché local, cola de reportes creados sin conexión y sincronización automática al volver internet.
- Optimización de red: debounce, switchMap, timeout y retry, interceptor HTTP, scroll infinito y compresión de imágenes (máx. 800 px, JPEG 60 %).
