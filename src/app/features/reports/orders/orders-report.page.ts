import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import {  Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/http-client.service';
import { Uris } from '@app/utils/uris-app';
import { LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-consulta-pedidos',
  templateUrl: './orders-report.page.html',
  styleUrls: ['./orders-report.page.scss'],
})
export class OrdersReportPage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;

  // TODO: definir tipos de variables
  scannedResult: any;
  codeInfo: any;
  errorMessage: any;
  codeText: any;
  selectedCId: number = -1;
  selectedCDenom: any;
  scanDateFrom: any;
  scanDateTo: any;
  formattedDateFrom: any;
  formattedDateTo: any;
  maxCalendarDateFrom: any; // Parametrizables desde API?
  minCalendarDateFrom: any; // Parametrizables desde API?
  maxCalendarDateTo: any; // Parametrizables desde API?
  minCalendarDateTo: any; // Parametrizables desde API?
  outOfSyncProducts: number = 0;
  syncedProducts: number = 0;
  outOfSyncBadgeColor: string = 'success';
  listadoCamaras: any = [];
  offlineMode: boolean = false;
  sessionScans: any = [];
  allScans: any;
  allScansObj: any;
  localStorageCamaras: any;
  lectorMode: any;
  prodExiste: boolean = true;

  // NUEVO PROCESO
  actualProcess: string = '';
  actualProcessDateTime: string = '';
  actualProcessTag: string = '';
  scannedArtDenom: string = 'S/D';
  scannedArtCodigo: string = '';
  scannedArtResult: string = '';
  scannedProNumber: number = 0;
  scannedProItem: number = 0;
  scannedProKilos: number = 0;
  resolvingScan: boolean = false;
  storageObj: string = 'inventarioObj';
  errorsToday: number = 0;

  listPedidos: any = [];
  selectedPedido: any = '';
  dateToDisabled: boolean = true;
  qttyPedidos: number = 0;
  syncPendant: any;
  notSyncPedidos: any;
  // lastSearch: any;
  clientFilter: string = '';

  constructor(
    private httpC: HttpClientService,
    private storage: Storage,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef: ChangeDetectorRef,
    public loadingController: LoadingController,
  ) {}

  async ngOnInit() {
    // Inicializo el storage
    await this.storage.create();
  }

  // Acciones a tomar cuando cierro la app
  ngOnDestroy(): void {}

  // Se ejecuta una vez que termino de inicalizar la pagina, sirve para cuando me voy y vuelvo a la pagina
  async ngAfterViewInit() {}

  // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {

    this.listPedidos = [];
    this.selectedPedido = '';
    this.qttyPedidos = 0;
    this.clientFilter = '';

    this.actualProcess = localStorage.getItem('actualProcess') || '';
    this.actualProcessTag = localStorage.getItem('actualProcessTag') || '';
    this.actualProcessDateTime =
      localStorage.getItem('actualProcessDateTime') || '';
    this.offlineMode = await this.storage.get('offlineMode');

    // Seteo fechas
    this.maxCalendarDateFrom = new Date(
      new Date().setDate(new Date().getDate()),
    ).toISOString();
    this.minCalendarDateFrom = new Date(
      new Date().setMonth(new Date().getMonth() - 1),
    ).toISOString();

    this.maxCalendarDateTo = new Date(
      new Date().setDate(new Date().getDate()),
    ).toISOString();
    this.minCalendarDateTo = new Date(
      new Date().setMonth(new Date().getMonth() - 1),
    ).toISOString();

    if (localStorage.getItem('formattedDateFromBusquedaPedidos')) {
      this.scanDateFrom = localStorage.getItem(
        'formattedDateFromBusquedaPedidos',
      );
      this.scanDateTo = localStorage.getItem('formattedDateToBusquedaPedidos');
    } else {
      this.scanDateFrom = new Date(
        new Date().setDate(new Date().getDate() - 7),
      ).toISOString();
      this.scanDateTo = new Date(
        new Date().setDate(new Date().getDate()),
      ).toISOString();
    }

    this.setScanDateFrom();
    this.setScanDateTo();
    this.refreshModel();

    this.getPedidos();
  }

  refreshModel() {
    this.cdRef.detectChanges();
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  goToDetallePedido() {
    this.router.navigate(
      ['/reports/order-detail/' + this.selectedPedido.ped_numero],
      { queryParams: { pedido: JSON.stringify(this.selectedPedido) } },
    );
  }

  async getPedidos() {
    const loading = await this.loadingController.create({
      message: 'Cargando pedidos...',
    });
    await loading.present();

    this.selectedPedido = '';
    this.httpC
      .get(Uris.URI_GET_PEDIDOS_BY_DATE, {
        fechaDesde: this.scanDateFrom,
        fechaHasta: this.scanDateTo,
        colectada: true,
      })
      .pipe(
        finalize(() => {
          loading.dismiss();
        }),
      )
      .subscribe(
        (res) => {
          this.listPedidos = res;
          this.qttyPedidos = res.length;
        },
        (error: HttpErrorResponse) => {
          console.log(JSON.stringify(error));
        },
      );
  }

  setPedido(pedido: any) {
    this.selectedPedido = pedido;
    this.goToDetallePedido();
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  setScanDateFrom() {
    this.formattedDateFrom = this.formatCustomDate(
      this.scanDateFrom,
      'dd/MM/yyyy',
      'en-US',
    );
    this.dateToDisabled = false;
    localStorage.setItem('formattedDateFromBusquedaPedidos', this.scanDateFrom);
  }

  setScanDateTo() {
    this.formattedDateTo = this.formatCustomDate(
      this.scanDateTo,
      'dd/MM/yyyy',
      'en-US',
    );
    localStorage.setItem('formattedDateToBusquedaPedidos', this.scanDateTo);
  }

  // TODO: revisar por que se pincha despues de seleccionar un par de veces
  recalcDates() {
    // La nueva fecha minima del "hasta" deberia ser la fecha seleccionada y el maximo 30 dias mas
    this.maxCalendarDateTo = new Date(
      new Date(this.formattedDateFrom).setMonth(
        new Date(this.scanDateFrom).getMonth() + 1,
      ),
    ).toISOString();
    this.minCalendarDateTo = new Date(this.formattedDateFrom).toISOString();

    this.scanDateTo = this.maxCalendarDateTo;
    this.setScanDateTo();
    // alert(this.minCalendarDateTo+" - "+this.maxCalendarDateTo);
  }

  formatCustomDate(
    date: string,
    format: string = 'dd/MM/yyyy',
    tz: 'en-US',
  ): string {
    const formatted = formatDate(date, format, tz);
    return formatted;
  }

  // Ejecuta el dismiss de los popover
  async closeDateTimePicker() {
    await this.popoverController.dismiss();
  }

  async clientFilterLocal() {
    if (this.clientFilter == '') return;

    const loading = await this.loadingController.create({
      message: 'Cargando pedidos...',
    });
    await loading.present();

    if (this.clientFilter != '') {
      const pedidosTmp = this.listPedidos.filter((detalle: any) =>
        detalle.cue_denom
          .toUpperCase()
          .includes(this.clientFilter.toUpperCase()),
      );
      this.listPedidos = pedidosTmp;
      this.qttyPedidos = this.listPedidos.length;
    }

    loading.dismiss();
  }

  async clearFilterLocal() {
    if (this.clientFilter == '') return;

    const loading = await this.loadingController.create({
      message: 'Cargando pedidos...',
    });
    await loading.present();
    this.clientFilter = '';
    this.getPedidos();
    this.qttyPedidos = this.listPedidos.length;
    loading.dismiss();
  }
}
