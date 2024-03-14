import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PedidoColectadosPage } from './pedido-colectados.page';

const routes: Routes = [
  {
    path: '',
    component: PedidoColectadosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PedidoColectadosPageRoutingModule {}
