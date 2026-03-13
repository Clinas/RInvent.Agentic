import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Uris } from '@app/utils/uris-app';
import { LocalStorageService } from '@app/services/local-storage.service';
import { DebugService } from '../services/debug.service';
import { Mensajes } from '../utils/mensajes';
import { ToastController } from '@ionic/angular';

// COMPONENTE BARCODE SCANNER
import { BarcodeScanningModalComponent } from '@app/barcode-scanning/barcode-scanning-modal.component';
import { LensFacing } from '@capacitor-mlkit/barcode-scanning';
import { DialogService } from '@app/barcode-scanning/dialog/dialog.service';

@Component({
  selector: 'app-colectada',
  templateUrl: './colectada.page.html',
  styleUrls: ['./colectada.page.scss'],
})
export class ColectadaPage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;
  @ViewChild('inputCamion') inputCamion: any;
  @ViewChild('inputMarca') inputMarca: any;

  // TODO: definir tipos de variables
  scannedResult: any;
  codeInfo: any;
  errorMessage: any;
  codeText: string = '';
  selectedCId: number = -1;
  selectedCDenom: any;
  scanDate: any;
  formattedDate: any;
  maxCalendarDate: any; // Parametrizables desde API?
  minCalendarDate: any; // Parametrizables desde API?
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
  scannerHasFocus: boolean = false;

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
  storageObj: string = 'colectadaObj';
  errorsToday: any = 0;

  // Colectada
  pedido: string = '';
  pedidoInProcess: any;
  nroPedido: string = '';
  clienteDenom: string = '';
  cantidadItemsPedidos: any;
  cantidadItemsColectados: any;
  cantidadItemsRechazados: any;
  friCodigo: number = 0;
  camion: any = '';
  marca: string = '';
  kilosPedidos: number = 0;
  kilosColectados: number = 0;
  showManualInput: boolean = false;

  constructor(
    private httpC: HttpClientService,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef: ChangeDetectorRef,
    private vibration: Vibration,
    private localStorageService: LocalStorageService,
    private activatedRoute: ActivatedRoute,
    private debugService: DebugService,
    private toastController: ToastController,
    private readonly dialogService: DialogService,
  ) {}

  async ngOnInit() {
    this.pedido = this.activatedRoute.snapshot.paramMap.get('pedido') || '';
    this.pedidoInProcess = this.localStorageService.getPedidoById(
      this.storageObj,
      this.pedido,
    );

    // Inicializo el storage
    await this.storage.create();
    this.friCodigo = (await this.storage.get('selectedFrigorificoId')) || -1;
  }

  // Acciones a tomar cuando cierro la app
  ngOnDestroy(): void {}

  // Se ejecuta una vez que termino de inicalizar la pagina, sirve para cuando me voy y vuelvo a la pagina
  async ngAfterViewInit() {}

  // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
    this.showManualInput = false;
    // this.camion = "";
    this.marca = '';
    this.actualProcess = localStorage.getItem('actualProcess') || '';
    this.actualProcessTag = localStorage.getItem('actualProcessTag') || '';
    this.actualProcessDateTime =
      localStorage.getItem('actualProcessDateTime') || '';
    this.offlineMode = await this.storage.get('offlineMode');
    this.lectorMode = (await this.storage.get('lectorMode')) ? true : false;

    if (this.activatedRoute.snapshot.paramMap.get('scannedCode')) {
      this.codeText =
        this.activatedRoute.snapshot.paramMap.get('scannedCode') ?? '';
      this.pedido = this.activatedRoute.snapshot.paramMap.get('pedido')!;
      this.camion = this.activatedRoute.snapshot.paramMap.get('camion')!;
      this.getCodeData();
    } else {
      this.camion = this.pedidoInProcess.cole_camion.toString();
    }

    this.pedidoInProcess = this.localStorageService.getPedidoById(
      this.storageObj,
      this.pedido,
    );
    this.nroPedido = this.pedidoInProcess.ped_numero;
    this.clienteDenom = this.pedidoInProcess.cue_denom;

    this.cantidadItemsPedidos = this.pedidoInProcess.cantidadItemsPedido;
    this.cantidadItemsColectados = this.pedidoInProcess.cantidadItemsColectado;
    this.cantidadItemsRechazados = this.pedidoInProcess.itemRechazados;

    this.kilosPedidos = this.getkilosPedidos(
      this.pedidoInProcess.detallePedido,
    );
    this.kilosColectados = this.getKilosColectados(
      this.pedidoInProcess.detalleColectado,
    );

    this.scanDate = new Date(
      new Date().setDate(new Date().getDate()),
    ).toISOString();
    this.setScanDate();
    setTimeout(() => {
      this.maxCalendarDate = new Date(
        new Date().setDate(new Date().getDate() + 1),
      ).toISOString();
      this.minCalendarDate = new Date(
        new Date().setDate(new Date().getDate()),
      ).toISOString();

      this.scanManualSearch.setFocus();

      this.refreshModel();
    }, 250);

    setTimeout(() => {
      if (this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
    }, 250);
  }

  ionViewWillEnter() {
    this.prodExiste = true;
    this.storage.create();
    this.scannedResult = '';
    this.codeInfo = {};
    this.refreshModel();
  }

  // Metodo para actualizar el "scope", similaral $scope.$apply
  refreshModel() {
    this.cdRef.detectChanges();
  }

  // Metodo para ir a la pantalla de settings usando el router
  goToSettings() {
    this.menuCtrl.close();
    this.router.navigate(['/settings']);
  }

  goToPedidoDetalles() {
    this.router.navigate(['/pedido-detalles', this.pedido]);
  }

  goToPedidoColectados() {
    this.router.navigate(['/pedido-colectados', this.pedido]);
  }

  goToPedidoRechazados() {
    this.router.navigate(['/pedido-rechazados', this.pedido]);
  }

  // Metodo para ir a la pantalla de reporte del scanner usando el router
  goToScanReports() {
    alert('DEFINIR QUE HAGO ACA');
  }

  goToLandingColectada() {
    this.router.navigate(['/landing-colectada']);
  }

  async presentToast(msg: string = '', position: 'top' | 'middle' | 'bottom') {
    const toast = await this.toastController.create({
      message: msg,
      duration: 2000,
      position: position,
      color: 'danger',
    });

    await toast.present();
  }

  isNumber(string: string): boolean {
    // Usa una expresión regular para verificar que la cadena contenga solo dígitos
    const regex = /^[0-9]+$/;
    return regex.test(string);
  }

  onScanFocus() {
    this.scannerHasFocus = true;
  }

  onScanBlur() {
    this.scannerHasFocus = false;
  }

  onScanKey(event: KeyboardEvent) {
    event.preventDefault();

    if (event.key === 'Enter') {
      if (this.codeText.length > 0) {
        this.getCodeData();
      }
      return;
    }

    if (event.key.length === 1) {
      if (event.key != 'Unidentified' && event.key != undefined)
        this.codeText += event.key;
    }
  }

  async getCodeData() {
    if (this.showManualInput == true) {
      this.showManualInput = false;
    }
    this.codeInfo = {};
    this.codeInfo.art_denom = 'S/D';
    this.prodExiste = false;
    this.resolvingScan = true;
    if (this.codeText != '') {
      this.vibration.vibrate([1001]);
      this.scannedResult = this.codeText;
    }
    if (!this.isNumber(this.scannedResult)) {
      this.resolvingScan = false;
      this.codeInfo.art_denom = 'Formato inválido';
      // this.vibration.vibrate([1001,300,1001,300,1001]);
      if (this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
      this.codeText = '';
      this.refreshModel();
      return;
    }

    // Si estoy en modo offline agrego al listado sin pegarle a la API
    if ((await this.storage.get('offlineMode')) === true) {
      this.scannedResult = this.codeText;
      this.codeInfo.art_denom = 'Producto agregado al listado a sincronizar';
      this.prodExiste = true;
      this.resolvingScan = false;

      let colectadoData = {
        procesado: false,
        resultado: '',
        fri_codigo: this.friCodigo,
        detalle: {
          inv_camara: 0,
          numeroScanner: this.scannedResult,
          cole_camion: this.camion,
          cole_marca: this.marca,
          ped_fecha: this.scanDate,
        },
      };

      // Guardo el colectado en el array del pedido seleccionado
      this.localStorageService.setColectadoByPedidoId(
        this.storageObj,
        this.nroPedido,
        colectadoData,
        this.offlineMode,
      );

      // Actualizo el pedido para refrescar datos
      this.pedidoInProcess = this.localStorageService.getPedidoById(
        this.storageObj,
        this.pedido,
      );

      // Incremento los items colectados
      this.pedidoInProcess.cantidadItemsColectado = +1;
      this.cantidadItemsColectados++;

      this.codeText = '';
      setTimeout(() => {
        if (this.lectorMode) this.scanManualSearch.setFocus();
      }, 250);
      return;
    }

    try {
      this.httpC
        .get(Uris.URI_ESCANEOS, this.scannedResult)
        .pipe(
          finalize(() => {
            this.codeText = '';
            setTimeout(() => {
              if (this.lectorMode) {
                this.scanManualSearch.setFocus();
              }
              // this.errorsToday =  this.localStorageService.getScansQttyByObjStatusDate(this.storageObj);
              this.refreshModel();
            }, 250);
          }),
        )
        .subscribe(
          (res) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_GET_EXITOSO + 'escaneos: ' + JSON.stringify(res),
              'INFO',
            );

            // console.log(JSON.stringify(res));
            this.resolvingScan = false;

            if (res.pro_numero != '') {
              this.codeInfo = res;
              this.prodExiste = true;

              // Genero datos para el post a inventario
              this.scannedArtDenom = res.art_denom;
              this.scannedArtCodigo = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
              this.scannedProKilos = res.pro_kilos;
              this.scannedProNumber = res.pro_numero;
              this.scannedProItem = res.pro_item;

              let colectadoData = {
                procesado: false,
                resultado: '',
                fri_codigo: this.friCodigo,
                detalle: {
                  inv_camara: 0,
                  numeroScanner: this.scannedResult,
                  cole_camion: this.camion,
                  cole_marca: this.marca,
                  ped_fecha: this.scanDate,
                },
              };

              // console.log(colectadoData);

              this.localStorageService.setColectadoByPedidoId(
                this.storageObj,
                this.nroPedido,
                colectadoData,
                this.offlineMode,
              );
              this.insertarPedido();
            } else {
              setTimeout(() => {
                if (this.lectorMode) {
                  this.scanManualSearch.setFocus();
                }
              }, 250);
            }
          },
          (error: HttpErrorResponse) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_HTTP_ERROR + 'escaneos: ' + JSON.stringify(error),
            );
            this.resolvingScan = false;
            this.scannedResult = this.codeText;
            this.codeInfo.art_denom = 'El producto no fue encontrado';
            this.scannedArtResult = '';

            setTimeout(() => {
              if (this.lectorMode) {
                this.scanManualSearch.setFocus();
              }
            }, 250);
          },
        );
    } catch (error) {
      this.debugService.ifDebugMode(
        Mensajes.DEBUG_API_ERROR + 'escaneos: ' + JSON.stringify(error),
      );
    }
  }

  insertarPedido() {
    this.resolvingScan = true;
    let response: any;
    this.pedidoInProcess = this.localStorageService.getPedidoById(
      this.storageObj,
      this.pedido,
    );
    try {
      this.httpC
        .post(Uris.URI_COLECTADA_CON_PEDIDO, this.pedidoInProcess)
        .pipe(
          finalize(() => {
            this.localStorageService.setPedidoById(this.storageObj, response);

            // Actualizo el pedido para refrescar datos (NO REFRESCA)
            this.pedidoInProcess = this.localStorageService.getPedidoById(
              this.storageObj,
              this.pedido,
            );
            this.cantidadItemsPedidos =
              this.pedidoInProcess.cantidadItemsPedido;
            this.cantidadItemsColectados =
              this.pedidoInProcess.cantidadItemsColectado;
            this.cantidadItemsRechazados = this.pedidoInProcess.itemRechazados;
          }),
        )
        .subscribe(
          (res) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_POST_EXITOSO + 'pedido: ' + JSON.stringify(res),
              'INFO',
            );

            response = res;

            // BUsco el mensaje del ultimo insertado para mostrar en la tarjeta de escaneos
            this.scannedArtResult =
              res.detalleColectado[res.detalleColectado.length - 1].mensaje;
            this.resolvingScan = false;
          },
          (error: HttpErrorResponse) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_HTTP_ERROR + 'pedido: ' + JSON.stringify(error),
            );

            this.resolvingScan = false;
            this.scannedResult = this.codeText;
            this.codeInfo.art_denom = 'Error al agregar el producto al pedido';
            this.refreshModel();
          },
        );
    } catch (error) {
      this.debugService.ifDebugMode(
        Mensajes.DEBUG_API_ERROR + 'pedidos: ' + JSON.stringify(error),
      );
    }

    // Foco sobre el input para pode volver a escanear con el lector
    if (this.lectorMode) this.scanManualSearch.setFocus();
    this.refreshModel();
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  setScanDate() {
    this.formattedDate = this.formatCustomDate(
      this.scanDate,
      'dd/MM/yyyy',
      'en-US',
    );
  }

  formatCustomDate(
    date: string,
    format: string = 'dd/MM/yyyy',
    tz: 'en-US',
  ): string {
    const formatted = formatDate(date, format, tz);
    return formatted;
  }

  resetProduct() {
    ((this.scannedArtDenom = 'S/D'),
      (this.scannedArtCodigo = this.scannedResult));
    this.scannedProNumber = 0;
    this.scannedProItem = 0;
    this.scannedProKilos = 0;
  }

  // Ejecuta el dismiss de los popover
  async closeDateTimePicker() {
    await this.popoverController.dismiss();
  }

  verificarNumero(event: any) {
    // alert("check value");
    const valor = event.target.value;
    if (isNaN(valor) || valor < 0 || valor == '') {
      this.presentToast('El valor debe ser un número positivo.', 'middle');
      this.camion = this.pedidoInProcess.cole_camion;
      setTimeout(() => {
        this.inputCamion.setFocus();
      }, 250);
    } else {
      this.camion = valor;
      this.scanManualSearch.setFocus();
    }
    this.refreshModel();
  }

  validarAlfanumerico(event: any) {
    const valor = event.target.value;

    // RegExp para permitir solo caracteres alfanuméricos (letras y números)
    const regexp = /^[a-zA-Z0-9]*$/;

    if (!regexp.test(valor)) {
      this.presentToast('Solo se permiten letras y números.', 'middle');
      this.marca = '';
      this.inputMarca.setFocus();
    }
  }

  getkilosPedidos(detallePedido: any) {
    let totalKilos: number = 0;
    detallePedido.forEach((item: any) => {
      totalKilos += item.pedd_kilos;
    });
    return totalKilos;
  }

  getKilosColectados(detalleColectado: any) {
    let totalKilos: number = 0;
    detalleColectado.forEach((item: any) => {
      if (item.resultado == '') {
        totalKilos += item.detalle.pro_kilos;
      }
    });
    return totalKilos;
  }

  // CAMERA SCANNER nuevo
  async leerCodigo(): Promise<void> {
    const lensFacing = LensFacing.Back;
    const element = await this.dialogService.showModal({
      component: BarcodeScanningModalComponent,
      cssClass: 'barcode-scanning-modal',
      showBackdrop: false,
      componentProps: {
        lensFacing: lensFacing,
      },
    });

    element.onDidDismiss().then(async (result: any) => {
      this.codeText = result.data.barcode.rawValue;
      this.getCodeData();
      //this.codigos.push(result.data.barcode.rawValue);
    });
  }

  toggleManualInput() {
    this.codeText = '';
    this.showManualInput = !this.showManualInput;
  }
}
