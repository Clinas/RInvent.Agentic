import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  
  {
    path: '',
    // redirectTo: 'landing',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadChildren: () => import('./home-BORRAR/home.module').then( m => m.HomePageModule)
  },
  {
    path: 'home/:code',
    loadChildren: () => import('./home-BORRAR/home.module').then( m => m.HomePageModule)
  },
  {
    path: 'settings',
    loadChildren: () => import('./settings/settings.module').then( m => m.SettingsPageModule)
  },
  {
    path: 'scanner/:scanDateUnformatted/:scanDate/:selectedCId/:selectedCDenom/:offlineMode',
    loadChildren: () => import('./scanner/scanner.module').then( m => m.ScannerPageModule)
  },
  {
    path: 'scanner/:scanDateUnformatted/:scanDate/:selectedCId/:selectedCDenom/:offlineMode/:code',
    loadChildren: () => import('./scanner/scanner.module').then( m => m.ScannerPageModule)
  },
  {
    path: 'scanner/:scanDateUnformatted/:scanDate/:selectedCId/:selectedCDenom/:offlineMode/:code/:scansList',
    loadChildren: () => import('./scanner/scanner.module').then( m => m.ScannerPageModule)
  },
  {
    path: 'scanner/:scanDateUnformatted/:scanDate/:selectedCId/:selectedCDenom/:offlineMode/:code/:scansList/:scansListObj',
    loadChildren: () => import('./scanner/scanner.module').then( m => m.ScannerPageModule)
  },
  {
    path: 'scanner/:code',
    loadChildren: () => import('./scanner/scanner.module').then( m => m.ScannerPageModule)
  },
  {
    path: 'scan-reports/:storageObj',
    loadChildren: () => import('./scan-reports/scan-reports.module').then( m => m.ScanReportsPageModule)
  },
  {
    path: 'scan-reports/:allScans',
    loadChildren: () => import('./scan-reports/scan-reports.module').then( m => m.ScanReportsPageModule)
  },
  {
    path: 'barcode-scanning/:scanDateUnformatted/:scanDate/:selectedCId/:selectedCDenom/:offlineMode/:scansList',
    loadChildren: () => import('./barcode-scanning/barcode-scanning.module').then(m => m.BarcodeScanningModule)
  },
  {
    path: 'barcode-scanning/:scanDateUnformatted/:scanDate/:selectedCId/:selectedCDenom/:offlineMode/:scansList/:scansListObj',
    loadChildren: () => import('./barcode-scanning/barcode-scanning.module').then(m => m.BarcodeScanningModule)
  },
  {
    path: 'barcode-scanning',
    loadChildren: () => import('./barcode-scanning/barcode-scanning.module').then(m => m.BarcodeScanningModule)
  },
  {
    path: 'barcode-scanning/:scanDate/:selectedCId',
    loadChildren: () => import('./barcode-scanning/barcode-scanning.module').then(m => m.BarcodeScanningModule)
  },
  {
    path: 'barcode-scanning/:marca',
    loadChildren: () => import('./barcode-scanning/barcode-scanning.module').then(m => m.BarcodeScanningModule)
  },
  // {
  //   path: 'barcode-scanning/:pedido',
  //   loadChildren: () => import('./barcode-scanning/barcode-scanning.module').then(m => m.BarcodeScanningModule)
  // },
  {
    path: 'landing',
    loadChildren: () => import('./landing/landing.module').then( m => m.LandingPageModule)
  },
  {
    path: 'inventario',
    loadChildren: () => import('./inventario/inventario.module').then( m => m.InventarioPageModule)
  },
  {
    path: 'inventario/:scannedCode/:scanDate/:selectedCId',
    loadChildren: () => import('./inventario/inventario.module').then( m => m.InventarioPageModule)
  },
  {
    path: 'asignacion-marca',
    loadChildren: () => import('./asignacion-marca/asignacion-marca.module').then( m => m.AsignacionMarcaPageModule)
  },
  {
    path: 'asignacion-marca/:scannedCode/:marca',
    loadChildren: () => import('./asignacion-marca/asignacion-marca.module').then( m => m.AsignacionMarcaPageModule)
  },
  {
    path: 'login',
    loadChildren: () => import('./login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'login/:scannedCode',
    loadChildren: () => import('./login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'cambio-camara',
    loadChildren: () => import('./cambio-camara/cambio-camara.module').then( m => m.CambioCamaraPageModule)
  },
  {
    path: 'cambio-camara/:scannedCode/:selectedCId',
    loadChildren: () => import('./cambio-camara/cambio-camara.module').then( m => m.CambioCamaraPageModule)
  },
  {
    path: 'colectada',
    loadChildren: () => import('./colectada/colectada.module').then( m => m.ColectadaPageModule)
  },
  {
    path: 'colectada/:pedido',
    loadChildren: () => import('./colectada/colectada.module').then( m => m.ColectadaPageModule)
  },
  {
    path: 'colectada/:scannedCode/:pedido',
    loadChildren: () => import('./colectada/colectada.module').then( m => m.ColectadaPageModule)
  },
  {
    path: 'landing-colectada',
    loadChildren: () => import('./landing-colectada/landing-colectada.module').then( m => m.LandingColectadaPageModule)
  }


];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
