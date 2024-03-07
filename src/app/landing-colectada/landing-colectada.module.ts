import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LandingColectadaPageRoutingModule } from './landing-colectada-routing.module';

import { LandingColectadaPage } from './landing-colectada.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LandingColectadaPageRoutingModule
  ],
  declarations: [LandingColectadaPage]
})
export class LandingColectadaPageModule {}
