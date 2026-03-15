import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OrdersLandingPage } from './orders-landing.page';

const routes: Routes = [
  {
    path: '',
    component: OrdersLandingPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OrdersLandingPageRoutingModule {}
