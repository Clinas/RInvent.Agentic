import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ConsultaPedidosPage } from './consulta-pedidos.page';

const routes: Routes = [
  {
    path: '',
    component: ConsultaPedidosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConsultaPedidosPageRoutingModule {}
