import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PedidoRechazadosPage } from './pedido-rechazados.page';

const routes: Routes = [
  {
    path: '',
    component: PedidoRechazadosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PedidoRechazadosPageRoutingModule {}
