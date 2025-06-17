import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ConsultaColectadoCamionDetallePage } from './consulta-colectado-camion-detalle.page';

const routes: Routes = [
  {
    path: '',
    component: ConsultaColectadoCamionDetallePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConsultaColectadoCamionDetallePageRoutingModule {}
