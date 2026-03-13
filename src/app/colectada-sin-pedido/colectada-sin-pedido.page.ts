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
// import { CamarasService } from '@app/services/camaras.service';
import { LocalStorageService } from '@app/services/local-storage.service';
import { ColectadaSinPedidoService } from './../services/colectada-sin-pedido.service';
import { ToastController } from '@ionic/angular';

import { DebugService } from '../services/debug.service';
import { Mensajes } from '../utils/mensajes';

// COMPONENTE BARCODE SCANNER
import { BarcodeScanningModalComponent } from '@app/barcode-scanning/barcode-scanning-modal.component';
import { LensFacing } from '@capacitor-mlkit/barcode-scanning';
import { DialogService } from '@app/barcode-scanning/dialog/dialog.service';

@Component({
  selector: 'app-colectada-sin-pedido',
  templateUrl: './colectada-sin-pedido.page.html',
  styleUrls: ['./colectada-sin-pedido.page.scss'],
})
export class ColectadaSinPedidoPage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;
  @ViewChild('inputSucursal') inputSucursal: any;
  @ViewChild('inputHidden') inputHidden: any; // Lo uso para cambio de foco en las honeywell
  @ViewChild('inputCamion') inputCamion: any;
  @ViewChild('inputMarca') inputMarca: any;
  @ViewChild('inputCliente') inputCliente: any;

  // TODO: definir tipos de variables
  scannedResult: any;
  codeInfo: any;
  codeInfoLastSuccess: any = {};
  errorMessage: any;
  codeText: string = '';
  scanDate: any;
  formattedDate: any;
  outOfSyncProducts: number = 0;
  syncedProducts: number = 0;
  outOfSyncBadgeColor: string = 'success';
  offlineMode: boolean = false;
  sessionScans: any = [];
  allScans: any;
  allScansObj: any;
  showUltimoColectado: boolean = false;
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
  storageObj: string = 'colectadaSinPedidoObj';
  errorsToday: number = 0;
  friCodigo: number = 0;

  // COLECTADA
  cliente: any = '';
  camion: any = '';
  sucursal: any = '';
  marca: string = '';
  maxCalendarDate: any; // Parametrizables desde API?
  minCalendarDate: any; // Parametrizables desde API?
  showManualInput: boolean = false;

  constructor(
    private httpC: HttpClientService,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef: ChangeDetectorRef,
    private vibration: Vibration,
    private colectadaSinPedidoService: ColectadaSinPedidoService,
    private localStorageService: LocalStorageService,
    private activatedRoute: ActivatedRoute,
    private debugService: DebugService,
    private toastController: ToastController,
    private readonly dialogService: DialogService,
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
    this.codeInfoLastSuccess = {};

    this.showManualInput = false;
    this.cliente = '';
    this.sucursal = '';
    this.camion = '';
    this.marca = '';
    this.friCodigo = (await this.storage.get('selectedFrigorificoId')) || -1;
    this.actualProcess = localStorage.getItem('actualProcess') || '';
    this.actualProcessTag = localStorage.getItem('actualProcessTag') || '';
    this.actualProcessDateTime =
      localStorage.getItem('actualProcessDateTime') || '';
    this.offlineMode = await this.storage.get('offlineMode');
    this.showUltimoColectado = (await this.storage.get('showUltimoColectado'))
      ? true
      : false;
    this.lectorMode = (await this.storage.get('lectorMode')) ? true : false;
    this.errorsToday = this.localStorageService.getScansQttyByObjStatusDate(
      this.storageObj,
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

      this.refreshModel();
    }, 250);

    if (this.activatedRoute.snapshot.paramMap.get('scannedCode')) {
      setTimeout(() => {
        this.codeText =
          this.activatedRoute.snapshot.paramMap.get('scannedCode') ?? '';
        this.cliente = Number(
          this.activatedRoute.snapshot.paramMap.get('cliente')!,
        );
        this.camion = Number(
          this.activatedRoute.snapshot.paramMap.get('camion')!,
        );
        this.sucursal = Number(
          this.activatedRoute.snapshot.paramMap.get('sucursal')!,
        );
        // alert(this.cliente+this.camion+this.sucursal);
        this.getCodeData();
        this.refreshModel();
      }, 250);
    }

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

  // Metodo para ir a la pantalla de reporte del scanner usando el router
  goToScanReports() {
    this.router.navigate(['/scan-reports', this.storageObj]);
  }

  goToLanding() {
    this.router.navigate(['/landing']);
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
    this.inputHidden.setFocus(); // Honeywell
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

      let colectadaData = {
        procesado: false,
        resultado: '',
        detalle: {
          producto: {
            numeroScanner: this.scannedResult,
          },
          cue_codigo: this.cliente,
          csuc_numero: this.sucursal,
          cole_camion: this.camion,
          cole_marca: this.marca,
          ped_fecha: this.scanDate.split('T')[0],
        },
        fri_codigo: this.friCodigo,
      };

      this.colectadaSinPedidoService.addStorageData(
        this.actualProcessTag,
        this.actualProcessDateTime,
        colectadaData,
      );
      this.codeText = '';
      this.errorsToday = this.localStorageService.getScansQttyByObjStatusDate(
        this.storageObj,
      );

      setTimeout(() => {
        if (this.lectorMode) this.scanManualSearch.setFocus();
      }, 250);

      // TODO: mostrar info del codigo que agregue offline (en amarillo?)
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
              this.errorsToday =
                this.localStorageService.getScansQttyByObjStatusDate(
                  this.storageObj,
                );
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

            this.resolvingScan = false;
            if (res.pro_numero != '') {
              this.codeInfo = res;
              this.prodExiste = true;
              // Genero datos para el post a colectada
              this.scannedArtDenom = res.art_denom;
              this.scannedArtCodigo = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
              // this.scannedArtResult = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
              this.scannedProKilos = res.pro_kilos;
              this.scannedProNumber = res.pro_numero;
              this.scannedProItem = res.pro_item;

              let colectadaData = {
                procesado: true,
                resultado: '',
                detalle: {
                  producto: {
                    numeroScanner: this.scannedResult,
                  },
                  cue_codigo: this.cliente,
                  csuc_numero: this.sucursal,
                  cole_camion: this.camion,
                  cole_marca: this.marca,
                  ped_fecha: this.scanDate.split('T')[0],
                  pro_identif: res.pro_identif,
                },
                fri_codigo: this.friCodigo,
              };

              // this.colectadaSinPedidoService.addStorageData(this.actualProcessTag,this.actualProcessDateTime,colectadaData);
              this.insertarColectada(colectadaData);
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

  insertarColectada(colectadaData: any) {
    let postData = {
      tag: new Date(),
      detalles: [
        {
          procesado: false,
          resultado: '',
          detalle: {
            producto: {
              numeroScanner: this.scannedResult,
            },
            cue_codigo: this.cliente,
            csuc_numero: this.sucursal,
            cole_camion: this.camion,
            cole_marca: this.marca,
            ped_fecha: this.scanDate.split('T')[0],
          },
          fri_codigo: this.friCodigo,
        },
      ],
    };

    try {
      this.httpC
        .post(Uris.URI_COLECTADA_SIN_PEDIDO, postData)
        .pipe(finalize(() => {}))
        .subscribe(
          (res) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_POST_EXITOSO + 'colectada: ' + JSON.stringify(res),
              'INFO',
            );

            // alert(JSON.stringify(res.detalles[0]));
            this.scannedArtResult = '';
            if (res.procesado === false) {
              this.scannedArtResult = res.alertas[0];
            }

            this.scannedArtResult = res.detalles[0].resultado;
            this.resolvingScan = false;

            // Valído que no tenga mensaje en la respuesta (si no tengo esta todo ok) e inserto en el objeto del local storage
            if (this.scannedArtResult == '') {
              this.codeInfoLastSuccess = res.detalles[0].detalle.producto;
              this.colectadaSinPedidoService.addStorageData(
                this.actualProcessTag,
                this.actualProcessDateTime,
                colectadaData,
              );
            }

            // TODO:manejo de respuestas (ok, error), en producto duplicados en postman veo bien la respuesta, aca el post no devuelve nada
          },
          (error: HttpErrorResponse) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_HTTP_ERROR + 'colectada: ' + JSON.stringify(error),
            );

            this.resolvingScan = false;
            this.scannedResult = this.codeText;
            this.codeInfo.art_denom = 'Error al insertar el producto';
            this.refreshModel();
          },
        );
    } catch (error) {
      this.debugService.ifDebugMode(
        Mensajes.DEBUG_API_ERROR + 'colectada: ' + JSON.stringify(error),
      );
    }

    // Foco sobre el input para pode volver a escanear con el lector
    if (this.lectorMode) this.scanManualSearch.setFocus();
    this.refreshModel();
  }

  resetProduct() {
    ((this.scannedArtDenom = 'S/D'),
      (this.scannedArtCodigo = this.scannedResult));
    this.scannedProNumber = 0;
    this.scannedProItem = 0;
    this.scannedProKilos = 0;
  }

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

  // Ejecuta el dismiss de los popover
  async closeDateTimePicker() {
    await this.popoverController.dismiss();
  }

  verificarNumero(event: any) {
    const valor = event.target.value;
    if (isNaN(valor) || valor < 0) {
      this.presentToast('El valor debe ser un número positivo.', 'middle');
      this.camion = '';
      this.inputCamion.setFocus();
    } else {
      this.scanManualSearch.setFocus();
    }
  }

  validarAlfanumerico(event: any, from: string) {
    const valor = event.target.value;

    // RegExp para permitir solo caracteres alfanuméricos (letras y números)
    const regexp = /^[a-zA-Z0-9]*$/;

    if (!regexp.test(valor)) {
      this.presentToast('Solo se permiten letras y números.', 'middle');
      switch (from) {
        case 'cliente':
          this.cliente = '';
          this.inputCliente.setFocus();
          break;
        case 'marca':
          this.marca = '';
          this.inputMarca.setFocus();
          break;
        case 'sucursal':
          this.sucursal = '';
          this.inputSucursal.setFocus();
          break;
        default:
          break;
      }
    }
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
