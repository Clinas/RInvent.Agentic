import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrderCollectedPage } from './order-collected.page';

const routes: Routes = [
  {
    path: '',
    component: OrderCollectedPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OrderCollectedPageRoutingModule {}
