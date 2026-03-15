import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TruckCollectionReportPage } from './truck-collection-report.page';

const routes: Routes = [
  {
    path: '',
    component: TruckCollectionReportPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TruckCollectionReportPageRoutingModule {}
