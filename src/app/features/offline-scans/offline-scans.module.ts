import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { OfflineScansPageRoutingModule } from './offline-scans-routing.module';
import { OfflineScansPage } from './offline-scans.page';
import { IonicStorageModule } from '@ionic/storage-angular';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OfflineScansPageRoutingModule,
    IonicStorageModule.forRoot()
  ],
  declarations: [OfflineScansPage]
})
export class OfflineScansPageModule {}
