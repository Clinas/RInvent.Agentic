import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CollectionsReportPage } from './collections-report.page';

const routes: Routes = [
  {
    path: '',
    component: CollectionsReportPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionsReportPageRoutingModule {}
