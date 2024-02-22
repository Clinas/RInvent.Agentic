import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { InventarioPageRoutingModule } from './inventario-routing.module';
import { InventarioPage } from './inventario.page';
import { QRCodeModule } from 'angularx-qrcode';
// import { IonicStorageModule } from '@ionic/storage-angular';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    InventarioPageRoutingModule,
    QRCodeModule,
    // IonicStorageModule.forRoot()
  ],
  declarations: [InventarioPage]
})
export class InventarioPageModule {}
