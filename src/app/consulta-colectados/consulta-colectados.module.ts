import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ConsultaColectadosPageRoutingModule } from './consulta-colectados-routing.module';

import { ConsultaColectadosPage } from './consulta-colectados.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ConsultaColectadosPageRoutingModule
  ],
  declarations: [ConsultaColectadosPage]
})
export class ConsultaColectadosPageModule {}
