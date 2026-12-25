import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface NominatimResponse {
  display_name?: string;
  address?: { road?: string; house_number?: string; suburb?: string; city?: string; town?: string; municipality?: string; county?: string };
}
interface OpenMeteoResponse {
  current?: { temperature_2m: number; weather_code: number };
}

/** Enriquecimiento por ubicación: dirección (OpenStreetMap Nominatim) y clima (Open-Meteo). */
@Injectable({ providedIn: 'root' })
export class GeoEnrichmentService {
  private http = inject(HttpClient);

  reverseGeocode(lat: number, lon: number): Observable<string> {
    const url = `${environment.nominatimUrl}/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&accept-language=es`;
    return this.http.get<NominatimResponse>(url).pipe(
      timeout(8000),
      map((r) => {
        const a = r.address;
        if (a) {
          const street = [a.road, a.house_number].filter(Boolean).join(' ');
          const zone = a.suburb ?? a.city ?? a.town ?? a.municipality ?? a.county;
          const text = [street, zone].filter(Boolean).join(', ');
          if (text) return text;
        }
        return r.display_name ?? 'Dirección no disponible';
      }),
      catchError(() => of('Dirección no disponible'))
    );
  }

  weather(lat: number, lon: number): Observable<string> {
    const url = `${environment.openMeteoUrl}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`;
    return this.http.get<OpenMeteoResponse>(url).pipe(
      timeout(8000),
      map((r) => {
        if (!r.current) return 'Clima no disponible';
        return `${Math.round(r.current.temperature_2m)} °C, ${this.describe(r.current.weather_code)}`;
      }),
      catchError(() => of('Clima no disponible'))
    );
  }

  private describe(code: number): string {
    if (code === 0) return 'despejado';
    if (code <= 3) return 'parcialmente nublado';
    if (code === 45 || code === 48) return 'niebla';
    if (code >= 51 && code <= 57) return 'llovizna';
    if (code >= 61 && code <= 67) return 'lluvia';
    if (code >= 71 && code <= 77) return 'nieve';
    if (code >= 80 && code <= 82) return 'chubascos';
    if (code >= 95) return 'tormenta';
    return 'variable';
  }
}
