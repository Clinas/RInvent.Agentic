import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ConsultaPedidoDetallePageRoutingModule } from './consulta-pedido-detalle-routing.module';

import { ConsultaPedidoDetallePage } from './consulta-pedido-detalle.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ConsultaPedidoDetallePageRoutingModule
  ],
  declarations: [ConsultaPedidoDetallePage]
})
export class ConsultaPedidoDetallePageModule {}
