import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CollectionsReportPageRoutingModule } from './collections-report-routing.module';

import { CollectionsReportPage } from './collections-report.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CollectionsReportPageRoutingModule,
  ],
  declarations: [CollectionsReportPage],
})
export class CollectionsReportPageModule {}
