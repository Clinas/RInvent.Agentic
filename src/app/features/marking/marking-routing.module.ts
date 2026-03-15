import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MarkingPage } from './marking.page';

const routes: Routes = [
  {
    path: '',
    component: MarkingPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MarkingPageRoutingModule {}
