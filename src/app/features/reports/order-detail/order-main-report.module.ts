import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OrderMainReportPageRoutingModule } from './order-main-report-routing.module';

import { OrderMainReportPage } from './order-main-report.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OrderMainReportPageRoutingModule,
  ],
  declarations: [OrderMainReportPage],
})
export class OrderMainReportPageModule {}
