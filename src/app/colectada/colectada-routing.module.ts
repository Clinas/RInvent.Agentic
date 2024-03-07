import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ColectadaPage } from './colectada.page';

const routes: Routes = [
  {
    path: '',
    component: ColectadaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ColectadaPageRoutingModule {}
