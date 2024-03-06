import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CambioCamaraPage } from './cambio-camara.page';

const routes: Routes = [
  {
    path: '',
    component: CambioCamaraPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CambioCamaraPageRoutingModule {}
