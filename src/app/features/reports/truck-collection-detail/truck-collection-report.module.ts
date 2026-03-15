import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TruckCollectionReportPageRoutingModule } from './consulta-colectado-camion-detalle-routing.module';
import { TruckCollectionReportPage } from './truck-collection-report.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    TruckCollectionReportPageRoutingModule,
  ],
  declarations: [TruckCollectionReportPage],
})
export class ConsultaColectadoCamionDetallePageModule {}
