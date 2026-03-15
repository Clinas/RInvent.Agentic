import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CollectionNoOrderPageRoutingModule } from './collection-no-order-routing.module';

import { CollectionNoOrderPage } from './collection-no-order.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CollectionNoOrderPageRoutingModule
  ],
  declarations: [CollectionNoOrderPage]
})
export class CollectionNoOrderPageModule {}
