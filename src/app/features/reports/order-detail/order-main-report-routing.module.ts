import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OrderMainReportPage } from './order-main-report.page';

const routes: Routes = [
  {
    path: '',
    component: OrderMainReportPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OrderMainReportPageRoutingModule {}
