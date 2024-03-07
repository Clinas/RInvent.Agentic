import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ColectadaPageRoutingModule } from './colectada-routing.module';

import { ColectadaPage } from './colectada.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ColectadaPageRoutingModule
  ],
  declarations: [ColectadaPage]
})
export class ColectadaPageModule {}
