import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Uris } from '@app/utils/uris-app';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-consulta-colectado-detalle',
  templateUrl: './consulta-colectado-camion-detalle.page.html',
  styleUrls: ['./consulta-colectado-camion-detalle.page.scss'],
})
export class ConsultaColectadoCamionDetallePage implements OnInit {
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

  expandedColectados: boolean = true;
  expandedPedidos: boolean = true;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private httpC: HttpClientService,
    ) {}

    async ngOnInit() {
      // this.pedido = this.activatedRoute.snapshot.paramMap.get('pedido') || "";

      this.activatedRoute.queryParams.subscribe(queryParams => {
        this.pedidoInProcess = JSON.parse(queryParams['pedido']);
      });

    // TODO: si viene un pedido que no sea cero traer el detalle con el endpoiunt de pedidos
    this.detallePedido = [];
    this.detalleColectado = this.pedidoInProcess.pedidos;

    }

    // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
//     {
//   "pedidos": [
//     {
//       "cue_codigo": 1332,
//       "csuc_numero": 0,
//       "cole_fecha": "2025-05-16",
//       "ped_numero": 0,
//       "cue_denom": "MATAS CALAMANTE MIGUEL ENRIQUE",
//       "csuc_domicilio": "AV LIBERT. 648",
//       "cole_marca": "",
//       "pro_numero": 1138671,
//       "pro_item": 0,
//       "art_denom": "RES CAPON",
//       "pro_kilos": 97,
//       "cole_camion": 3
//     },
//     {
//       "cue_codigo": 1332,
//       "csuc_numero": 0,
//       "cole_fecha": "2025-05-16",
//       "ped_numero": 0,
//       "cue_denom": "MATAS CALAMANTE MIGUEL ENRIQUE",
//       "csuc_domicilio": "AV LIBERT. 648",
//       "cole_marca": "",
//       "pro_numero": 1139077,
//       "pro_item": 0,
//       "art_denom": "RES CAPON",
//       "pro_kilos": 99,
//       "cole_camion": 3
//     }
//   ],
//   "totalKilos": 196
// }
    console.log(JSON.stringify( this.detalleColectado));
    // this.nroPedido = this.pedidoInProcess.pedidos[0].ped_numero;
    // this.clienteDenom = this.pedidoInProcess.cue_denom;

    // if(this.nroPedido != "0"){
    //   this.getPedido();
    // }

  }

  async getPedido(){
    alert(this.nroPedido);
    this.httpC.get(Uris.URI_PEDIDO, this.nroPedido)

    .subscribe( res => {
      this.detallePedido = res.detallePedido
    },
    (error: HttpErrorResponse) => {
      console.log(JSON.stringify(error));
    });
  }

  goToPedidoColectados(){
    this.router.navigate(['/pedido-colectados', this.pedido]);
  }

  goToPedidoRechazados(){
    this.router.navigate(['/pedido-rechazados', this.pedido]);
  }

  goToConsultaColectados() {
    this.router.navigate(['/consulta-colectados']);
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  setScanDate() {
    this.formattedDate = this.formatCustomDate(this.scanDate, "dd/MM/yyyy", 'en-US');
  }

  formatCustomDate(date: string, format: string = "dd/MM/yyyy", tz: 'en-US'): string {
    const formatted = formatDate(date, format, tz);
    return formatted;
  }

  get kilosPedidos(){
    let totalKilos: number = 0;
    this.detallePedido.forEach(((item: any) => {
      totalKilos += item.pedd_kilos;
    }))
    return totalKilos;
  }

  get KilosColectados(){
    let totalKilos: number = 0;
    this.detalleColectado.forEach(((item: any) => {
      totalKilos += item.pro_kilos || 0;
    }))
    return totalKilos;
  }

  toggleColectados(){
    this.expandedColectados = !this.expandedColectados;
  }

  togglePedidos(){
    this.expandedPedidos = !this.expandedPedidos;
  }
}

