import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LandingFrigorificoPage } from './landing-frigorifico.page';

const routes: Routes = [
  {
    path: '',
    component: LandingFrigorificoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LandingFrigorificoPageRoutingModule {}
