import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OrderRejectedPage } from './order-rejected.page';

const routes: Routes = [
  {
    path: '',
    component: OrderRejectedPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OrderRejectedPageRoutingModule {}
