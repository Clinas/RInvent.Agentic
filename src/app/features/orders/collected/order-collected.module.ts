import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { OrderCollectedPageRoutingModule } from './order-collected-routing.module';
import { OrderCollectedPage } from './order-collected.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OrderCollectedPageRoutingModule,
  ],
  declarations: [OrderCollectedPage],
})
export class OrderCollectedPageModule {}
