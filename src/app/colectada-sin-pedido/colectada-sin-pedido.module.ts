import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ColectadaSinPedidoPageRoutingModule } from './colectada-sin-pedido-routing.module';

import { ColectadaSinPedidoPage } from './colectada-sin-pedido.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ColectadaSinPedidoPageRoutingModule
  ],
  declarations: [ColectadaSinPedidoPage]
})
export class ColectadaSinPedidoPageModule {}
