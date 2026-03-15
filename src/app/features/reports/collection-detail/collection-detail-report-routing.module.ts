import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CollectionDetailReportPage } from './collection-detail-report.page';

const routes: Routes = [
  {
    path: '',
    component: CollectionDetailReportPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionDetailReportPageRoutingModule {}
