import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

/**
 * Interceptor HTTP (optimización D.2-c): cabeceras comunes solo para nuestra API,
 * medición de latencia y registro global de errores.
 */
export const httpMonitorInterceptor: HttpInterceptorFn = (req, next) => {
  const isOwnApi = req.url.startsWith(environment.apiUrl);
  const request = isOwnApi ? req.clone({ setHeaders: { Accept: 'application/json' } }) : req;
  const started = performance.now();

  return next(request).pipe(
    tap({
      next: (event) => {
        if ('status' in event) {
          const ms = Math.round(performance.now() - started);
          console.log(`[HTTP] ${req.method} ${req.urlWithParams} -> ${event.status} (${ms} ms)`);
        }
      },
      error: (error: HttpErrorResponse) => {
        const ms = Math.round(performance.now() - started);
        console.error(`[HTTP] ${req.method} ${req.urlWithParams} -> ERROR ${error.status} (${ms} ms)`);
      },
    })
  );
};
