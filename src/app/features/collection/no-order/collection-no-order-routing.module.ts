import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CollectionNoOrderPage } from './collection-no-order.page';

const routes: Routes = [
  {
    path: '',
    component: CollectionNoOrderPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionNoOrderPageRoutingModule {}
