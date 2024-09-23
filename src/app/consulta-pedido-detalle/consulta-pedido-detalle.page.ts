import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { AlertService } from '../services/alert.service';
import { HttpClientService } from '@app/services/htttp-client.service';
import { UtilesService } from '@app/services/utiles.service';
import { DebugService } from '../services/debug.service';

@Component({
  selector: 'app-consulta-pedido-detalle',
  templateUrl: './consulta-pedido-detalle.page.html',
  styleUrls: ['./consulta-pedido-detalle.page.scss'],
})
export class ConsultaPedidoDetallePage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;

  // TODO: definir tipos de variables
  scanDate: any;
  formattedDate: any;
  maxCalendarDate: any; // Parametrizables desde API?
  minCalendarDate: any; // Parametrizables desde API?
  outOfSyncProducts: number = 0;
  syncedProducts: number = 0;
  outOfSyncBadgeColor: string = "success";
  offlineMode: boolean = false;
  colectoraMode: boolean = false;
  lectorMode: any;

  // Colectada
  pedido: string = "";
  pedidoInProcess: any;
  nroPedido: string = "";
  clienteDenom: string = "";
  cantidadItemsPedidos: any;
  cantidadItemsColectados: any;
  cantidadItemsRechazados: any;
  detallePedido: any;
  detalleColectado: any;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    ) {}

    async ngOnInit() {
      // this.pedido = this.activatedRoute.snapshot.paramMap.get('pedido') || "";

      this.activatedRoute.queryParams.subscribe(queryParams => {
        this.pedidoInProcess = JSON.parse(queryParams['pedido']);
      });
    }

    // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
    this.nroPedido = this.pedidoInProcess.ped_numero;
    this.clienteDenom = this.pedidoInProcess.cue_denom;
    this.detallePedido = this.pedidoInProcess.detallePedido;
    this.detalleColectado = this.pedidoInProcess.detalleColectado;
  }

  goToPedidoColectados(){
    this.router.navigate(['/pedido-colectados', this.pedido]);
  }

  goToPedidoRechazados(){
    this.router.navigate(['/pedido-rechazados', this.pedido]);
  }

  goToConsultaPedido() {
    this.router.navigate(['/consulta-pedidos']);
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  setScanDate() {
    this.formattedDate = this.formatCustomDate(this.scanDate, "dd/MM/yyyy", 'en-US');
  }

  formatCustomDate(date: string, format: string = "dd/MM/yyyy", tz: 'en-US'): string {
    const formatted = formatDate(date, format, tz);
    return formatted;
  }
}


