import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PedidoColectadosPageRoutingModule } from './pedido-colectados-routing.module';

import { PedidoColectadosPage } from './pedido-colectados.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PedidoColectadosPageRoutingModule
  ],
  declarations: [PedidoColectadosPage]
})
export class PedidoColectadosPageModule {}
