export type ReportStatus = 'pendiente' | 'en_revision' | 'resuelto';
export type ReportCategory = 'bache' | 'luminaria' | 'microbasural' | 'senaletica' | 'fuga_agua' | 'otro';
export type ReportPriority = 'baja' | 'media' | 'alta';

/** Modelo (patrón MVC/MVVM): contrato de datos compartido entre API, caché y vistas. */
export interface Report {
  id?: string;
  title: string;
  description: string;
  category: ReportCategory;
  priority: ReportPriority;
  status: ReportStatus;
  photo?: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  address?: string;
  weather?: string;
  createdAt: string;
  /** true si se creó sin conexión y aún no se envió al servidor */
  pendingSync?: boolean;
}

export const STATUS_LABELS: Record<ReportStatus, string> = {
  pendiente: 'Pendiente',
  en_revision: 'En revisión',
  resuelto: 'Resuelto',
};

export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  bache: 'Bache',
  luminaria: 'Luminaria apagada',
  microbasural: 'Microbasural',
  senaletica: 'Señalética dañada',
  fuga_agua: 'Fuga de agua',
  otro: 'Otro',
};

export const PRIORITY_LABELS: Record<ReportPriority, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
};

export const STATUS_LIST: ReportStatus[] = ['pendiente', 'en_revision', 'resuelto'];
export const CATEGORY_LIST = Object.keys(CATEGORY_LABELS) as ReportCategory[];
export const PRIORITY_LIST: ReportPriority[] = ['baja', 'media', 'alta'];
