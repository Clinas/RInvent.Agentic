import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ChamberTransferPageRoutingModule } from './chamber-transfer-routing.module';

import { ChamberTransferPage } from './chamber-transfer.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ChamberTransferPageRoutingModule
  ],
  declarations: [ChamberTransferPage]
})
export class ChamberTransferPageModule {}
