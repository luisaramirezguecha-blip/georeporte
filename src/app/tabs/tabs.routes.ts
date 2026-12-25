import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      { path: 'reportes', loadComponent: () => import('../pages/reportes/reportes.page').then((m) => m.ReportesPage) },
      { path: 'nuevo', loadComponent: () => import('../pages/nuevo/nuevo.page').then((m) => m.NuevoPage) },
      { path: 'resumen', loadComponent: () => import('../pages/resumen/resumen.page').then((m) => m.ResumenPage) },
      { path: '', redirectTo: '/tabs/reportes', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: '/tabs/reportes', pathMatch: 'full' },
];
