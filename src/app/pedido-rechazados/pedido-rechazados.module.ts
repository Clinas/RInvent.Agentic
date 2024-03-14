import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PedidoRechazadosPageRoutingModule } from './pedido-rechazados-routing.module';

import { PedidoRechazadosPage } from './pedido-rechazados.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PedidoRechazadosPageRoutingModule
  ],
  declarations: [PedidoRechazadosPage]
})
export class PedidoRechazadosPageModule {}
