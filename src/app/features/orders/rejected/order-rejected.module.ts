import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OrderRejectedPageRoutingModule } from './order-rejected-routing.module';

import { OrderRejectedPage } from './order-rejected.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OrderRejectedPageRoutingModule
  ],
  declarations: [OrderRejectedPage]
})
export class OrderRejectedPageModule {}
