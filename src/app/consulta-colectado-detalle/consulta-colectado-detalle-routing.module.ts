import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ConsultaColectadoDetallePage } from './consulta-colectado-detalle.page';

const routes: Routes = [
  {
    path: '',
    component: ConsultaColectadoDetallePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConsultaColectadoDetallePageRoutingModule {}
