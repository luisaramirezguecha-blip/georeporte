import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, retry, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Report, ReportStatus } from '../models/report.model';

/** Servicio singleton (Inyección de Dependencias): CRUD tipado contra la API REST (MockAPI). */
@Injectable({ providedIn: 'root' })
export class ReportApiService {
  private http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reports`;
  private readonly TIMEOUT_MS = 10000;

  getAll(): Observable<Report[]> {
    return this.http.get<Report[]>(this.url).pipe(
      timeout(this.TIMEOUT_MS),
      retry({ count: 2, delay: 1000 }), // reintentos ante fallos transitorios
      catchError((e) => this.handleError(e))
    );
  }

  getById(id: string): Observable<Report> {
    return this.http.get<Report>(`${this.url}/${id}`).pipe(
      timeout(this.TIMEOUT_MS),
      catchError((e) => this.handleError(e))
    );
  }

  create(report: Omit<Report, 'id'>): Observable<Report> {
    return this.http.post<Report>(this.url, report).pipe(
      timeout(this.TIMEOUT_MS),
      catchError((e) => this.handleError(e))
    );
  }

  update(id: string, changes: Partial<Report>): Observable<Report> {
    return this.http.put<Report>(`${this.url}/${id}`, changes).pipe(
      timeout(this.TIMEOUT_MS),
      catchError((e) => this.handleError(e))
    );
  }

  updateStatus(id: string, status: ReportStatus): Observable<Report> {
    return this.update(id, { status });
  }

  delete(id: string): Observable<Report> {
    return this.http.delete<Report>(`${this.url}/${id}`).pipe(
      timeout(this.TIMEOUT_MS),
      catchError((e) => this.handleError(e))
    );
  }

  /** Control explícito de estados HTTP: sin red (0), 4xx, 5xx y timeout. */
  private handleError(error: unknown): Observable<never> {
    let message = 'Ocurrió un error inesperado.';
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) message = 'Sin conexión con el servidor.';
      else if (error.status === 404) message = 'El reporte no existe.';
      else if (error.status >= 400 && error.status < 500) message = `Solicitud inválida (${error.status}).`;
      else if (error.status >= 500) message = 'Error del servidor, intenta más tarde.';
    } else if (error instanceof TimeoutError) {
      message = 'El servidor tardó demasiado en responder.';
    }
    return throwError(() => new Error(message));
  }
}
