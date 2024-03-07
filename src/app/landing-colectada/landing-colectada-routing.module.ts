import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LandingColectadaPage } from './landing-colectada.page';

const routes: Routes = [
  {
    path: '',
    component: LandingColectadaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LandingColectadaPageRoutingModule {}
