import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CambioCamaraPageRoutingModule } from './cambio-camara-routing.module';

import { CambioCamaraPage } from './cambio-camara.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CambioCamaraPageRoutingModule
  ],
  declarations: [CambioCamaraPage]
})
export class CambioCamaraPageModule {}
