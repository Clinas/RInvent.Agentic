import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ColectadaSinPedidoPage } from './colectada-sin-pedido.page';

const routes: Routes = [
  {
    path: '',
    component: ColectadaSinPedidoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ColectadaSinPedidoPageRoutingModule {}
