import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';
import { Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/http-client.service';
import { Uris } from '@app/utils/uris-app';
import { LocalStorageService } from '@app/services/local-storage.service';
import { ColectadaService } from '@app/services/colectada.service';
import { LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-landing-colectada',
  templateUrl: './orders-landing.page.html',
  styleUrls: ['./orders-landing.page.scss'],
})
export class OrdersLandingPage implements OnInit {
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
  lastSearch: any;
  clientFilter: string = '';

  constructor(
    private httpC: HttpClientService,
    private storage: Storage,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef: ChangeDetectorRef,
    // private vibration: Vibration,
    private localStorageService: LocalStorageService,
    private colectadaService: ColectadaService,
    private alertController: AlertController,
    public loadingController: LoadingController,
  ) {}

  async ngOnInit() {
    // Inicializo el storage
    await this.storage.create();
  }

  // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
    const loading = await this.loadingController.create({
      message: 'Cargando pedidos...',
    });
    await loading.present();

    this.listPedidos = [];
    this.selectedPedido = '';
    this.dateToDisabled = true;
    this.qttyPedidos = 0;
    this.syncPendant == false;
    this.lastSearch = '';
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

    if (localStorage.getItem('formattedDateFrom')) {
      this.scanDateFrom = localStorage.getItem('formattedDateFrom');
      this.scanDateTo = localStorage.getItem('formattedDateTo');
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

    if (this.offlineMode == true) {
      this.listPedidos = this.localStorageService.getPedidosFromLocalStorage(
        'colectadaObj',
        this.scanDateFrom,
        this.scanDateTo,
      );
      this.qttyPedidos = this.listPedidos.length;
      this.syncPendant = false;
      this.lastSearch = localStorage.getItem('lastSearch');
    } else {
      // Valido si hay pendientes de sincronizar, si hay no ajecuto la busqueda y bloqueo el boton
      this.notSyncPedidos = this.colectadaService.getPedidosSyncByStatus();
      this.syncPendant = this.notSyncPedidos.length > 0 ? true : false;
      if (this.syncPendant == false) {
        // this.getPedidos();
        this.listPedidos = this.localStorageService.getPedidosFromLocalStorage(
          'colectadaObj',
          this.scanDateFrom,
          this.scanDateTo,
        );
      } else {
        this.colectadaService.syncPedidosFork(this.notSyncPedidos);
        this.syncPendant = false;
        setTimeout(() => {
          this.listPedidos =
            this.localStorageService.getPedidosFromLocalStorage(
              'colectadaObj',
              this.scanDateFrom,
              this.scanDateTo,
            );
        }, 1000);
      }
    }
    this.qttyPedidos = this.listPedidos.length;
    loading.dismiss();

    // console.log(JSON.stringify(this.listPedidos));
    this.refreshModel();
  }

  ionViewWillEnter() {}

