import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ConsultaColectadoDetallePageRoutingModule } from './consulta-colectado-detalle-routing.module';

import { ConsultaColectadoDetallePage } from './consulta-colectado-detalle.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ConsultaColectadoDetallePageRoutingModule
  ],
  declarations: [ConsultaColectadoDetallePage]
})
export class ConsultaColectadoDetallePageModule {}
