import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AsignacionMarcaPage } from './asignacion-marca.page';

const routes: Routes = [
  {
    path: '',
    component: AsignacionMarcaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AsignacionMarcaPageRoutingModule {}
