import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ConsultaColectadosPage } from './consulta-colectados.page';

const routes: Routes = [
  {
    path: '',
    component: ConsultaColectadosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConsultaColectadosPageRoutingModule {}
