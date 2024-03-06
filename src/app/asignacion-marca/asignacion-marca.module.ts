import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AsignacionMarcaPageRoutingModule } from './asignacion-marca-routing.module';

import { AsignacionMarcaPage } from './asignacion-marca.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AsignacionMarcaPageRoutingModule
  ],
  declarations: [AsignacionMarcaPage]
})
export class AsignacionMarcaPageModule {}