  // Metodo para actualizar el "scope", similaral $scope.$apply
  refreshModel() {
    this.cdRef.detectChanges();
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  goToColectada() {
    this.router.navigate(['/orders/main/' + this.selectedPedido.ped_numero]);
  }

  async presentAlertDeleteLocalData() {
    const alert = await this.alertController.create({
      message:
        'Al realizar una nueva busqueda se perderan datos locales, como pedidos rechazados, etc. Desea continuar?',
      cssClass: 'alertSuccess',
      backdropDismiss: false,
      buttons: [
        {
          text: 'Continuar',
          cssClass: 'alertDanger',
          handler: () => {
            this.getPedidos();
          },
        },
        {
          text: 'Cancelar',
          cssClass: 'alertSuccess',
          handler: () => {
            alert.dismiss();
          },
        },
      ],
    });
    await alert.present();
  }

  async getPedidos() {
    const loading = await this.loadingController.create({
      message: 'Cargando pedidos...',
    });
    await loading.present();

    this.selectedPedido = '';
    // console.log(this.scanDateFrom+" - "+this.scanDateTo);

    if (this.offlineMode == true) {
      this.listPedidos = this.localStorageService.getPedidosFromLocalStorage(
        'colectadaObj',
        this.scanDateFrom,
        this.scanDateTo,
      );

      if (this.clientFilter != '') {
        this.listPedidos = this.listPedidos.filter((detalle: any) =>
          detalle.cue_denom
            .toUpperCase()
            .includes(this.clientFilter.toUpperCase()),
        );
        this.clientFilter = '';
      }

      this.qttyPedidos = this.listPedidos.length;
      await loading.dismiss();
      return;
    }

    const lastSearch = this.formatCustomDate(
      new Date().toISOString(),
      'dd/MM/yyyy hh:mm',
      'en-US',
    );
    localStorage.setItem('lastSearch', lastSearch);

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
          if (this.clientFilter != '') {
            this.listPedidos = this.listPedidos.filter((detalle: any) =>
              detalle.cue_denom
                .toUpperCase()
                .includes(this.clientFilter.toUpperCase()),
            );
            this.clientFilter = '';
          }
          this.qttyPedidos = res.length;

          this.localStorageService.savePedidos('colectadaObj', res);
        },
        (error: HttpErrorResponse) => {},
      );
  }

  setPedido(pedido: any) {
    this.selectedPedido = pedido;
    this.goToColectada();
  }

  setScanDateFrom() {
    if (this.scanDateFrom) {
      const fecha = new Date(this.scanDateFrom);
      this.formattedDateFrom = this.formatFecha(fecha);
      this.dateToDisabled = false;
      localStorage.setItem('formattedDateFrom', this.scanDateFrom);
    }
  }

  setScanDateTo() {
    if (this.scanDateTo) {
      const fecha = new Date(this.scanDateTo);
      this.formattedDateTo = this.formatFecha(fecha);
      localStorage.setItem('formattedDateTo', this.scanDateTo);
    }
  }

  formatFecha(fecha: Date): string {
    const dia = String(fecha.getDate()).padStart(2, '0');
    const mes = String(fecha.getMonth() + 1).padStart(2, '0'); // Los meses van de 0 a 11
    const año = fecha.getFullYear();
    return `${dia}/${mes}/${año}`;
  }

  // TODO: revisar por que se pincha despues de seleccionar un par de veces
  recalcDates() {
    const fechaDesde = new Date(this.scanDateFrom);
    const hoy = new Date();

    // Normalizamos horas
    fechaDesde.setHours(0, 0, 0, 0);
    hoy.setHours(0, 0, 0, 0);

    // Siempre el mínimo es la fecha seleccionada en "Desde"
    this.minCalendarDateTo = fechaDesde.toISOString();

    // Calcular diferencia en días entre hoy y la fecha desde
    const diferenciaMs = hoy.getTime() - fechaDesde.getTime();
    const diferenciaDias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));

    if (diferenciaDias <= 30) {
      // Si está dentro de los últimos 30 días → máximo = mañana
      const mañana = new Date(hoy);
      mañana.setDate(mañana.getDate() + 1);
      this.maxCalendarDateTo = mañana.toISOString();
    } else {
      // Si la fecha desde es más de 30 días atrás → máximo = fechaDesde + 1 mes
      const fechaMax = new Date(fechaDesde);
      fechaMax.setMonth(fechaMax.getMonth() + 1);
      this.maxCalendarDateTo = fechaMax.toISOString();
    }

    // Establecer fecha "hasta" por defecto igual al máximo permitido
    this.scanDateTo = this.maxCalendarDateTo;
    this.setScanDateTo(); // Formatea si lo necesitás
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
    } else {
      this.listPedidos = this.localStorageService.getPedidosFromLocalStorage(
        'colectadaObj',
        this.scanDateFrom,
        this.scanDateTo,
      );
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
    this.listPedidos = this.localStorageService.getPedidosFromLocalStorage(
      'colectadaObj',
      this.scanDateFrom,
      this.scanDateTo,
    );
    this.qttyPedidos = this.listPedidos.length;
    loading.dismiss();
  }
}
