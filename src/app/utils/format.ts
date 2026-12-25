/** Fecha relativa en lenguaje cotidiano ("hace 5 min", "ayer"). */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const min = Math.round(Math.max(0, now - t) / 60000);
  if (min < 1) return 'justo ahora';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  if (d < 7) return d === 1 ? 'ayer' : `hace ${d} días`;
  return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' });
}

/** Número de ficha: el id numérico de la API, o "Borrador" si aún no se envió. */
export function folio(id?: string): string {
  if (!id || id.startsWith('local-')) return 'Borrador';
  return /^\d+$/.test(id) ? `N.º ${id.padStart(3, '0')}` : `N.º ${id.slice(-4)}`;
}
