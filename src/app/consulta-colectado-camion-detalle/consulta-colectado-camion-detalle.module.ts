import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ConsultaColectadoCamionDetallePageRoutingModule } from './consulta-colectado-camion-detalle-routing.module';

import { ConsultaColectadoCamionDetallePage } from './consulta-colectado-camion-detalle.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ConsultaColectadoCamionDetallePageRoutingModule
  ],
  declarations: [ConsultaColectadoCamionDetallePage]
})
export class ConsultaColectadoCamionDetallePageModule {}
