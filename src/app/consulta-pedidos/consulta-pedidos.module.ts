import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ConsultaPedidosPageRoutingModule } from './consulta-pedidos-routing.module';

import { ConsultaPedidosPage } from './consulta-pedidos.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ConsultaPedidosPageRoutingModule
  ],
  declarations: [ConsultaPedidosPage]
})
export class ConsultaPedidosPageModule {}
