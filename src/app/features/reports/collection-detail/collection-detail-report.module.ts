import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { CollectionDetailReportPageRoutingModule } from './collection-detail-report-routing.module';
import { CollectionDetailReportPage } from './collection-detail-report.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CollectionDetailReportPageRoutingModule,
  ],
  declarations: [CollectionDetailReportPage],
})
export class CollectionDetailReportPageModule {}
