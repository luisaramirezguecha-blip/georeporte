import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Camera, MediaResult, MediaTypeSelection } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Network } from '@capacitor/network';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { BehaviorSubject } from 'rxjs';

export type PeripheralErrorCode = 'denied' | 'cancelled' | 'unavailable' | 'timeout';

export class PeripheralError extends Error {
  constructor(message: string, public readonly code: PeripheralErrorCode) {
    super(message);
  }
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
  accuracy: number;
}

const GPS_OFF = 'La ubicación del dispositivo está apagada. Actívala en los ajustes rápidos.';
const PHOTO_MAX_SIDE = 800;
const PHOTO_QUALITY = 0.6;

/**
 * Fachada (Facade/Adapter) sobre los plugins de Capacitor: cámara, GPS, red y háptica.
 * Centraliza permisos, parámetros de rendimiento y degradación controlada.
 */
@Injectable({ providedIn: 'root' })
export class PeripheralsService {
  /** Estado de conectividad reactivo (Observer). */
  readonly online$ = new BehaviorSubject<boolean>(true);

  constructor() {
    void this.initNetwork();
  }

  // ---------- Red ----------
  private async initNetwork(): Promise<void> {
    try {
      const status = await Network.getStatus();
      this.online$.next(status.connected);
      await Network.addListener('networkStatusChange', (s) => this.online$.next(s.connected));
    } catch {
      this.online$.next(typeof navigator === 'undefined' ? true : navigator.onLine);
    }
  }

  // ---------- Cámara ----------
  async takePhoto(): Promise<string> {
    await this.ensureCameraPermission();
    try {
      const media = await Camera.takePhoto({
        quality: 60,
        targetWidth: PHOTO_MAX_SIDE,
        targetHeight: PHOTO_MAX_SIDE,
        correctOrientation: true,
        webUseInput: true,
      });
      return await this.toCompressedDataUrl(media);
    } catch (e) {
      throw this.mapCameraError(e);
    }
  }

  async pickFromGallery(): Promise<string> {
    await this.ensureGalleryPermission();
    try {
      const { results } = await Camera.chooseFromGallery({
        mediaType: MediaTypeSelection.Photo,
        allowMultipleSelection: false,
        quality: 60,
        targetWidth: PHOTO_MAX_SIDE,
        targetHeight: PHOTO_MAX_SIDE,
      });
      if (!results.length) throw new PeripheralError('No se seleccionó ninguna imagen.', 'cancelled');
      return await this.toCompressedDataUrl(results[0]);
    } catch (e) {
      throw this.mapCameraError(e);
    }
  }

  private async ensureCameraPermission(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    let status = await Camera.checkPermissions();
    if (status.camera === 'prompt' || status.camera === 'prompt-with-rationale') {
      status = await Camera.requestPermissions({ permissions: ['camera'] });
    }
    if (status.camera === 'denied') {
      throw new PeripheralError('Permiso de cámara denegado. Actívalo en Ajustes para tomar fotos.', 'denied');
    }
  }

  private async ensureGalleryPermission(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    let status = await Camera.checkPermissions();
    if (status.photos === 'prompt' || status.photos === 'prompt-with-rationale') {
      status = await Camera.requestPermissions({ permissions: ['photos'] });
    }
    if (status.photos === 'denied') {
      throw new PeripheralError('Permiso de galería denegado. Actívalo en Ajustes para elegir fotos.', 'denied');
    }
  }

  /** Reduce peso y memoria: redimensiona y comprime a JPEG antes de guardar o enviar. */
  private async toCompressedDataUrl(media: MediaResult): Promise<string> {
    const source = media.webPath ?? (media.thumbnail ? `data:image/jpeg;base64,${media.thumbnail}` : undefined);
    if (!source) throw new PeripheralError('No se pudo leer la imagen.', 'unavailable');

    const blob = await (await fetch(source)).blob();
    const bitmap = await createImageBitmap(blob);
    const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new PeripheralError('No se pudo procesar la imagen.', 'unavailable');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL('image/jpeg', PHOTO_QUALITY);
  }

  private mapCameraError(e: unknown): PeripheralError {
    if (e instanceof PeripheralError) return e;
    const msg = e instanceof Error ? e.message.toLowerCase() : String(e).toLowerCase();
    if (msg.includes('cancel') || msg.includes('no image picked')) {
      return new PeripheralError('Captura cancelada.', 'cancelled');
    }
    if (msg.includes('denied') || msg.includes('permission')) {
      return new PeripheralError('Permiso de cámara denegado. Actívalo en Ajustes.', 'denied');
    }
    return new PeripheralError('La cámara no está disponible en este dispositivo.', 'unavailable');
  }

  // ---------- GPS ----------
  async getLocation(): Promise<GeoPoint> {
    await this.ensureLocationPermission();
    try {
      // Primer intento: alta precisión con timeout para evitar bloqueos.
      const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
      return this.toPoint(p);
    } catch (first) {
      const early = this.mapLocationError(first);
      if (early.code === 'denied' || early.message === GPS_OFF) throw early;
      try {
        // Degradación: menor precisión y posición reciente en caché.
        const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 });
        return this.toPoint(p);
      } catch (second) {
        throw this.mapLocationError(second);
      }
    }
  }

  /**
   * Android 12+ permite elegir ubicación "aproximada" o "precisa": basta con que una de las dos
   * esté concedida. Se piden ambas juntas, como exige Android 12 o superior.
   */
  private async ensureLocationPermission(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    const granted = (s: { location: string; coarseLocation: string }) =>
      s.location === 'granted' || s.coarseLocation === 'granted';
    try {
      let status = await Geolocation.checkPermissions();
      if (granted(status)) return;
      status = await Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] });
      if (granted(status)) return;
    } catch (e) {
      throw this.mapLocationError(e);
    }
    throw new PeripheralError(
      'Permiso de ubicación denegado. Actívalo en Ajustes > Apps > GeoReporte > Permisos > Ubicación.',
      'denied'
    );
  }

  private mapLocationError(e: unknown): PeripheralError {
    if (e instanceof PeripheralError) return e;
    const text = `${(e as { code?: string })?.code ?? ''} ${e instanceof Error ? e.message : String(e)}`.toLowerCase();
    if (text.includes('0007') || text.includes('0017') || text.includes('not enabled') || text.includes('turned off')) {
      return new PeripheralError(GPS_OFF, 'unavailable');
    }
    if (text.includes('denied') || text.includes('0009') || text.includes('permission')) {
      return new PeripheralError('Permiso de ubicación denegado. Actívalo en Ajustes > Apps > GeoReporte > Permisos.', 'denied');
    }
    if (text.includes('0010') || text.includes('timeout') || text.includes('time')) {
      return new PeripheralError('No se obtuvo la ubicación a tiempo. Si usas el emulador, fija una ubicación en sus controles.', 'timeout');
    }
    return new PeripheralError('No se pudo obtener la ubicación. Revisa que el GPS esté activo.', 'unavailable');
  }

  private toPoint(p: { coords: { latitude: number; longitude: number; accuracy: number } }): GeoPoint {
    return { latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: Math.round(p.coords.accuracy) };
  }

  // ---------- Háptica ----------
  async confirmSaved(): Promise<void> {
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch {
      /* sin soporte en navegador: se ignora */
    }
  }

  async tap(): Promise<void> {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      /* sin soporte */
    }
  }
}
