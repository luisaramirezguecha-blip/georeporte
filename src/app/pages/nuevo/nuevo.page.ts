import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavController } from '@ionic/angular';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonInput, IonTextarea,
  IonButton, IonIcon, IonSpinner, IonSegment, IonSegmentButton, IonLabel,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline, imagesOutline, locateOutline, cloudOfflineOutline, location } from 'ionicons/icons';
import { Subject, catchError, forkJoin, from, of, switchMap, tap } from 'rxjs';
import { ReportStore } from '../../services/report-store.service';
import { PageHeroComponent } from '../../components/page-hero.component';
import { CategoryIconComponent } from '../../components/category-icon.component';
import { PeripheralsService, PeripheralError, GeoPoint } from '../../services/peripherals.service';
import { GeoEnrichmentService } from '../../services/geo-enrichment.service';
import { UiService } from '../../services/ui.service';
import {
  CATEGORY_LABELS, CATEGORY_LIST, PRIORITY_LABELS, PRIORITY_LIST, ReportCategory, ReportPriority,
} from '../../models/report.model';

@Component({
  selector: 'app-nuevo',
  templateUrl: 'nuevo.page.html',
  styleUrls: ['nuevo.page.scss'],
  imports: [
    ReactiveFormsModule, IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonInput,
    IonTextarea, IonButton, IonIcon, IonSpinner, IonSegment, IonSegmentButton, IonLabel, PageHeroComponent, CategoryIconComponent,
  ],
})
export class NuevoPage {
  private fb = inject(FormBuilder);
  private store = inject(ReportStore);
  private peripherals = inject(PeripheralsService);
  private geo = inject(GeoEnrichmentService);
  private ui = inject(UiService);
  private nav = inject(NavController);
  private destroyRef = inject(DestroyRef);

  readonly online = toSignal(this.store.online$, { initialValue: true });

  readonly categories = CATEGORY_LIST;
  readonly categoryLabels = CATEGORY_LABELS;
  readonly priorities = PRIORITY_LIST;
  readonly priorityLabels = PRIORITY_LABELS;

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(80)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
    category: ['bache' as ReportCategory, Validators.required],
    priority: ['media' as ReportPriority, Validators.required],
  });

  readonly photo = signal<string | undefined>(undefined);
  readonly photoBusy = signal(false);
  readonly location = signal<GeoPoint | undefined>(undefined);
  readonly address = signal<string | undefined>(undefined);
  readonly weather = signal<string | undefined>(undefined);
  readonly locating = signal(false);
  readonly saving = signal(false);

  private locate$ = new Subject<void>();

  constructor() {
    addIcons({ cameraOutline, imagesOutline, locateOutline, cloudOfflineOutline, location });

    // switchMap cancela la consulta anterior si el usuario vuelve a pedir la ubicación.
    this.locate$
      .pipe(
        tap(() => this.locating.set(true)),
        switchMap(() =>
          from(this.peripherals.getLocation()).pipe(
            tap((loc) => this.location.set(loc)),
            switchMap((loc) =>
              this.peripherals.online$.value
                ? forkJoin({
                    address: this.geo.reverseGeocode(loc.latitude, loc.longitude),
                    weather: this.geo.weather(loc.latitude, loc.longitude),
                  })
                : of(null)
            ),
            catchError((err) => {
              void this.showError(err, 'No se pudo obtener la ubicación.');
              return of(null);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res) => {
        this.locating.set(false);
        if (res) {
          this.address.set(res.address);
          this.weather.set(res.weather);
        }
      });
  }

  ionViewWillEnter(): void {
    if (!this.location()) this.locate();
  }

  locate(): void {
    this.locate$.next();
  }

  async takePhoto(): Promise<void> {
    await this.capture(() => this.peripherals.takePhoto());
  }

  async pickPhoto(): Promise<void> {
    await this.capture(() => this.peripherals.pickFromGallery());
  }

  private async capture(fn: () => Promise<string>): Promise<void> {
    this.photoBusy.set(true);
    try {
      this.photo.set(await fn());
    } catch (e) {
      if (!(e instanceof PeripheralError && e.code === 'cancelled')) {
        await this.showError(e, 'No se pudo capturar la foto.');
      }
    } finally {
      this.photoBusy.set(false);
    }
  }

  invalid(name: 'title' | 'description'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  errorText(name: 'title' | 'description'): string {
    const c = this.form.controls[name];
    if (c.hasError('required')) return name === 'title' ? 'Ponle un título corto al problema.' : 'Cuéntanos qué pasa.';
    if (c.hasError('minlength')) {
      const min = c.getError('minlength').requiredLength as number;
      return `Escribe al menos ${min} caracteres.`;
    }
    return 'Texto demasiado largo.';
  }

  async save(): Promise<void> {
    if (this.saving()) return; // evita envíos duplicados
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.ui.toast('Faltan datos: revisa los campos marcados.', 'error');
      return;
    }
    this.saving.set(true);
    try {
      const v = this.form.getRawValue();
      const loc = this.location();
      const { synced } = await this.store.create({
        title: v.title.trim(),
        description: v.description.trim(),
        category: v.category,
        priority: v.priority,
        status: 'pendiente',
        photo: this.photo(),
        latitude: loc?.latitude,
        longitude: loc?.longitude,
        accuracy: loc?.accuracy,
        address: this.address(),
        weather: this.weather(),
        createdAt: new Date().toISOString(),
      });
      await this.peripherals.confirmSaved();
      await this.ui.toast(synced ? 'Listo, tu reporte fue enviado' : 'Sin señal: guardamos tu reporte y lo enviamos apenas vuelva internet.');
      this.resetForm();
      await this.nav.navigateRoot('/tabs/reportes');
    } catch {
      await this.ui.toast('No pudimos guardar el reporte. Intenta de nuevo.', 'error');
    } finally {
      this.saving.set(false);
    }
  }

  private resetForm(): void {
    this.form.reset();
    this.photo.set(undefined);
    this.location.set(undefined);
    this.address.set(undefined);
    this.weather.set(undefined);
  }

  private async showError(e: unknown, fallback: string): Promise<void> {
    await this.ui.toast(e instanceof Error && e.message ? e.message : fallback, 'error');
  }
}
