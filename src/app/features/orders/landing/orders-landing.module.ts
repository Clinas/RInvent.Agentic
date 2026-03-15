import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OrdersLandingPageRoutingModule } from './orders-landing-routing.module';

import { OrdersLandingPage } from './orders-landing.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OrdersLandingPageRoutingModule,
  ],
  declarations: [OrdersLandingPage],
})
export class OrdersLandingPageModule {}
