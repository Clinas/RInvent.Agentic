import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OfflineScansPage } from './offline-scans.page';

const routes: Routes = [
  {
    path: '',
    component: OfflineScansPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OfflineScansPageRoutingModule {}
