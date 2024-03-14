import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PedidoDetallesPageRoutingModule } from './pedido-detalles-routing.module';

import { PedidoDetallesPage } from './pedido-detalles.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PedidoDetallesPageRoutingModule
  ],
  declarations: [PedidoDetallesPage]
})
export class PedidoDetallesPageModule {}
