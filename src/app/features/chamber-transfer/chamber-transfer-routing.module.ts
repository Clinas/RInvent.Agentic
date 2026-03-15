import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ChamberTransferPage } from './chamber-transfer.page';

const routes: Routes = [
  {
    path: '',
    component: ChamberTransferPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ChamberTransferPageRoutingModule {}
