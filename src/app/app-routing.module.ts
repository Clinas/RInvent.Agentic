import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth',
    pathMatch: 'full',
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.module').then((m) => m.AuthPageModule),
  },
  {
    path: 'home',
    loadChildren: () =>
      import('./features/home/home.module').then((m) => m.HomePageModule),
  },
  {
    path: 'frigorifico',
    loadChildren: () =>
      import('./features/home/frigorifico/landing-frigorifico.module').then(
        (m) => m.LandingFrigorificoPageModule,
      ),
  },
  {
    path: 'inventory',
    loadChildren: () =>
      import('./features/inventory/inventory.module').then(
        (m) => m.InventoryPageModule,
      ),
  },
  {
    path: 'marking',
    loadChildren: () =>
      import('./features/marking/marking.module').then(
        (m) => m.MarkingPageModule,
      ),
  },
  {
    path: 'chamber-transfer',
    loadChildren: () =>
      import('./features/chamber-transfer/chamber-transfer.module').then(
        (m) => m.ChamberTransferPageModule,
      ),
  },
  {
    path: 'collection',
    children: [
      {
        path: 'no-order',
        loadChildren: () =>
          import('./features/collection/no-order/collection-no-order.module').then(
            (m) => m.CollectionNoOrderPageModule,
          ),
      },
    ],
  },
  {
    path: 'orders',
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./features/orders/landing/orders-landing.module').then(
            (m) => m.OrdersLandingPageModule,
          ),
      },
      {
        path: 'main/:pedido',
        loadChildren: () =>
          import('./features/orders/main/order-main.module').then(
            (m) => m.OrderMainPageModule,
          ),
      },
      {
        path: 'details/:pedido',
        loadChildren: () =>
          import('./features/orders/details/order-details.module').then(
            (m) => m.OrderDetailsPageModule,
          ),
      },
      {
        path: 'collected/:pedido',
        loadChildren: () =>
          import('./features/orders/collected/order-collected.module').then(
            (m) => m.OrderCollectedPageModule,
          ),
      },
      {
        path: 'rejected/:pedido',
        loadChildren: () =>
          import('./features/orders/rejected/order-rejected.module').then(
            (m) => m.OrderRejectedPageModule,
          ),
      },
    ],
  },
  {
    path: 'reports',
    children: [
      {
        path: 'orders',
        loadChildren: () =>
          import('./features/reports/orders/orders-report.module').then(
            (m) => m.OrdersReportPageModule,
          ),
      },
      {
        path: 'order-detail/:pedido',
        loadChildren: () =>
          import('./features/reports/order-detail/order-main-report.module').then(
            (m) => m.OrderMainReportPageModule,
          ),
      },
      {
        path: 'collections',
        loadChildren: () =>
          import('./features/reports/collections/collections-report.module').then(
            (m) => m.CollectionsReportPageModule,
          ),
      },
      {
        path: 'collection-detail',
        loadChildren: () =>
          import('src/app/features/reports/collection-detail/collection-detail-report.module').then(
            (m) => m.CollectionDetailReportPageModule,
          ),
      },
      {
        path: 'truck-detail',
        loadChildren: () =>
          import('./features/reports/truck-collection-detail/truck-collection-report.module').then(
            (m) => m.ConsultaColectadoCamionDetallePageModule,
          ),
      },
    ],
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('./features/settings/settings.module').then(
        (m) => m.SettingsPageModule,
      ),
  },
  {
    path: 'offline-scans/:storageObj',
    loadChildren: () =>
      import('./features/offline-scans/offline-scans.module').then(
        (m) => m.OfflineScansPageModule,
      ),
  },
  {
    path: 'offline-scans/:allScans',
    loadChildren: () =>
      import('./features/offline-scans/offline-scans.module').then(
        (m) => m.OfflineScansPageModule,
      ),
  },
  {
    path: 'barcode-scanning',
    loadChildren: () =>
      import('./features/barcode-scanning/barcode-scanning.module').then(
        (m) => m.BarcodeScanningModule,
      ),
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
