import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { AlertController, MenuController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { AlertService } from '../services/alert.service';
// import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/http-client.service';
import { Uris } from '@app/utils/uris-app';
import { CamarasService } from '@app/services/camaras.service';
import { InventarioService } from '@app/services/inventario.service';
import { LocalStorageService } from '@app/services/local-storage.service';
import { UtilesService } from '@app/services/utiles.service';
import { ColectadaService } from '@app/services/colectada.service';
import { LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-landing-colectada',
  templateUrl: './landing-colectada.page.html',
  styleUrls: ['./landing-colectada.page.scss'],
})
export class LandingColectadaPage implements OnInit {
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
    private camarasService: CamarasService,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef: ChangeDetectorRef,
    private alertService: AlertService,
    // private vibration: Vibration,
    private inventarioService: InventarioService,
    private localStorageService: LocalStorageService,
    private utilesService: UtilesService,
    private activatedRoute: ActivatedRoute,
    private colectadaService: ColectadaService,
    private alertController: AlertController,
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
    // console.log(this.scanDateFrom," - ", this.scanDateTo);

    // Si tengo pendientes los sincronizo
    // TODO: habilitar boton de busqueda una vez que sincronizo
    // NO ESTA ACTUALIZANDO EL OBJETO DEL LOCAL STORAGE, sigue siendo false el sincromnizado, WTF!!!!?????
    // if(this.syncPendant){
    //   this.colectadaService.syncPedidos(this.notSyncPedidos);
    // }

    // this.localStorageService.clearObjectData("colectadaObj");

    if (this.offlineMode == true) {
      // Cargo pedidos del local storage
      // TODO: agregar filtros de fecha en la busqeuda del local storage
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
        // TODO: habilitar boton si no quedaron pendientes de sincronizar
        // el metodo deberia devolver un true o false dependiendo si quedaron pendientes de sincronizar o no
        // this.colectadaService.syncPedidos(this.notSyncPedidos);
        this.colectadaService.syncPedidosFork(this.notSyncPedidos);
        this.syncPendant = false;
        setTimeout(() => {
          this.listPedidos =
            this.localStorageService.getPedidosFromLocalStorage(
              'colectadaObj',
              this.scanDateFrom,
              this.scanDateTo,
            );

          // Vuelvo a controlar que no hayan quedado sin sincronizar, si qeudaron reenvio al landing
          // TODO: analizar como resuelvo si no terminan de sincronizarse productos mas de una vez
          // this.notSyncPedidos =this.colectadaService.getPedidosSyncByStatus();
          // this.syncPendant = this.notSyncPedidos.length > 0 ? true : false;
          // if(this.syncPendant == true){
          //   alert("Ocurrio un error al sincronizar pedidos pendientes, redireccionando al inicio, si el problema persiste contacte a un administrador");
          //   this.goToLanding();
          // }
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

  goToLanding() {
    this.router.navigate(['/landing']);
  }

  goToColectada() {
    this.router.navigate(['/colectada/' + this.selectedPedido.ped_numero]);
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
        // console.log(JSON.stringify(this.listPedidos));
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
            // console.log(JSON.stringify(this.listPedidos));
            this.clientFilter = '';
          }
          this.qttyPedidos = res.length;

          // console.log(JSON.stringify(this.listPedidos));

          // Guardo los pedidos obtenidos de la API para trabajar offline
          this.localStorageService.savePedidos('colectadaObj', res);
        },
        (error: HttpErrorResponse) => {},
      );
  }

  setPedido(pedido: any) {
    this.selectedPedido = pedido;
    this.goToColectada();
    // alert(JSON.stringify(this.selectedPedido));
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  // Dejo el codigo por si saslta probelmas con la funcion de formateo, borrar en la proxima version
  // setScanDateFrom() {
  //   this.formattedDateFrom = this.formatCustomDate(this.scanDateFrom, "dd/MM/yyyy", 'en-US');
  //   this.dateToDisabled = false;
  //   localStorage.setItem("formattedDateFrom", this.scanDateFrom);

  // }

  // setScanDateTo() {
  //   this.formattedDateTo = this.formatCustomDate(this.scanDateTo, "dd/MM/yyyy", 'en-US');
  //   localStorage.setItem("formattedDateTo", this.scanDateTo);
  // }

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
