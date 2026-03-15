import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LandingFrigorificoPageRoutingModule } from './landing-frigorifico-routing.module';

import { LandingFrigorificoPage } from './landing-frigorifico.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LandingFrigorificoPageRoutingModule
  ],
  declarations: [LandingFrigorificoPage]
})
export class LandingFrigorificoPageModule {}
