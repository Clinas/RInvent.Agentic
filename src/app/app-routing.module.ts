import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'settings',
    loadChildren: () => import('./settings/settings.module').then( m => m.SettingsPageModule)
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
    path: 'barcode-scanning',
    loadChildren: () => import('./barcode-scanning/barcode-scanning.module').then(m => m.BarcodeScanningModule)
  },
  {
    path: 'landing',
    loadChildren: () => import('./landing/landing.module').then( m => m.LandingPageModule)
  },
  {
    path: 'inventario',
    loadChildren: () => import('./inventario/inventario.module').then( m => m.InventarioPageModule)
  },
  {
    path: 'asignacion-marca',
    loadChildren: () => import('./asignacion-marca/asignacion-marca.module').then( m => m.AsignacionMarcaPageModule)
  },
  {
    path: 'login',
    loadChildren: () => import('./login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'cambio-camara',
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
    path: 'landing-colectada',
    loadChildren: () => import('./landing-colectada/landing-colectada.module').then( m => m.LandingColectadaPageModule)
  },
  {
    path: 'pedido-detalles',
    loadChildren: () => import('./pedido-detalles/pedido-detalles.module').then( m => m.PedidoDetallesPageModule)
  },
  {
    path: 'pedido-detalles/:pedido',
    loadChildren: () => import('./pedido-detalles/pedido-detalles.module').then( m => m.PedidoDetallesPageModule)
  },
  {
    path: 'pedido-colectados',
    loadChildren: () => import('./pedido-colectados/pedido-colectados.module').then( m => m.PedidoColectadosPageModule)
  },
  {
    path: 'pedido-colectados/:pedido',
    loadChildren: () => import('./pedido-colectados/pedido-colectados.module').then( m => m.PedidoColectadosPageModule)
  },
  {
    path: 'pedido-rechazados',
    loadChildren: () => import('./pedido-rechazados/pedido-rechazados.module').then( m => m.PedidoRechazadosPageModule)
  },
  {
    path: 'pedido-rechazados/:pedido',
    loadChildren: () => import('./pedido-rechazados/pedido-rechazados.module').then( m => m.PedidoRechazadosPageModule)
  },
  {
    path: 'landing-frigorifico',
    loadChildren: () => import('./landing-frigorifico/landing-frigorifico.module').then( m => m.LandingFrigorificoPageModule)
  },
  {
    path: 'colectada-sin-pedido',
    loadChildren: () => import('./colectada-sin-pedido/colectada-sin-pedido.module').then( m => m.ColectadaSinPedidoPageModule)
  },
  {
    path: 'consulta-pedidos',
    loadChildren: () => import('./consulta-pedidos/consulta-pedidos.module').then( m => m.ConsultaPedidosPageModule)
  },
  {
    path: 'consulta-pedido-detalle',
    loadChildren: () => import('./consulta-pedido-detalle/consulta-pedido-detalle.module').then( m => m.ConsultaPedidoDetallePageModule)
  },
  {
    path: 'consulta-pedido-detalle/:pedido',
    loadChildren: () => import('./consulta-pedido-detalle/consulta-pedido-detalle.module').then( m => m.ConsultaPedidoDetallePageModule)
  },
  {
    path: 'consulta-colectados',
    loadChildren: () => import('./consulta-colectados/consulta-colectados.module').then( m => m.ConsultaColectadosPageModule)
  },
  {
    path: 'consulta-colectado-detalle',
    loadChildren: () => import('./consulta-colectado-detalle/consulta-colectado-detalle.module').then( m => m.ConsultaColectadoDetallePageModule)
  },
  {
    path: 'consulta-colectado-detalle/:pedido',
    loadChildren: () => import('./consulta-colectado-detalle/consulta-colectado-detalle.module').then( m => m.ConsultaColectadoDetallePageModule)
  },
  {
    path: 'consulta-colectado-camion-detalle',
    loadChildren: () => import('./consulta-colectado-camion-detalle/consulta-colectado-camion-detalle.module').then( m => m.ConsultaColectadoCamionDetallePageModule)
  },
  {
    path: 'consulta-colectado-camion-detalle/:pedido',
    loadChildren: () => import('./consulta-colectado-camion-detalle/consulta-colectado-camion-detalle.module').then( m => m.ConsultaColectadoCamionDetallePageModule)
  },


];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
